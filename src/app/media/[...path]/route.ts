import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  if (!segments?.length || segments.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) return new Response("Not found", { status: 404 });
  const path = segments.join("/");
  const supabase = await createServerSupabase();
  if (!supabase) return new Response("Not found", { status: 404 });
  const [{ data: media }, { data: experience }] = await Promise.all([
    supabase.from("project_media").select("project_id, projects(status)").eq("storage_path", path).maybeSingle(),
    supabase.from("experience").select("id,is_published").eq("logo_path", path).maybeSingle(),
  ]);
  const relation = media?.projects as unknown;
  const related = (Array.isArray(relation) ? relation[0] : relation) as { status: string } | null | undefined;
  const publicAsset = related?.status === "published" || experience?.is_published === true;
  if ((!media && !experience) || (!publicAsset && !(await getAdmin()))) return new Response("Not found", { status: 404 });
  const { data: file, error } = await supabase.storage.from("portfolio-media").download(path);
  if (error || !file) return new Response("Not found", { status: 404 });
  return new NextResponse(file, {
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "Content-Disposition": "inline",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": publicAsset ? "public, max-age=3600, stale-while-revalidate=86400" : "private, no-store",
    },
  });
}
