import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  if (
    !segments?.length ||
    segments.some((part) => !part || part === "." || part === ".." || part.includes("\\") || part.includes("\0"))
  ) {
    return new Response("Not found", { status: 404 });
  }

  const path = segments.join("/");
  const supabase = await createServerSupabase();
  if (!supabase) return new Response("Not found", { status: 404 });

  const admin = await getAdmin();
  const reader = createServiceSupabase() ?? supabase;

  const [{ data: media }, { data: experience }, { data: architecture }] = await Promise.all([
    reader.from("project_media").select("project_id, projects(status, deleted_at)").eq("storage_path", path).maybeSingle(),
    reader.from("experience").select("id,is_published").eq("logo_path", path).maybeSingle(),
    reader.from("project_architectures").select("project_id,is_published,projects(status,deleted_at)").eq("fallback_image_path", path).maybeSingle(),
  ]);

  const mediaProject = Array.isArray(media?.projects) ? media.projects[0] : (media?.projects as { status?: string; deleted_at?: string | null } | null | undefined);
  const archProject = Array.isArray(architecture?.projects) ? architecture.projects[0] : (architecture?.projects as { status?: string; deleted_at?: string | null } | null | undefined);

  const publicAsset =
    (mediaProject?.status === "published" && !mediaProject.deleted_at) ||
    experience?.is_published === true ||
    Boolean(architecture?.is_published && archProject?.status === "published" && !archProject.deleted_at);

  if ((!media && !experience && !architecture) || (!publicAsset && !admin)) {
    return new Response("Not found", { status: 404 });
  }

  const storageClient = createServiceSupabase() ?? supabase;
  const { data: file, error } = await storageClient.storage.from("portfolio-media").download(path);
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
