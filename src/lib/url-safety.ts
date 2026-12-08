/**
 * Sanitizes URLs rendered inside Markdown links and images.
 * Blocks javascript:, data:, vbscript:, protocol-relative // links, and other unsafe schemes.
 */
export function sanitizeMarkdownUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  // Allow safe in-page hash or single-slash relative paths (never protocol-relative "//")
  if (trimmed.startsWith("#")) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) return "";
    if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }

  return "";
}

export function isExternalHttpUrl(href: string | undefined): boolean {
  if (!href) return false;
  return /^https?:\/\//i.test(href);
}

