"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { CACHE_TAGS, revalidatePublicPortfolio } from "@/lib/cache";
import { getVideoEmbedUrl } from "@/lib/video";
import { parseProjectFeaturePayload, parseResumeCustomSections } from "@/lib/feature-validation";
import { validateAndSanitizeImageUpload, validatePdfUpload } from "@/lib/upload-validation";

const str = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
const lines = (value: string) => value.split(/\r?\n/).map((part) => part.trim()).filter(Boolean);
const tags = (value: string) => value.split(/[\n,]/).map((part) => part.trim()).filter(Boolean);
const optional = (value: string) => value || null;
const httpsUrl = z.union([z.literal(""), z.string().url().refine((value) => value.startsWith("https://"), "Use a secure https URL.")]);

export async function saveProject(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const parsed = z.object({
    title: z.string().min(2).max(120),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
    category: z.string().min(2).max(80),
    short_description: z.string().min(10).max(300),
    overview: z.string().max(12000),
    problem_statement: z.string().max(8000),
    solution: z.string().max(12000),
    architecture: z.string().max(12000),
    implementation_details: z.string().max(12000),
    challenges: z.string().max(12000),
    results: z.string().max(12000),
    github_url: httpsUrl,
    live_demo_url: httpsUrl,
    video_url: z.string().max(500),
    cover_path: z.string().max(500),
    status: z.enum(["draft", "published"]),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).safeParse({
    title: str(data, "title"),
    slug: str(data, "slug"),
    category: str(data, "category"),
    short_description: str(data, "short_description"),
    overview: str(data, "overview"),
    problem_statement: str(data, "problem_statement"),
    solution: str(data, "solution"),
    architecture: str(data, "architecture"),
    implementation_details: str(data, "implementation_details"),
    challenges: str(data, "challenges"),
    results: str(data, "results"),
    github_url: str(data, "github_url"),
    live_demo_url: str(data, "live_demo_url"),
    video_url: str(data, "video_url"),
    cover_path: str(data, "cover_path"),
    status: str(data, "status"),
    sort_order: str(data, "sort_order") || "0",
  });
  if (!parsed.success || (parsed.data.video_url && !getVideoEmbedUrl(parsed.data.video_url))) {
    redirect("/admin/projects?error=validation");
  }
  const featurePayload = parseProjectFeaturePayload({
    nodes: str(data, "architecture_nodes"),
    edges: str(data, "architecture_edges"),
    steps: str(data, "walkthrough_steps"),
    animationPreset: str(data, "walkthrough_animation_preset"),
  });
  if (!featurePayload) redirect(`/admin/projects${id ? `/${id}` : ""}?error=features`);

  const p = parsed.data;
  if (p.cover_path && id) {
    const { data: coverMedia } = await supabase
      .from("project_media")
      .select("id")
      .eq("project_id", id)
      .eq("storage_path", p.cover_path)
      .maybeSingle();
    if (!coverMedia) redirect(`/admin/projects/${id}?error=validation`);
  }

  const payload = {
    ...p,
    featured: data.get("featured") === "on",
    objectives: lines(str(data, "objectives")),
    features: lines(str(data, "features")),
    video_url: optional(p.video_url),
    cover_path: id ? optional(p.cover_path) : null,
    github_url: optional(p.github_url),
    live_demo_url: optional(p.live_demo_url),
  };

  const result = id
    ? await supabase.from("projects").update(payload).eq("id", z.string().uuid().parse(id)).select("id").single()
    : await supabase.from("projects").insert(payload).select("id").single();
  if (result.error || !result.data) redirect("/admin/projects?error=save");

  await supabase.from("project_technologies").delete().eq("project_id", result.data.id);
  const technologyList = tags(str(data, "technologies"));
  if (technologyList.length) {
    await supabase
      .from("project_technologies")
      .insert(technologyList.map((technology, index) => ({ project_id: result.data.id, technology, sort_order: index })));
  }

  const mediaPaths = (await supabase.from("project_media").select("storage_path").eq("project_id", result.data.id)).data?.map((item) => item.storage_path) ?? [];
  const fallbackPath = str(data, "architecture_fallback_path");
  const stepMediaPaths = featurePayload.steps.map((step) => step.media_url).filter((path): path is string => Boolean(path));
  if ((fallbackPath && !mediaPaths.includes(fallbackPath)) || stepMediaPaths.some((path) => !mediaPaths.includes(path))) {
    redirect(`/admin/projects/${result.data.id}?error=features`);
  }

  const savedDiagram = await supabase.from("project_architectures").upsert({
    project_id: result.data.id,
    nodes: featurePayload.nodes.map((node) => ({ ...node, url: node.url || undefined })),
    edges: featurePayload.edges,
    fallback_image_path: fallbackPath || null,
    is_published: p.status === "published",
  }, { onConflict: "project_id" });

  const savedWalkthrough = await supabase.from("project_walkthroughs").upsert({
    project_id: result.data.id,
    steps: featurePayload.steps,
    animation_preset: featurePayload.animationPreset,
    is_enabled: data.get("walkthrough_enabled") === "on",
  }, { onConflict: "project_id" });

  if (savedDiagram.error || savedWalkthrough.error) redirect(`/admin/projects/${result.data.id}?error=features`);

  revalidatePublicPortfolio(["/", "/projects", `/projects/${p.slug}`, "/resume", "/sitemap.xml"], [CACHE_TAGS.projects]);
  if (str(data, "autosave") === "1") return;
  redirect(`/admin/projects/${result.data.id}?saved=1`);
}

export async function autosaveProject(data: FormData): Promise<{ ok: boolean; savedAt?: string; message?: string }> {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  if (!id) return { ok: false, message: "Save the new project once before autosaving." };
  const parsedId = z.string().uuid().safeParse(id);
  if (!parsedId.success) return { ok: false, message: "Invalid project ID." };

  const title = str(data, "title");
  const short_description = str(data, "short_description");
  if (title.length < 2 || short_description.length < 10) {
    return { ok: false, message: "Waiting for valid title and short description." };
  }

  const videoUrl = str(data, "video_url");
  if (videoUrl && !getVideoEmbedUrl(videoUrl)) {
    return { ok: false, message: "Video URL must be a valid YouTube or Vimeo link." };
  }

  const { error } = await supabase
    .from("projects")
    .update({
      title: title.slice(0, 120),
      category: str(data, "category").slice(0, 80) || "Software",
      short_description: short_description.slice(0, 300),
      overview: str(data, "overview").slice(0, 12000),
      problem_statement: str(data, "problem_statement").slice(0, 8000),
      solution: str(data, "solution").slice(0, 12000),
      architecture: str(data, "architecture").slice(0, 12000),
      implementation_details: str(data, "implementation_details").slice(0, 12000),
      challenges: str(data, "challenges").slice(0, 12000),
      results: str(data, "results").slice(0, 12000),
      objectives: lines(str(data, "objectives")),
      features: lines(str(data, "features")),
      video_url: optional(videoUrl),
    })
    .eq("id", parsedId.data);

  if (error) return { ok: false, message: "Autosave failed." };
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function softDeleteProject(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: project } = await supabase
    .from("projects")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  revalidatePublicPortfolio(["/", "/projects", project ? `/projects/${project.slug}` : "/projects", "/resume", "/sitemap.xml"], [CACHE_TAGS.projects]);
  redirect(`/admin/projects?trashed=${id}`);
}

export async function restoreProject(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: project } = await supabase
    .from("projects")
    .update({ deleted_at: null })
    .eq("id", id)
    .select("slug")
    .maybeSingle();
  revalidatePublicPortfolio(["/", "/projects", project ? `/projects/${project.slug}` : "/projects", "/resume", "/sitemap.xml"], [CACHE_TAGS.projects]);
  redirect("/admin/projects?restored=1");
}

export async function deleteProject(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: media } = await supabase.from("project_media").select("storage_path").eq("project_id", id);
  if (media?.length) await supabase.storage.from("portfolio-media").remove(media.map((item) => item.storage_path));
  await supabase.from("projects").delete().eq("id", id);
  revalidatePublicPortfolio(["/", "/projects", "/resume", "/sitemap.xml"], [CACHE_TAGS.projects]);
  redirect("/admin/projects?deleted=1");
}

export async function setProjectStatus(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const status = z.enum(["draft", "published"]).parse(str(data, "status"));
  const { data: project } = await supabase.from("projects").update({ status }).eq("id", id).select("slug").single();
  await supabase.from("project_architectures").update({ is_published: status === "published", updated_at: new Date().toISOString() }).eq("project_id", id);
  if (project) {
    revalidatePublicPortfolio(["/", "/projects", `/projects/${project.slug}`, "/resume", "/sitemap.xml"], [CACHE_TAGS.projects]);
  }
  redirect("/admin/projects?updated=1");
}

export async function saveProfile(data: FormData) {
  const { supabase } = await requireAdmin();
  const payload = z.object({
    name: z.string().min(2).max(120),
    headline: z.string().min(2).max(160),
    summary: z.string().max(3000),
    about: z.string().max(8000),
    location: z.string().max(160),
    email: z.string().email().max(254),
    linkedin_url: httpsUrl,
    github_url: httpsUrl,
  }).safeParse({
    name: str(data, "name"),
    headline: str(data, "headline"),
    summary: str(data, "summary"),
    about: str(data, "about"),
    location: str(data, "location"),
    email: str(data, "email"),
    linkedin_url: str(data, "linkedin_url"),
    github_url: str(data, "github_url"),
  });
  if (!payload.success) redirect("/admin/profile?error=validation");

  const { data: current } = await supabase.from("profiles").select("id").limit(1).maybeSingle();
  const query = current ? supabase.from("profiles").update(payload.data).eq("id", current.id) : supabase.from("profiles").insert(payload.data);
  const { error } = await query;
  if (error) redirect("/admin/profile?error=save");

  for (const [label, url] of [["LinkedIn", payload.data.linkedin_url], ["GitHub", payload.data.github_url]] as const) {
    const { data: link } = await supabase.from("social_links").select("id").ilike("label", label).maybeSingle();
    if (url) {
      if (link) await supabase.from("social_links").update({ url, is_visible: true }).eq("id", link.id);
      else await supabase.from("social_links").insert({ label, url, is_visible: true });
    } else if (link) {
      await supabase.from("social_links").update({ is_visible: false }).eq("id", link.id);
    }
  }

  revalidatePublicPortfolio(["/", "/about", "/contact", "/resume"], [CACHE_TAGS.profile, CACHE_TAGS.socialLinks]);
  redirect("/admin/profile?saved=1");
}

export async function saveSkill(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const payload = z.object({
    category: z.string().min(2).max(80),
    name: z.string().min(1).max(100),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).parse({ category: str(data, "category"), name: str(data, "name"), sort_order: str(data, "sort_order") || "0" });
  if (id) await supabase.from("skills").update(payload).eq("id", z.string().uuid().parse(id));
  else await supabase.from("skills").insert(payload);
  revalidatePublicPortfolio(["/", "/skills", "/resume"], [CACHE_TAGS.skills]);
  redirect("/admin/skills?saved=1");
}

export async function deleteSkill(data: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("skills").delete().eq("id", z.string().uuid().parse(str(data, "id")));
  revalidatePublicPortfolio(["/", "/skills", "/resume"], [CACHE_TAGS.skills]);
  redirect("/admin/skills?deleted=1");
}

export async function saveExperience(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const payload = z.object({
    company: z.string().min(2).max(180),
    position: z.string().min(2).max(140),
    employment_type: z.string().max(80),
    start_date: z.string(),
    end_date: z.string(),
    description: z.string().max(4000),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).parse({
    company: str(data, "company"),
    position: str(data, "position"),
    employment_type: str(data, "employment_type"),
    start_date: str(data, "start_date"),
    end_date: str(data, "end_date"),
    description: str(data, "description"),
    sort_order: str(data, "sort_order") || "0",
  });
  const record = {
    ...payload,
    employment_type: optional(payload.employment_type),
    start_date: optional(payload.start_date),
    end_date: optional(payload.end_date),
    responsibilities: lines(str(data, "responsibilities")),
    technologies: tags(str(data, "technologies")),
    achievements: lines(str(data, "achievements")),
    is_published: data.get("is_published") === "on",
  };
  if (id) await supabase.from("experience").update(record).eq("id", z.string().uuid().parse(id));
  else await supabase.from("experience").insert(record);
  revalidatePublicPortfolio(["/", "/experience", "/resume"], [CACHE_TAGS.experience]);
  redirect("/admin/experience?saved=1");
}

export async function deleteExperience(data: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("experience").delete().eq("id", z.string().uuid().parse(str(data, "id")));
  revalidatePublicPortfolio(["/", "/experience", "/resume"], [CACHE_TAGS.experience]);
  redirect("/admin/experience?deleted=1");
}

export async function saveEducation(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const payload = z.object({
    institution: z.string().min(2).max(200),
    degree: z.string().min(2).max(160),
    specialization: z.string().max(120),
    start_year: z.string(),
    passing_year: z.string(),
    grade: z.string().max(80),
    description: z.string().max(3000),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).parse({
    institution: str(data, "institution"),
    degree: str(data, "degree"),
    specialization: str(data, "specialization"),
    start_year: str(data, "start_year"),
    passing_year: str(data, "passing_year"),
    grade: str(data, "grade"),
    description: str(data, "description"),
    sort_order: str(data, "sort_order") || "0",
  });
  const record = {
    ...payload,
    specialization: optional(payload.specialization),
    start_year: payload.start_year ? Number(payload.start_year) : null,
    passing_year: payload.passing_year ? Number(payload.passing_year) : null,
    grade: optional(payload.grade),
    description: optional(payload.description),
    is_published: data.get("is_published") === "on",
  };
  if (id) await supabase.from("education").update(record).eq("id", z.string().uuid().parse(id));
  else await supabase.from("education").insert(record);
  revalidatePublicPortfolio(["/", "/about", "/resume"], [CACHE_TAGS.education]);
  redirect("/admin/education?saved=1");
}

export async function deleteEducation(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: record } = await supabase.from("education").select("certificate_path").eq("id", id).maybeSingle();
  if (record?.certificate_path) await supabase.storage.from("portfolio-documents").remove([record.certificate_path]);
  await supabase.from("education").delete().eq("id", id);
  revalidatePublicPortfolio(["/", "/about", "/resume"], [CACHE_TAGS.education]);
  redirect("/admin/education?deleted=1");
}

export async function saveCertification(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const payload = z.object({
    name: z.string().min(2).max(180),
    issuer: z.string().max(180),
    issue_date: z.string(),
    credential_url: httpsUrl,
    description: z.string().max(2000),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).parse({
    name: str(data, "name"),
    issuer: str(data, "issuer"),
    issue_date: str(data, "issue_date"),
    credential_url: str(data, "credential_url"),
    description: str(data, "description"),
    sort_order: str(data, "sort_order") || "0",
  });
  const record = {
    ...payload,
    issuer: optional(payload.issuer),
    issue_date: optional(payload.issue_date),
    credential_url: optional(payload.credential_url),
    description: optional(payload.description),
    is_published: data.get("is_published") === "on",
  };
  if (id) await supabase.from("certifications").update(record).eq("id", z.string().uuid().parse(id));
  else await supabase.from("certifications").insert(record);
  revalidatePublicPortfolio(["/about", "/resume"], [CACHE_TAGS.certifications]);
  redirect("/admin/certifications?saved=1");
}

export async function deleteCertification(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: record } = await supabase.from("certifications").select("file_path").eq("id", id).maybeSingle();
  if (record?.file_path) await supabase.storage.from("portfolio-documents").remove([record.file_path]);
  await supabase.from("certifications").delete().eq("id", id);
  revalidatePublicPortfolio(["/about", "/resume"], [CACHE_TAGS.certifications]);
  redirect("/admin/certifications?deleted=1");
}

export async function saveSocialLink(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(data, "id");
  const payload = z.object({
    label: z.string().min(2).max(80),
    url: z.string().url().refine((value) => value.startsWith("https://")),
    sort_order: z.coerce.number().int().min(0).max(9999),
  }).parse({ label: str(data, "label"), url: str(data, "url"), sort_order: str(data, "sort_order") || "0" });
  const record = { ...payload, is_visible: data.get("is_visible") === "on" };
  if (id) await supabase.from("social_links").update(record).eq("id", z.string().uuid().parse(id));
  else await supabase.from("social_links").insert(record);
  revalidatePublicPortfolio(["/", "/contact", "/resume"], [CACHE_TAGS.socialLinks]);
  redirect("/admin/social-links?saved=1");
}

export async function deleteSocialLink(data: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("social_links").delete().eq("id", z.string().uuid().parse(str(data, "id")));
  revalidatePublicPortfolio(["/", "/contact", "/resume"], [CACHE_TAGS.socialLinks]);
  redirect("/admin/social-links?deleted=1");
}

export async function saveSiteSettings(data: FormData) {
  const { supabase } = await requireAdmin();
  const title = z.string().min(2).max(120).parse(str(data, "site_title"));
  const description = z.string().max(300).parse(str(data, "site_description"));
  await supabase.from("site_settings").upsert([{ key: "site_title", value: title }, { key: "site_description", value: description }], { onConflict: "key" });
  revalidatePublicPortfolio(["/", "/about", "/projects", "/experience", "/skills", "/contact", "/resume"], [CACHE_TAGS.settings]);
  redirect("/admin/settings?saved=1");
}

export type UploadState = { status: "idle" | "success" | "error"; message: string };

export async function uploadProjectMedia(_previous: UploadState, data: FormData): Promise<UploadState> {
  const { supabase } = await requireAdmin();
  const projectId = z.string().uuid().safeParse(str(data, "project_id"));
  const file = data.get("file");
  if (!projectId.success || !(file instanceof File)) return { status: "error", message: "Choose a project image." };

  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const validated = validateAndSanitizeImageUpload({
    bytes: rawBytes,
    declaredMimeType: file.type,
    fileName: file.name,
    maxBytes: 8 * 1024 * 1024,
  });
  if (!validated.ok) return { status: "error", message: validated.message };

  const path = `${projectId.data}/${crypto.randomUUID()}.${validated.extension}`;
  const upload = await supabase.storage.from("portfolio-media").upload(path, validated.bytes, { contentType: validated.mimeType, upsert: false });
  if (upload.error) return { status: "error", message: "Upload failed. Check the storage migration and try again." };

  const { count } = await supabase.from("project_media").select("id", { count: "exact", head: true }).eq("project_id", projectId.data);
  const { error } = await supabase.from("project_media").insert({
    project_id: projectId.data,
    storage_path: path,
    caption: optional(str(data, "caption").slice(0, 240)),
    alt_text: str(data, "alt_text").slice(0, 240),
    sort_order: count ?? 0,
  });
  if (error) {
    await supabase.storage.from("portfolio-media").remove([path]);
    return { status: "error", message: "Image uploaded, but the gallery record could not be saved." };
  }

  if (data.get("make_cover") === "on") await supabase.from("projects").update({ cover_path: path }).eq("id", projectId.data);

  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${projectId.data}`], [CACHE_TAGS.projects]);
  return { status: "success", message: "Image uploaded and metadata stripped." };
}

export async function updateProjectMedia(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const projectId = z.string().uuid().parse(str(data, "project_id"));
  await supabase.from("project_media").update({
    caption: optional(str(data, "caption").slice(0, 240)),
    alt_text: str(data, "alt_text").slice(0, 240),
    sort_order: Number(str(data, "sort_order")) || 0,
  }).eq("id", id).eq("project_id", projectId);
  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${projectId}`], [CACHE_TAGS.projects]);
  redirect(`/admin/projects/${projectId}?media=saved`);
}

export async function bulkSaveProjectMedia(projectId: string, updates: { id: string; alt_text: string; caption: string; sort_order: number }[]) {
  const { supabase } = await requireAdmin();
  const validProjectId = z.string().uuid().parse(projectId);
  const parsed = z.array(
    z.object({
      id: z.string().uuid(),
      alt_text: z.string().max(240),
      caption: z.string().max(240),
      sort_order: z.number().int().min(0).max(9999),
    }),
  ).max(100).parse(updates);

  await Promise.all(
    parsed.map((item) =>
      supabase
        .from("project_media")
        .update({
          alt_text: item.alt_text.trim(),
          caption: item.caption.trim() || null,
          sort_order: item.sort_order,
        })
        .eq("id", item.id)
        .eq("project_id", validProjectId),
    ),
  );
  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${validProjectId}`], [CACHE_TAGS.projects]);
  return { ok: true };
}

export async function moveProjectMedia(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const projectId = z.string().uuid().parse(str(data, "project_id"));
  const direction = z.enum(["up", "down"]).parse(str(data, "direction"));
  const { data: items } = await supabase.from("project_media").select("id,sort_order").eq("project_id", projectId).order("sort_order");
  const current = items?.findIndex((item) => item.id === id) ?? -1;
  const next = current + (direction === "up" ? -1 : 1);
  if (current >= 0 && items && next >= 0 && next < items.length) {
    const a = items[current], b = items[next];
    await Promise.all([
      supabase.from("project_media").update({ sort_order: b.sort_order }).eq("id", a.id).eq("project_id", projectId),
      supabase.from("project_media").update({ sort_order: a.sort_order }).eq("id", b.id).eq("project_id", projectId),
    ]);
  }
  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${projectId}`], [CACHE_TAGS.projects]);
  redirect(`/admin/projects/${projectId}`);
}

export async function deleteProjectMedia(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const projectId = z.string().uuid().parse(str(data, "project_id"));
  const { data: image } = await supabase.from("project_media").select("storage_path").eq("id", id).eq("project_id", projectId).single();
  if (image) {
    const [{ data: architecture }, { data: walkthrough }] = await Promise.all([
      supabase.from("project_architectures").select("fallback_image_path").eq("project_id", projectId).maybeSingle(),
      supabase.from("project_walkthroughs").select("steps").eq("project_id", projectId).maybeSingle(),
    ]);
    await supabase.storage.from("portfolio-media").remove([image.storage_path]);
    await supabase.from("project_media").delete().eq("id", id).eq("project_id", projectId);
    await supabase.from("projects").update({ cover_path: null }).eq("id", projectId).eq("cover_path", image.storage_path);
    if (architecture?.fallback_image_path === image.storage_path) {
      await supabase.from("project_architectures").update({ fallback_image_path: null, updated_at: new Date().toISOString() }).eq("project_id", projectId);
    }
    if (Array.isArray(walkthrough?.steps)) {
      const steps = walkthrough.steps.filter((step: { media_url?: string }) => step.media_url !== image.storage_path);
      if (steps.length !== walkthrough.steps.length) {
        await supabase.from("project_walkthroughs").update({ steps, updated_at: new Date().toISOString() }).eq("project_id", projectId);
      }
    }
  }
  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${projectId}`], [CACHE_TAGS.projects]);
  redirect(`/admin/projects/${projectId}`);
}

export async function setProjectCover(data: FormData) {
  const { supabase } = await requireAdmin();
  const projectId = z.string().uuid().parse(str(data, "project_id"));
  const path = z.string().min(1).max(500).parse(str(data, "storage_path"));
  const { data: media } = await supabase
    .from("project_media")
    .select("id")
    .eq("project_id", projectId)
    .eq("storage_path", path)
    .maybeSingle();
  if (!media) redirect(`/admin/projects/${projectId}?error=validation`);
  await supabase.from("projects").update({ cover_path: path }).eq("id", projectId);
  revalidatePublicPortfolio(["/", "/projects", `/admin/projects/${projectId}`], [CACHE_TAGS.projects]);
  redirect(`/admin/projects/${projectId}`);
}

export async function uploadResume(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const file = data.get("file");
  if (!(file instanceof File)) redirect("/admin/resume?error=file");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validated = validatePdfUpload({
    bytes,
    declaredMimeType: file.type,
    fileName: file.name,
    maxBytes: 10 * 1024 * 1024,
  });
  if (!validated.ok) redirect("/admin/resume?error=file");

  const path = `resume/${crypto.randomUUID()}.pdf`;
  const { error } = await supabase.storage.from("portfolio-documents").upload(path, validated.bytes, { contentType: "application/pdf", upsert: false });
  if (error) redirect("/admin/resume?error=upload");

  const { data: draft } = await supabase.from("resume_versions").select("resume_file_path").eq("id", id).eq("is_published", false).maybeSingle();
  if (!draft) {
    await supabase.storage.from("portfolio-documents").remove([path]);
    redirect("/admin/resume?error=draftfirst");
  }
  const updated = await supabase.from("resume_versions").update({ resume_file_path: path, download_source: "uploaded", updated_at: new Date().toISOString() }).eq("id", id).eq("is_published", false);
  if (updated.error) {
    await supabase.storage.from("portfolio-documents").remove([path]);
    redirect("/admin/resume?error=upload");
  }
  const { data: activeVersion } = await supabase.from("resume_versions").select("resume_file_path").eq("is_published", true).maybeSingle();
  if (draft.resume_file_path && draft.resume_file_path !== activeVersion?.resume_file_path) {
    await supabase.storage.from("portfolio-documents").remove([draft.resume_file_path]);
  }
  revalidatePath("/admin/resume");
  redirect("/admin/resume?saved=1");
}

export async function removeResume(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: draft } = await supabase.from("resume_versions").select("resume_file_path").eq("id", id).eq("is_published", false).maybeSingle();
  if (!draft) redirect("/admin/resume?error=draftfirst");
  await supabase.from("resume_versions").update({ resume_file_path: null, download_source: "generated" }).eq("id", id).eq("is_published", false);
  const { data: activeVersion } = await supabase.from("resume_versions").select("resume_file_path").eq("is_published", true).maybeSingle();
  if (draft.resume_file_path && draft.resume_file_path !== activeVersion?.resume_file_path) {
    await supabase.storage.from("portfolio-documents").remove([draft.resume_file_path]);
  }
  revalidatePath("/admin/resume");
  redirect("/admin/resume?removed=1");
}

const resumeSections = ["experience", "education", "skills", "projects", "certifications"] as const;

export async function saveResumeDraft(data: FormData) {
  const { supabase } = await requireAdmin();
  const parsed = z.object({
    id: z.union([z.literal(""), z.string().uuid()]),
    headline: z.string().trim().min(2).max(180),
    summary: z.string().trim().max(3000),
    download_source: z.enum(["generated", "uploaded"]),
  }).safeParse({ id: str(data, "id"), headline: str(data, "headline"), summary: str(data, "summary"), download_source: str(data, "download_source") });
  if (!parsed.success) redirect("/admin/resume?error=validation");

  const customSections = parseResumeCustomSections(str(data, "custom_sections"));
  if (!customSections) redirect("/admin/resume?error=validation");

  const [{ data: currentDraft }, { data: currentlyPublished }] = await Promise.all([
    parsed.data.id ? supabase.from("resume_versions").select("resume_file_path").eq("id", parsed.data.id).eq("is_published", false).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("resume_versions").select("resume_file_path").eq("is_published", true).maybeSingle(),
  ]);
  const resume_file_path = currentDraft?.resume_file_path ?? (parsed.data.download_source === "uploaded" ? currentlyPublished?.resume_file_path ?? null : null);
  if (parsed.data.download_source === "uploaded" && !resume_file_path) redirect("/admin/resume?error=uploadfirst");

  const order = resumeSections.map((key) => ({ key, position: Number(str(data, `order_${key}`)) || 0 })).sort((a, b) => a.position - b.position).map((item) => item.key);
  const visible = resumeSections.filter((key) => data.get(`visible_${key}`) === "on");
  const payload = {
    headline: parsed.data.headline,
    summary: parsed.data.summary,
    section_order: order,
    visible_sections: visible,
    custom_sections: customSections,
    download_source: parsed.data.download_source,
    resume_file_path,
    is_published: false,
    updated_at: new Date().toISOString(),
  };

  const result = parsed.data.id
    ? await supabase.from("resume_versions").update(payload).eq("id", parsed.data.id).eq("is_published", false).select("id").maybeSingle()
    : await supabase.from("resume_versions").insert(payload).select("id").single();
  if (result.error || !result.data) redirect("/admin/resume?error=save");

  revalidatePath("/admin/resume");
  redirect("/admin/resume?draftSaved=1");
}

export async function publishResumeDraft(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const { data: draft } = await supabase.from("resume_versions").select("id,download_source,resume_file_path").eq("id", id).eq("is_published", false).maybeSingle();
  if (!draft) redirect("/admin/resume?error=publish");
  if (draft.download_source === "uploaded" && !draft.resume_file_path) redirect("/admin/resume?error=uploadfirst");

  const { data: previousPath, error } = await supabase.rpc("publish_resume_version", { p_version_id: id });
  if (error) redirect("/admin/resume?error=publish");
  if (previousPath && previousPath !== draft.resume_file_path) {
    await supabase.storage.from("portfolio-documents").remove([previousPath]);
  }
  if (draft.resume_file_path && draft.download_source === "generated" && draft.resume_file_path !== previousPath) {
    await supabase.storage.from("portfolio-documents").remove([draft.resume_file_path]);
  }

  revalidatePublicPortfolio(["/", "/resume"], [CACHE_TAGS.resume]);
  redirect("/admin/resume?published=1");
}

export async function uploadCredential(data: FormData) {
  const { supabase } = await requireAdmin();
  const kind = z.enum(["education", "certifications"]).parse(str(data, "credential_kind"));
  const id = z.string().uuid().parse(str(data, "id"));
  const file = data.get("file");
  if (!(file instanceof File)) redirect(`/admin/${kind}?error=file`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  const validated = validatePdfUpload({
    bytes,
    declaredMimeType: file.type,
    fileName: file.name,
    maxBytes: 10 * 1024 * 1024,
  });
  if (!validated.ok) redirect(`/admin/${kind}?error=file`);

  const path = `credentials/${kind}/${id}/${crypto.randomUUID()}.pdf`;
  const uploaded = await supabase.storage.from("portfolio-documents").upload(path, validated.bytes, { contentType: "application/pdf", upsert: false });
  if (uploaded.error) redirect(`/admin/${kind}?error=upload`);

  let oldPath: string | null = null;
  if (kind === "education") {
    const { data: current } = await supabase.from("education").select("certificate_path").eq("id", id).maybeSingle();
    oldPath = current?.certificate_path ?? null;
    const { error } = await supabase.from("education").update({ certificate_path: path }).eq("id", id);
    if (error) {
      await supabase.storage.from("portfolio-documents").remove([path]);
      redirect("/admin/education?error=save");
    }
  } else {
    const { data: current } = await supabase.from("certifications").select("file_path").eq("id", id).maybeSingle();
    oldPath = current?.file_path ?? null;
    const { error } = await supabase.from("certifications").update({ file_path: path }).eq("id", id);
    if (error) {
      await supabase.storage.from("portfolio-documents").remove([path]);
      redirect("/admin/certifications?error=save");
    }
  }
  if (oldPath) await supabase.storage.from("portfolio-documents").remove([oldPath]);

  revalidatePublicPortfolio(["/about", "/resume", `/admin/${kind}`], [kind === "education" ? CACHE_TAGS.education : CACHE_TAGS.certifications]);
  redirect(`/admin/${kind}?saved=1`);
}

export async function uploadExperienceLogo(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const file = data.get("file");
  if (!(file instanceof File)) redirect("/admin/experience?error=logo");

  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const validated = validateAndSanitizeImageUpload({
    bytes: rawBytes,
    declaredMimeType: file.type,
    fileName: file.name,
    maxBytes: 2 * 1024 * 1024,
  });
  if (!validated.ok) redirect("/admin/experience?error=logo");

  const path = `experience/${id}/${crypto.randomUUID()}.${validated.extension}`;
  const upload = await supabase.storage.from("portfolio-media").upload(path, validated.bytes, { contentType: validated.mimeType, upsert: false });
  if (upload.error) redirect("/admin/experience?error=logo");

  const { data: current } = await supabase.from("experience").select("logo_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("experience").update({ logo_path: path }).eq("id", id);
  if (error) {
    await supabase.storage.from("portfolio-media").remove([path]);
    redirect("/admin/experience?error=logo");
  }
  if (current?.logo_path) await supabase.storage.from("portfolio-media").remove([current.logo_path]);

  revalidatePublicPortfolio(["/", "/experience", "/admin/experience"], [CACHE_TAGS.experience]);
  redirect("/admin/experience?saved=1");
}

export async function setMessageRead(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  await supabase.from("contact_messages").update({ is_read: data.get("is_read") === "on" }).eq("id", id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}

export async function updateMessageDetails(data: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(str(data, "id"));
  const status = z.enum(["New", "Read", "Replied", "Archived", "Spam"]).parse(str(data, "status"));
  const internal_notes = z.string().max(5000).parse(str(data, "internal_notes"));
  await supabase.from("contact_messages").update({ status, internal_notes, is_read: status !== "New" }).eq("id", id);
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages?updated=1");
}

export async function deleteMessage(data: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("contact_messages").delete().eq("id", z.string().uuid().parse(str(data, "id")));
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  redirect("/admin/messages");
}
