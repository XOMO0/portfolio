import type { Metadata } from "next";
import Image from "next/image";
import { deleteExperience, saveExperience, uploadExperienceLogo } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";
import { requireAdmin } from "@/lib/auth";
import { mediaUrl } from "@/lib/content";

type ExperienceRecord = { id: string; position: string; company: string; employment_type: string | null; start_date: string | null; end_date: string | null; description: string | null; responsibilities: string[]; technologies: string[]; achievements: string[]; logo_path: string | null; is_published: boolean; sort_order: number };

export const metadata: Metadata = { title: "Experience | Portfolio CMS" };

export default async function AdminExperience({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: entries }, notice] = await Promise.all([supabase.from("experience").select("*").order("sort_order"), searchParams]);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />CONTENT</p><h1>Experience</h1><p>Edit professional roles and the responsibilities you choose to show publicly.</p></div></header>{notice.saved ? <p className="form-feedback success">Experience saved.</p> : null}{notice.deleted ? <p className="form-feedback success">Experience removed.</p> : null}{notice.error ? <p className="admin-error">Check the logo image and try again.</p> : null}<div className="admin-record-list">{entries?.map((entry) => <ExperienceForm entry={entry as ExperienceRecord} key={entry.id} />)}</div><section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />ADD EXPERIENCE</p><h2>New role</h2></div></div><ExperienceForm /></section></div>;
}

function ExperienceForm({ entry }: { entry?: ExperienceRecord }) {
  return <section className="admin-panel"><form action={saveExperience} className="admin-form">{entry ? <><input type="hidden" name="id" value={entry.id} /><input type="hidden" name="logo_id" value={entry.id} /></> : null}
    <div className="form-row"><label>Position<input name="position" required defaultValue={entry?.position} placeholder="Job title" /></label><label>Company<input name="company" required defaultValue={entry?.company} placeholder="Company or organization" /></label></div>
    <div className="form-row"><label>Employment type<input name="employment_type" defaultValue={entry?.employment_type ?? ""} placeholder="Internship" /></label><label>Start date<input name="start_date" type="date" defaultValue={entry?.start_date ?? ""} /></label><label>End date<input name="end_date" type="date" defaultValue={entry?.end_date ?? ""} /></label></div>
    <label>Short description<textarea name="description" rows={2} defaultValue={entry?.description ?? ""} /></label>
    <label>Responsibilities <small>One per line.</small><textarea name="responsibilities" rows={4} defaultValue={entry?.responsibilities?.join("\n")} /></label>
    <label>Technologies <small>Separate with commas.</small><input name="technologies" defaultValue={entry?.technologies?.join(", ")} /></label>
    <label>Achievements <small>One per line. Leave blank where there is no verified item.</small><textarea name="achievements" rows={3} defaultValue={entry?.achievements?.join("\n")} /></label>
    {entry ? <><label>Optional company logo<input type="file" name="file" accept="image/jpeg,image/png,image/webp" /><small>JPG, PNG or WebP up to 2 MB.</small></label>{entry.logo_path ? <Image className="upload-preview" src={mediaUrl(entry.logo_path)} width={320} height={160} unoptimized alt={`${entry.company} logo`} /> : null}<button className="button button-outline" type="submit" formAction={uploadExperienceLogo}>Upload or replace logo</button></> : null}
    <div className="form-row checkbox-row"><label className="check-label"><input type="checkbox" name="is_published" defaultChecked={entry?.is_published ?? true} /> Visible on the public site</label><label>Display order<input name="sort_order" type="number" defaultValue={entry?.sort_order ?? 0} /></label></div>
    <div className="admin-form-actions"><button className="button button-primary" type="submit">Save role</button>{entry ? <ConfirmSubmitButton className="button button-danger" message="Remove this experience record?" formAction={deleteExperience}>Delete</ConfirmSubmitButton> : null}</div>
  </form></section>;
}
