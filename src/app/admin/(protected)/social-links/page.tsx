import type { Metadata } from "next";
import { deleteSocialLink, saveSocialLink } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

type SocialLinkRecord = { id: string; label: string; url: string; sort_order: number; is_visible: boolean };

export const metadata: Metadata = { title: "Social links | Portfolio CMS" };

export default async function AdminSocialLinks({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: links }, notice] = await Promise.all([supabase.from("social_links").select("*").order("sort_order"), searchParams]);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />PROFILE</p><h1>Social links</h1><p>Only visible links appear on the portfolio. Use secure https destinations.</p></div></header>{notice.saved ? <p className="form-feedback success">Social link saved.</p> : null}{notice.deleted ? <p className="form-feedback success">Social link removed.</p> : null}<div className="admin-record-list">{links?.map((item) => <SocialLinkForm item={item as SocialLinkRecord} key={item.id} />)}</div><section className="admin-panel"><p className="eyebrow"><span className="eyebrow-line" />ADD A LINK</p><h2>New social link</h2><SocialLinkForm /></section></div>;
}

function SocialLinkForm({ item }: { item?: SocialLinkRecord }) {
  return <form action={saveSocialLink} className="admin-form admin-panel">{item ? <input type="hidden" name="id" value={item.id} /> : null}<div className="form-row"><label>Label<input name="label" required defaultValue={item?.label} placeholder="GitHub" /></label><label>URL<input name="url" type="url" required defaultValue={item?.url} placeholder="https://..." /></label><label>Order<input name="sort_order" type="number" defaultValue={item?.sort_order ?? 0} /></label></div><label className="check-label"><input type="checkbox" name="is_visible" defaultChecked={item?.is_visible ?? true} /> Show on public pages</label><div className="admin-form-actions"><button className="button button-primary" type="submit">Save link <span>â†—</span></button>{item ? <button className="button button-danger" type="submit" formAction={deleteSocialLink} onClick={(event) => { if (!window.confirm("Remove this social link?")) event.preventDefault(); }}>Delete</button> : null}</div></form>;
}
