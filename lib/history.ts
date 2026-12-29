/**
 * Replaces the current browser URL without clobbering Next.js App Router's
 * `history.state` (`__NA`, `__PRIVATE_NEXTJS_INTERNALS_TREE`) and without
 * throwing in opaque-origin or rate-limited browser environments (local file
 * previews, sandboxed iframes, Safari history throttling).
 */
export function replaceUrl(nextUrl: string | URL): void {
  try {
    window.history.replaceState(window.history.state, "", nextUrl);
  } catch {
    // Ignore SecurityError in opaque-origin / rate-limited environments.
  }
}
