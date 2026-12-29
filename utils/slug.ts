const SPECIAL_LATIN_MAP: Record<string, string> = {
  ß: "ss",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  æ: "ae",
  œ: "oe",
  ı: "i",
};

/**
 * Converts text into a clean, URL-safe ASCII slug: strips diacritics and
 * non-decomposable European Latin letters, collapses non-alphanumeric runs
 * into a single `-`, and trims leading/trailing hyphens.
 */
export function slugify(text: string): string {
  const normalized = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{Mn}/gu, "")
    .replace(/[ßøłđðþæœı]/g, (ch) => SPECIAL_LATIN_MAP[ch] ?? ch);

  return normalized.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
