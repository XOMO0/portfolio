import { getVideoEmbedUrl } from "@/lib/video";

export function VideoEmbed({ url, title }: { url: string | null; title: string }) {
  const embedUrl = getVideoEmbedUrl(url);
  if (!embedUrl) return null;
  return (
    <div className="video-frame">
      <iframe src={embedUrl} title={`${title} demonstration video`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </div>
  );
}
