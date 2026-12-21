import {
  loadHighlightedModelSource,
  type ModelSourceKey,
} from "@/lib/tax-reform-model/source-code";

export const dynamic = "force-static";

const FILE_TO_KEY: Readonly<Record<string, ModelSourceKey>> = {
  "engine.json": "engine",
  "data.json": "data",
};

export function generateStaticParams(): readonly { file: string }[] {
  return Object.keys(FILE_TO_KEY).map((file) => ({ file }));
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ file: string }> },
): Promise<Response> {
  const { file } = await context.params;
  const key = FILE_TO_KEY[file];
  if (!key) {
    return new Response("Not found", { status: 404 });
  }
  const payload = await loadHighlightedModelSource(key);
  return Response.json(payload);
}
