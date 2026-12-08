import type { Metadata } from "next";
import { MarkdownEditor } from "@/components/markdown-editor";
import { saveProfile } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Profile and about | Portfolio CMS" };

export default async function AdminProfile({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { supabase } = await requireAdmin();
  const [{ data: profile }, notice] = await Promise.all([supabase.from("profiles").select("*").limit(1).maybeSingle(), searchParams]);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />PROFILE</p><h1>Profile &amp; About</h1><p>Manage the public identity, introduction, email and social profile destinations.</p></div></header>{notice.saved ? <p className="form-feedback success">Profile saved.</p> : null}{notice.error ? <p className="admin-error">Check the email and secure URLs, then try again.</p> : null}<form action={saveProfile} className="admin-form admin-panel"><div className="form-row"><label>Name<input name="name" required defaultValue={profile?.name ?? "Monish Tembhurne"} /></label><label>Professional headline<input name="headline" required defaultValue={profile?.headline ?? "Data Scientist | AI Developer | Computer Vision"} /></label></div><div className="form-row"><label>Location<input name="location" defaultValue={profile?.location ?? "Pune, India"} /></label><label>Professional email<input type="email" name="email" required defaultValue={profile?.email ?? ""} /></label></div><label>LinkedIn URL<input type="url" name="linkedin_url" defaultValue={profile?.linkedin_url ?? ""} /></label><label>GitHub URL<input type="url" name="github_url" defaultValue={profile?.github_url ?? ""} placeholder="Leave blank until you want to add it" /></label><MarkdownEditor name="summary" label="Homepage summary" defaultValue={profile?.summary} rows={4} /><MarkdownEditor name="about" label="About introduction" defaultValue={profile?.about} rows={7} /><div className="admin-form-actions"><button className="button button-primary" type="submit">Save profile <span>↗</span></button></div></form></div>;
}
