import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createServerSupabase, createServiceSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const supabase = await createServerSupabase();
  if (!supabase) return NextResponse.redirect(new URL("/resume?download=1", request.url));

  const requestUrl = new URL(request.url);
  const preview = requestUrl.searchParams.get("preview") === "1";
  const admin = await getAdmin();
  if (preview && !admin) return new Response("Not found", { status: 404 });

  const versionId = requestUrl.searchParams.get("id");
  const service = createServiceSupabase();
  const queryClient = preview && admin ? admin.supabase : service;

  if (!queryClient) {
    return preview
      ? new Response("Not found", { status: 404 })
      : NextResponse.redirect(new URL("/resume?download=1", request.url));
  }

  const versionQuery = queryClient.from("resume_versions").select("download_source,resume_file_path");
  const { data: version } =
    preview && versionId
      ? await versionQuery.eq("id", versionId).eq("is_published", false).maybeSingle()
      : await versionQuery.eq("is_published", true).limit(1).maybeSingle();

  if (version?.download_source !== "uploaded" || !version.resume_file_path) {
    return preview
      ? new Response("Not found", { status: 404 })
      : NextResponse.redirect(new URL("/resume?download=1", request.url));
  }

  const signingClient = service ?? (admin ? admin.supabase : null);
  if (!signingClient) {
    return new Response("Private document signing is not configured on the server.", { status: 503 });
  }

  const { data: signed, error } = await signingClient.storage
    .from("portfolio-documents")
    .createSignedUrl(version.resume_file_path, 60, {
      download: preview ? undefined : "Monish-Tembhurne-Resume.pdf",
    });

  if (error || !signed?.signedUrl) {
    return new Response("Resume not found", { status: 404 });
  }

  return NextResponse.redirect(signed.signedUrl, {
    status: 307,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
