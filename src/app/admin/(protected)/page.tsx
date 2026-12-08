import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileImage, FolderKanban, Globe2, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard | Portfolio CMS" };

export default async function AdminDashboard() {
  const { supabase } = await requireAdmin();
  const [total, published, drafts, featured, media, recent] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("featured", true),
    supabase.from("project_media").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id,title,status,updated_at").order("updated_at", { ascending: false }).limit(5),
  ]);
  const stats = [
    { label: "Total projects", value: total.count ?? 0, icon: FolderKanban },
    { label: "Published", value: published.count ?? 0, icon: Globe2 },
    { label: "Drafts", value: drafts.count ?? 0, icon: FileImage },
    { label: "Featured", value: featured.count ?? 0, icon: Plus },
    { label: "Media assets", value: media.count ?? 0, icon: FileImage },
  ];
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />CONTENT OVERVIEW</p><h1>Dashboard</h1><p>Manage the work and details shown on your public portfolio.</p></div><Link className="button button-primary" href="/admin/projects/new"><Plus size={16} /> New project</Link></header><div className="admin-stat-grid">{stats.map(({ label, value, icon: Icon }) => <article className="admin-stat-card" key={label}><span><Icon size={17} /></span><p>{label}</p><strong>{value}</strong></article>)}</div><section className="admin-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />RECENT ACTIVITY</p><h2>Recently updated</h2></div><Link href="/admin/projects">All projects <ArrowUpRight size={14} /></Link></div>{recent.data?.length ? <div className="admin-recent-list">{recent.data.map((project) => <Link href={`/admin/projects/${project.id}`} key={project.id}><div><strong>{project.title}</strong><span>Updated {new Date(project.updated_at).toLocaleDateString("en", { dateStyle: "medium" })}</span></div><i className={`status-pill status-${project.status}`}>{project.status}</i><ArrowUpRight size={14} /></Link>)}</div> : <p className="admin-empty">No project activity is available yet. Create or update a project to see it here.</p>}</section></div>;
}
