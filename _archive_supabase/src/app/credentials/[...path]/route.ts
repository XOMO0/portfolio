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
  if (!path.toLowerCase().endsWith(".pdf")) {
    return new Response("Not found", { status: 404 });
  }

  const supabase = await createServerSupabase();
  if (!supabase) return new Response("Not found", { status: 404 });

  const admin = await getAdmin();
  const lookupClient = createServiceSupabase() ?? supabase;

  const [{ data: education }, { data: certification }] = await Promise.all([
    lookupClient.from("education").select("id,is_published").eq("certificate_path", path).maybeSingle(),
    lookupClient.from("certifications").select("id,is_published").eq("file_path", path).maybeSingle(),
  ]);

  if (!education && !certification) {
    return new Response("Not found", { status: 404 });
  }

  const isPublic = Boolean(education?.is_published || certification?.is_published);
  if (!isPublic && !admin) {
    return new Response("Not found", { status: 404 });
  }

  const signingClient = createServiceSupabase() ?? (admin ? admin.supabase : null);
  if (!signingClient) {
    return new Response("Private document signing is not configured on the server.", { status: 503 });
  }

  const { data: signed, error } = await signingClient.storage
    .from("portfolio-documents")
    .createSignedUrl(path, 60);

  if (error || !signed?.signedUrl) {
    return new Response("Not found", { status: 404 });
  }

  return NextResponse.redirect(signed.signedUrl, {
    status: 307,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
