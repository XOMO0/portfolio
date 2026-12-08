import { getProjects } from "@/lib/content";

export const dynamic = "force-static";

export function GET() {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || "https://monishtembhurne.dev").replace(/\/+$/, "");
  const projects = getProjects();
  const routes = [
    "",
    "/projects",
    "/about",
    "/experience",
    "/skills",
    "/resume",
    "/contact",
    ...projects.map((project) => `/projects/${encodeURIComponent(project.slug)}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes
    .map((route) => `<url><loc>${origin}${route}</loc></url>`)
    .join("")}</urlset>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
