import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Plus, RotateCcw, Trash2 } from "lucide-react";
import { deleteProject, restoreProject, setProjectStatus, softDeleteProject } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Projects | Portfolio CMS" };

export default async function AdminProjects({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; deleted?: string; updated?: string; trashed?: string; restored?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const [{ data: allProjects }, params] = await Promise.all([
    supabase
      .from("projects")
      .select("id,title,slug,category,status,featured,updated_at,deleted_at")
      .order("sort_order")
      .order("updated_at", { ascending: false }),
    searchParams,
  ]);

  const activeProjects = (allProjects ?? []).filter((p) => !p.deleted_at);
  const trashedProjects = (allProjects ?? []).filter((p) => Boolean(p.deleted_at));

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            CONTENT
          </p>
          <h1>Projects</h1>
          <p>Keep work private as a draft until its details are ready.</p>
        </div>
        <Link className="button button-primary" href="/admin/projects/new">
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" /> New project
        </Link>
      </header>

      {params.error ? (
        <p className="admin-error">Could not save that project. Check the slug, required fields and video URL.</p>
      ) : null}
      {params.deleted ? <p className="form-feedback success">Project and gallery images permanently deleted.</p> : null}
      {params.updated ? <p className="form-feedback success">Project status updated.</p> : null}
      {params.restored ? <p className="form-feedback success">Project restored.</p> : null}
      {params.trashed ? (
        <div className="admin-undo-banner">
          <span>Project moved to trash and hidden from the public site.</span>
          <form action={restoreProject}>
            <input type="hidden" name="id" value={params.trashed} />
            <button type="submit" className="mini-action">
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" /> Undo
            </button>
          </form>
        </div>
      ) : null}

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              ALL PROJECTS
            </p>
            <h2>{activeProjects.length} active records</h2>
          </div>
        </div>
        {activeProjects.length ? (
          <div className="admin-project-list">
            {activeProjects.map((project) => (
              <article key={project.id} className="admin-project-row-card">
                <div className="admin-project-main">
                  <Link href={`/admin/projects/${project.id}`}>
                    <strong>{project.title}</strong>
                    <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
                  </Link>
                  <span>
                    {project.category} · /projects/{project.slug}
                  </span>
                </div>
                <span className={`status-pill status-${project.status}`}>{project.status}</span>
                {project.featured ? <span className="featured-label">Featured</span> : <span className="featured-label" />}
                <span className="admin-updated">
                  {new Date(project.updated_at).toLocaleDateString("en", {
                    month: "short",
                    day: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </span>
                <div className="admin-project-row-actions">
                  <form action={setProjectStatus}>
                    <input type="hidden" name="id" value={project.id} />
                    <input type="hidden" name="status" value={project.status === "published" ? "draft" : "published"} />
                    <button type="submit" className="mini-action">
                      {project.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <form action={softDeleteProject}>
                    <input type="hidden" name="id" value={project.id} />
                    <ConfirmSubmitButton
                      className="mini-action danger-text"
                      message={`Move "${project.title}" to trash? You can undo or restore it later.`}
                    >
                      <Trash2 size={12} strokeWidth={1.5} aria-hidden="true" /> Trash
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="admin-empty">Projects appear here after the database migration is applied.</p>
        )}
      </section>

      {trashedProjects.length ? (
        <section className="admin-panel danger-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">TRASH</p>
              <h2>{trashedProjects.length} soft-deleted</h2>
            </div>
          </div>
          <div className="admin-project-list">
            {trashedProjects.map((project) => (
              <article key={project.id} className="admin-project-row-card">
                <div className="admin-project-main">
                  <strong>{project.title}</strong>
                  <span>{project.category}</span>
                </div>
                <div className="admin-project-row-actions">
                  <form action={restoreProject}>
                    <input type="hidden" name="id" value={project.id} />
                    <button type="submit" className="mini-action">
                      <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" /> Restore
                    </button>
                  </form>
                  <form action={deleteProject}>
                    <input type="hidden" name="id" value={project.id} />
                    <ConfirmSubmitButton
                      className="mini-action danger-text"
                      message="Permanently delete this project and its uploaded media? This cannot be undone."
                    >
                      Delete forever
                    </ConfirmSubmitButton>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
