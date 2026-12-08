import { getAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  if (!segments?.length || segments.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) return new Response("Not found", { status: 404 });
  const path = segments.join("/");
  const supabase = await createServerSupabase();
  if (!supabase) return new Response("Not found", { status: 404 });
  const [{ data: education }, { data: certification }] = await Promise.all([
    supabase.from("education").select("id,is_published").eq("certificate_path", path).maybeSingle(),
    supabase.from("certifications").select("id,is_published").eq("file_path", path).maybeSingle(),
  ]);
  const isPublic = Boolean(education?.is_published || certification?.is_published);
  if (!isPublic && !(await getAdmin())) return new Response("Not found", { status: 404 });
  const { data: file, error } = await supabase.storage.from("portfolio-documents").download(path);
  if (error || !file) return new Response("Not found", { status: 404 });
  return new Response(file, { headers: { "Content-Type": "application/pdf", "Content-Disposition": "inline", "X-Content-Type-Options": "nosniff", "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store" } });
}
