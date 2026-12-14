/**
 * Replaces the URL hash without clobbering Next.js App Router's `history.state`
 * (`__NA`, `__PRIVATE_NEXTJS_INTERNALS_TREE`) and without throwing in
 * opaque-origin or rate-limited browser environments (local file previews,
 * sandboxed iframes, Safari history throttling).
 */
export function replaceUrlHash(hash: string): void {
  const normalized = hash.startsWith("#") ? hash : `#${hash}`;
  const nextUrl = `${window.location.pathname}${window.location.search}${normalized}`;
  try {
    window.history.replaceState(window.history.state, "", nextUrl);
  } catch {
    // Ignore SecurityError in opaque-origin / rate-limited environments.
  }
}
