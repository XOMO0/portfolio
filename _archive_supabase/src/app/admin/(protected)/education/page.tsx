import type { Metadata } from "next";
import { deleteEducation, saveEducation, uploadCredential } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

type EducationRecord = { id: string; institution: string; degree: string; specialization: string | null; start_year: number | null; passing_year: number | null; grade: string | null; description: string | null; certificate_path: string | null; sort_order: number; is_published: boolean };

export const metadata: Metadata = { title: "Education | Portfolio CMS" };

export default async function AdminEducation({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: items }, notice] = await Promise.all([supabase.from("education").select("*").order("sort_order"), searchParams]);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />CONTENT</p><h1>Education</h1><p>Manage education details. Grade and start year stay blank unless you provide them.</p></div></header>{notice.saved ? <p className="form-feedback success">Education saved.</p> : null}{notice.deleted ? <p className="form-feedback success">Education removed.</p> : null}{notice.error ? <p className="admin-error">Check the PDF and try again.</p> : null}<div className="admin-record-list">{items?.map((item) => <EducationForm item={item as EducationRecord} key={item.id} />)}</div><section className="admin-panel"><p className="eyebrow"><span className="eyebrow-line" />ADD EDUCATION</p><h2>New education entry</h2><EducationForm /></section></div>;
}

function EducationForm({ item }: { item?: EducationRecord }) {
  return <form action={saveEducation} className="admin-form admin-panel">
    {item ? <><input type="hidden" name="id" value={item.id} /><input type="hidden" name="credential_kind" value="education" /></> : null}
    <div className="form-row"><label>Institution<input name="institution" required defaultValue={item?.institution} /></label><label>Degree<input name="degree" required defaultValue={item?.degree} /></label></div>
    <div className="form-row"><label>Specialization<input name="specialization" defaultValue={item?.specialization ?? ""} /></label><label>Start year<input name="start_year" type="number" min="1950" max="2100" defaultValue={item?.start_year ?? ""} /></label><label>Passing year<input name="passing_year" type="number" min="1950" max="2100" defaultValue={item?.passing_year ?? ""} /></label></div>
    <div className="form-row"><label>Grade<input name="grade" defaultValue={item?.grade ?? ""} /></label><label>Display order<input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} /></label></div>
    <label>Description<textarea name="description" rows={3} defaultValue={item?.description ?? ""} /></label>
    {item ? <><label>Certificate PDF<input type="file" name="file" accept="application/pdf,.pdf" /><small>Optional PDF, up to 10 MB. Uploading replaces the previous file.</small></label><button className="button button-outline" type="submit" formAction={uploadCredential}>Upload or replace certificate</button></> : null}
    <label className="check-label"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? true} /> Visible on the public site</label>
    <div className="admin-form-actions"><button className="button button-primary" type="submit">Save education</button>{item ? <button className="button button-danger" type="submit" formAction={deleteEducation} onClick={(event) => { if (!window.confirm("Remove this education record?")) event.preventDefault(); }}>Delete</button> : null}</div>
  </form>;
}
