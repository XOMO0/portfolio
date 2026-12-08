import type { Metadata } from "next";
import Link from "next/link";
import { deleteCertification, saveCertification, uploadCredential } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

type CertificationRecord = { id: string; name: string; issuer: string | null; issue_date: string | null; credential_url: string | null; description: string | null; file_path: string | null; sort_order: number; is_published: boolean };

export const metadata: Metadata = { title: "Certifications | Portfolio CMS" };

export default async function AdminCertifications({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: items }, notice] = await Promise.all([supabase.from("certifications").select("*").order("sort_order"), searchParams]);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />CONTENT</p><h1>Certifications</h1><p>No certifications are pre-filled. Add only credentials you have earned.</p></div></header>{notice.saved ? <p className="form-feedback success">Certification saved.</p> : null}{notice.deleted ? <p className="form-feedback success">Certification removed.</p> : null}{notice.error ? <p className="admin-error">Check the PDF and try again.</p> : null}<div className="admin-record-list">{items?.map((item) => <CertificationForm item={item as CertificationRecord} key={item.id} />)}</div><section className="admin-panel"><p className="eyebrow"><span className="eyebrow-line" />ADD CERTIFICATION</p><h2>New certification</h2><CertificationForm /></section></div>;
}

function CertificationForm({ item }: { item?: CertificationRecord }) {
  return <form action={saveCertification} className="admin-form admin-panel">
    {item ? <><input type="hidden" name="id" value={item.id} /><input type="hidden" name="credential_kind" value="certifications" /></> : null}
    <div className="form-row"><label>Name<input name="name" required defaultValue={item?.name} /></label><label>Issuer<input name="issuer" defaultValue={item?.issuer ?? ""} /></label><label>Issue date<input name="issue_date" type="date" defaultValue={item?.issue_date ?? ""} /></label></div>
    <div className="form-row"><label>Credential URL<input name="credential_url" type="url" defaultValue={item?.credential_url ?? ""} /></label><label>Display order<input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} /></label></div>
    <label>Description<textarea name="description" rows={3} defaultValue={item?.description ?? ""} /></label>
    {item ? <><label>Certificate PDF<input type="file" name="file" accept="application/pdf,.pdf" /><small>Optional PDF, up to 10 MB. Uploading replaces the previous file.</small></label><button className="button button-outline" type="submit" formAction={uploadCredential}>Upload or replace certificate</button>{item.file_path ? <Link className="text-link" href={`/credentials/${item.file_path.split("/").map(encodeURIComponent).join("/")}`} target="_blank">Open uploaded PDF</Link> : null}</> : null}
    <label className="check-label"><input type="checkbox" name="is_published" defaultChecked={item?.is_published ?? false} /> Publish on the public About page</label>
    <div className="admin-form-actions"><button className="button button-primary" type="submit">Save certification</button>{item ? <button className="button button-danger" type="submit" formAction={deleteCertification} onClick={(event) => { if (!window.confirm("Remove this certification?")) event.preventDefault(); }}>Delete</button> : null}</div>
  </form>;
}
