export function getVideoEmbedUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    let id = "";
    if (host === "youtu.be") id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      id = url.searchParams.get("v") ?? url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? "";
    }
    if (/^[a-z0-9_-]{11}$/i.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    const vimeoHost = host === "vimeo.com" || host === "player.vimeo.com";
    const vimeoId = vimeoHost ? url.pathname.match(/\/(?:video\/)?(\d+)/)?.[1] : null;
    if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`;
  } catch {
    return null;
  }
  return null;
}
