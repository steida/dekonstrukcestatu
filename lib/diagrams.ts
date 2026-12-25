import type { DiagramSpec } from "./diagram-specs";

export type { DiagramSpec };

const diagramFiles = import.meta.glob<string>(
  "../content/blog/diagrams/*.svg",
  {
    eager: true,
    import: "default",
    query: "?raw",
  },
);

export type ArticleSegment<K extends string, E extends string = never> =
  | { type: "html"; key: string; html: string }
  | ([E] extends [never] ? never : { type: "extra"; key: E })
  | {
      type: "diagram";
      key: K;
      svg: string;
      caption: string;
      description: string;
      anchorId?: string;
    };

export function readDiagramSvg(file: string): string {
  const svg = diagramFiles[`../content/blog/diagrams/${file}`];
  if (svg === undefined) throw new Error(`Missing diagram: ${file}`);
  return svg.trim();
}

export function splitArticleSegments<
  K extends string,
  E extends string = never,
>(
  html: string,
  diagrams: Record<K, DiagramSpec>,
  extraTokens: readonly E[] = [],
): ArticleSegment<K, E>[] {
  const diagramKeys = Object.keys(diagrams) as K[];
  const allTokens = [...extraTokens, ...diagramKeys];
  if (allTokens.length === 0) {
    const trimmed = html.trim();
    return trimmed ? [{ type: "html", key: "prose-0", html: trimmed }] : [];
  }

  const markerRe = new RegExp(`<!--\\s*(${allTokens.join("|")})\\s*-->`, "g");
  const extraSet = new Set<string>(extraTokens);
  const segments: ArticleSegment<K, E>[] = [];
  let lastIndex = 0;
  let proseCount = 0;

  for (const match of html.matchAll(markerRe)) {
    const index = match.index ?? 0;
    const before = html.slice(lastIndex, index).trim();
    if (before) {
      segments.push({
        type: "html",
        key: `prose-${proseCount++}`,
        html: before,
      });
    }

    const token = match[1];
    if (extraSet.has(token)) {
      segments.push({ type: "extra", key: token } as ArticleSegment<K, E>);
    } else if (token in diagrams) {
      const key = token as K;
      const spec = diagrams[key];
      segments.push({
        type: "diagram",
        key,
        svg: readDiagramSvg(spec.file),
        caption: spec.caption,
        description: spec.description,
        anchorId: spec.anchorId,
      });
    }

    lastIndex = index + match[0].length;
  }

  const tail = html.slice(lastIndex).trim();
  if (tail) {
    segments.push({ type: "html", key: `prose-${proseCount++}`, html: tail });
  }

  return segments;
}
