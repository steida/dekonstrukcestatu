import { generateLlmsFullTxt } from "@/lib/feeds";

export const dynamic = "force-static";

export function GET(): Response {
  return new Response(generateLlmsFullTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
