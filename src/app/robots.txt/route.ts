export const dynamic = "force-static";

export function GET() {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://monishtembhurne.dev").replace(/\/+$/, "");
  const body = `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
