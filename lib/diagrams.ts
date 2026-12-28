import { ARTICLE_MARKER_COMMENT_RE, ArticleMarker } from "./article-markers";
import type { DiagramId, DiagramSpec } from "./diagram-specs";

export type { DiagramSpec };

const diagramFiles = import.meta.glob<string>(
  "../content/blog/diagrams/*.svg",
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
);

export type ArticleSegment<
  K extends DiagramId = DiagramId,
  E extends ArticleMarker = never,
> =
  | { type: "html"; key: string; html: string }
  | ([E] extends [never] ? never : { type: "extra"; key: E })
  | ([K] extends [never]
      ? never
      : {
          type: "diagram";
          key: K;
          svg: string;
          caption: string;
          description: string;
          anchorId?: string;
        });

export function readDiagramSvg(file: string): string {
  const svg = diagramFiles[`../content/blog/diagrams/${file}`];
  if (svg === undefined) throw new Error(`Missing diagram: ${file}`);
  return svg.trim();
}

export function splitArticleSegments<
  K extends DiagramId = never,
  E extends ArticleMarker = never,
>(
  html: string,
  diagrams: Partial<Record<K, DiagramSpec>>,
  extraTokens: readonly E[] = [],
): ArticleSegment<K, E>[] {
  const extraSet = new Set<ArticleMarker>(extraTokens);
  const expectedTokens = new Set<ArticleMarker>([
    ...extraTokens,
    ...(Object.keys(diagrams) as K[]),
  ]);
  const seenTokens = new Set<ArticleMarker>();
  const segments: ArticleSegment<K, E>[] = [];
  let lastIndex = 0;
  let proseCount = 0;

  for (const match of html.matchAll(ARTICLE_MARKER_COMMENT_RE)) {
    const rawToken = match[1];
    const parsed = ArticleMarker.fromUnknown(rawToken);
    if (!parsed.ok) {
      throw new Error(`Unknown article marker "${rawToken}" in Markdown`, {
        cause: parsed.error,
      });
    }
    const token = parsed.value;
    const index = match.index ?? 0;
    const before = html.slice(lastIndex, index).trim();
    if (before) {
      segments.push({
        type: "html",
        key: `prose-${proseCount++}`,
        html: before,
      });
    }

    if (seenTokens.has(token)) {
      throw new Error(`Duplicate article marker "${token}" in Markdown`);
    }
    seenTokens.add(token);

    if (extraSet.has(token)) {
      segments.push({ type: "extra", key: token } as ArticleSegment<K, E>);
    } else if (token in diagrams) {
      const key = token as K;
      const spec = diagrams[key];
      if (!spec) {
        throw new Error(`Missing diagram spec for marker "${token}"`);
      }
      segments.push({
        type: "diagram",
        key,
        svg: readDiagramSvg(spec.file),
        caption: spec.caption,
        description: spec.description,
        anchorId: spec.anchorId,
      } as ArticleSegment<K, E>);
    } else {
      throw new Error(
        `Unhandled article marker "${token}" in Markdown (not provided in diagrams or extras)`,
      );
    }

    lastIndex = index + match[0].length;
  }

  for (const expected of expectedTokens) {
    if (!seenTokens.has(expected)) {
      throw new Error(
        `Expected article marker "${expected}" was not found in Markdown`,
      );
    }
  }

  const tail = html.slice(lastIndex).trim();
  if (tail) {
    segments.push({ type: "html", key: `prose-${proseCount++}`, html: tail });
  }

  return segments;
}
