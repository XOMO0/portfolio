import { getAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) return Response.redirect(new URL("/resume?download=1", request.url));
  const preview = new URL(request.url).searchParams.get("preview") === "1";
  if (preview && !(await getAdmin())) return new Response("Not found", { status: 404 });
  const versionId = new URL(request.url).searchParams.get("id");
  const versionQuery = supabase.from("resume_versions").select("download_source,resume_file_path");
  const { data: version } = preview && versionId
    ? await versionQuery.eq("id", versionId).eq("is_published", false).maybeSingle()
    : await versionQuery.eq("is_published", true).limit(1).maybeSingle();
  if (version?.download_source !== "uploaded" || !version.resume_file_path) return preview ? new Response("Not found", { status: 404 }) : Response.redirect(new URL("/resume?download=1", request.url));
  const { data: file, error } = await supabase.storage.from("portfolio-documents").download(version.resume_file_path);
  if (error || !file) return new Response("Resume not found", { status: 404 });
  return new Response(file, { headers: {
    "Content-Type": "application/pdf",
    "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="Monish-Tembhurne-Resume.pdf"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  } });
}
