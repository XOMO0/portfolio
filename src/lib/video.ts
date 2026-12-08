export function getVideoEmbedUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");

    if (host === "youtu.be") {
      const segments = url.pathname.split("/").filter(Boolean);
      const id = segments.length === 1 ? segments[0] : "";
      if (/^[a-z0-9_-]{11}$/i.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
      return null;
    }

    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      const id =
        (url.pathname === "/watch" ? url.searchParams.get("v") : null) ??
        url.pathname.match(/^\/(?:embed|shorts|live)\/([a-z0-9_-]{11})\/?$/i)?.[1] ??
        "";
      if (/^[a-z0-9_-]{11}$/i.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
      return null;
    }

    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const vimeoId =
        host === "player.vimeo.com"
          ? url.pathname.match(/^\/video\/(\d{1,12})\/?$/)?.[1]
          : url.pathname.match(/^\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d{1,12})(?:\/[a-z0-9]+)?\/?$/i)?.[1];
      if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`;
    }
  } catch {
    return null;
  }
  return null;
}
