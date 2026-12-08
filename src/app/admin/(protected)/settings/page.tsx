import type { Metadata } from "next";
import { saveSiteSettings } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Website settings | Portfolio CMS" };

export default async function AdminSettings({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: settings }, notice] = await Promise.all([supabase.from("site_settings").select("key,value").in("key", ["site_title", "site_description"]), searchParams]);
  const values = Object.fromEntries((settings ?? []).map((setting) => [setting.key, setting.value]));
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />SITE</p><h1>Website settings</h1><p>Control the basic title and search description shown by the site.</p></div></header>{notice.saved ? <p className="form-feedback success">Website settings saved.</p> : null}<form action={saveSiteSettings} className="admin-form admin-panel"><label>Website title<input name="site_title" required maxLength={120} defaultValue={values.site_title ?? "Monish Tembhurne - Data Scientist & AI Developer"} /></label><label>Search description<textarea name="site_description" rows={4} maxLength={300} defaultValue={values.site_description ?? "Data science, AI development, computer vision and practical software by Monish Tembhurne."} /></label><button className="button button-primary" type="submit">Save settings <span>â†—</span></button></form></div>;
}
