import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { setProjectStatus } from "@/app/admin/mutations";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Projects | Portfolio CMS" };

export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ error?: string; deleted?: string; updated?: string }> }) {
  const { supabase } = await requireAdmin();
  const { data: projects } = await supabase.from("projects").select("id,title,slug,category,status,featured,updated_at").order("sort_order").order("updated_at", { ascending: false });
  const params = await searchParams;
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />CONTENT</p><h1>Projects</h1><p>Keep work private as a draft until its details are ready.</p></div><Link className="button button-primary" href="/admin/projects/new"><Plus size={16} /> New project</Link></header>
    {params.error ? <p className="admin-error">Could not save that project. Check the slug, required fields and video URL.</p> : null}{params.deleted ? <p className="form-feedback success">Project and gallery images deleted.</p> : null}{params.updated ? <p className="form-feedback success">Project status updated.</p> : null}
    <section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />ALL PROJECTS</p><h2>{projects?.length ?? 0} records</h2></div></div>{projects?.length ? <div className="admin-project-list">{projects.map((project) => <article key={project.id}><div className="admin-project-main"><Link href={`/admin/projects/${project.id}`}><strong>{project.title}</strong><ArrowUpRight size={14} /></Link><span>{project.category} Â· /projects/{project.slug}</span></div><span className={`status-pill status-${project.status}`}>{project.status}</span>{project.featured ? <span className="featured-label">Featured</span> : null}<span className="admin-updated">{new Date(project.updated_at).toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "Asia/Kolkata" })}</span><form action={setProjectStatus}><input type="hidden" name="id" value={project.id} /><input type="hidden" name="status" value={project.status === "published" ? "draft" : "published"} /><button type="submit" className="mini-action">{project.status === "published" ? "Unpublish" : "Publish"}</button></form></article>)}</div> : <p className="admin-empty">Projects appear here after the database migration is applied.</p>}</section>
  </div>;
}
