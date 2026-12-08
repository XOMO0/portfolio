"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { autosaveProject, deleteProject, saveProject, softDeleteProject } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";
import { MarkdownEditor } from "@/components/markdown-editor";
import { ProjectFeatureEditors } from "@/components/project-feature-editors";
import type { ArchitectureDiagram, WalkthroughStep } from "@/lib/content";

export type EditableProject = {
  id?: string;
  title?: string;
  slug?: string;
  category?: string;
  short_description?: string;
  overview?: string | null;
  problem_statement?: string | null;
  objectives?: string[];
  solution?: string | null;
  features?: string[];
  architecture?: string | null;
  implementation_details?: string | null;
  challenges?: string | null;
  results?: string | null;
  github_url?: string | null;
  live_demo_url?: string | null;
  video_url?: string | null;
  cover_path?: string | null;
  featured?: boolean;
  status?: "draft" | "published";
  sort_order?: number;
  technologies?: string[];
  architecture_diagram?: ArchitectureDiagram | null;
  walkthrough?: { steps: WalkthroughStep[]; is_enabled?: boolean; animation_preset?: "fade" | "slide" | "scale" } | null;
  project_media?: { storage_path: string; caption: string | null; alt_text: string }[];
};

export function ProjectForm({ project, error }: { project?: EditableProject; error?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [dirty, setDirty] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<string>("");
  const autosaveTimer = useRef<number | null>(null);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function scheduleAutosave() {
    setDirty(true);
    if (!project?.id) return;
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    setAutosaveStatus("Unsaved changes…");
    autosaveTimer.current = window.setTimeout(async () => {
      if (!formRef.current) return;
      setAutosaveStatus("Autosaving…");
      const result = await autosaveProject(new FormData(formRef.current));
      if (result.ok) {
        setDirty(false);
        setAutosaveStatus(`Autosaved at ${new Date(result.savedAt ?? Date.now()).toLocaleTimeString()}`);
      } else {
        setAutosaveStatus(result.message ?? "Autosave skipped");
      }
    }, 1800);
  }

  return (
    <div className="admin-editor-layout">
      <form
        ref={formRef}
        action={saveProject}
        onChange={scheduleAutosave}
        onSubmit={() => {
          setDirty(false);
          if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
        }}
        className="admin-form admin-project-form"
      >
        {project?.id ? <input type="hidden" name="id" value={project.id} /> : null}
        {autosaveStatus ? (
          <p className="autosave-indicator" aria-live="polite">
            {autosaveStatus}
          </p>
        ) : null}

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                BASICS
              </p>
              <h2>Project identity</h2>
            </div>
          </div>
          {error ? (
            <p className="admin-error">
              There was a problem saving. Check the project slug, video URL and required fields, then try again.
            </p>
          ) : null}
          <div className="form-row">
            <label>
              Project title
              <input name="title" required minLength={2} maxLength={120} defaultValue={project?.title} placeholder="Project name" />
            </label>
            <label>
              URL slug
              <input
                name="slug"
                required
                pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                defaultValue={project?.slug}
                placeholder="project-name"
              />
              <small>Lowercase letters, numbers and hyphens.</small>
            </label>
          </div>
          <div className="form-row">
            <label>
              Category
              <input name="category" required defaultValue={project?.category} placeholder="Computer Vision" />
            </label>
            <label>
              Display order
              <input name="sort_order" type="number" min="0" max="9999" defaultValue={project?.sort_order ?? 0} />
            </label>
          </div>
          <label>
            Short description
            <input
              name="short_description"
              required
              minLength={10}
              maxLength={300}
              defaultValue={project?.short_description}
              placeholder="A concise one-line outcome for cards and search."
            />
          </label>
          <label>
            Technologies <small>Separate each technology with a comma or new line.</small>
            <textarea name="technologies" rows={3} defaultValue={project?.technologies?.join(", ")} placeholder="Python, OpenCV, FastAPI" />
          </label>
          <label>
            Cover image path
            <input
              name="cover_path"
              defaultValue={project?.cover_path ?? ""}
              placeholder="Upload a gallery image below and mark it as cover"
            />
            <small>Set the cover directly from an uploaded image in the media manager below.</small>
          </label>
          <div className="form-row checkbox-row">
            <label className="check-label">
              <input type="checkbox" name="featured" defaultChecked={project?.featured} /> Featured project
            </label>
            <label>
              Publication status
              <select name="status" defaultValue={project?.status ?? "draft"}>
                <option value="draft">Draft - private</option>
                <option value="published">Published - public</option>
              </select>
            </label>
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                PROJECT STORY
              </p>
              <h2>Case study &amp; implementation</h2>
            </div>
          </div>
          <MarkdownEditor name="overview" label="Overview" defaultValue={project?.overview} rows={7} onValueChange={scheduleAutosave} />
          <MarkdownEditor name="problem_statement" label="Problem" defaultValue={project?.problem_statement} rows={5} onValueChange={scheduleAutosave} />
          <label>
            Objectives <small>One item per line.</small>
            <textarea name="objectives" rows={4} defaultValue={project?.objectives?.join("\n")} />
          </label>
          <MarkdownEditor name="solution" label="Approach" defaultValue={project?.solution} rows={6} onValueChange={scheduleAutosave} />
          <label>
            Key features <small>One item per line.</small>
            <textarea name="features" rows={5} defaultValue={project?.features?.join("\n")} />
          </label>
          <MarkdownEditor name="architecture" label="Architecture" defaultValue={project?.architecture} rows={5} onValueChange={scheduleAutosave} />
          <MarkdownEditor name="implementation_details" label="Implementation details" defaultValue={project?.implementation_details} rows={5} onValueChange={scheduleAutosave} />
          <MarkdownEditor name="challenges" label="Challenges and learnings" defaultValue={project?.challenges} rows={5} onValueChange={scheduleAutosave} />
          <MarkdownEditor
            name="results"
            label="Result"
            defaultValue={project?.results}
            rows={5}
            onValueChange={scheduleAutosave}
            hint="Add only verified outcomes. Use Markdown for headings, bold, lists, links, code blocks and images."
          />
        </section>

        <ProjectFeatureEditors architecture={project?.architecture_diagram} walkthrough={project?.walkthrough} media={project?.project_media ?? []} />

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                LINKS &amp; MEDIA
              </p>
              <h2>Demos and source code</h2>
            </div>
          </div>
          <div className="form-row">
            <label>
              GitHub repository URL
              <input name="github_url" type="url" defaultValue={project?.github_url ?? ""} placeholder="https://github.com/..." />
            </label>
            <label>
              Live demo URL
              <input name="live_demo_url" type="url" defaultValue={project?.live_demo_url ?? ""} placeholder="https://..." />
            </label>
          </div>
          <label>
            Video URL
            <input name="video_url" type="url" defaultValue={project?.video_url ?? ""} placeholder="YouTube, YouTube unlisted, or Vimeo URL" />
            <small>Paste a video page URL. Embed HTML is not accepted.</small>
          </label>
        </section>

        <div className="admin-form-actions">
          <Link className="button button-outline" href="/admin/projects">
            Cancel
          </Link>
          <button className="button button-primary" type="submit">
            Save project <span>↗</span>
          </button>
        </div>
      </form>

      {project?.id ? (
        <aside className="admin-side-actions">
          <div className="admin-panel">
            <p className="eyebrow">
              <span className="eyebrow-line" aria-hidden="true" />
              PREVIEW
            </p>
            <p>Check the public case study layout before publishing. Draft previews are visible only to administrators.</p>
            <Link className="button button-outline" href={`/admin/preview/${project.id}`}>
              Open preview <span>↗</span>
            </Link>
          </div>

          <form action={softDeleteProject} className="admin-panel">
            <input type="hidden" name="id" value={project.id} />
            <p className="eyebrow">ARCHIVE / TRASH</p>
            <p>Hide this project from the public portfolio without deleting its media.</p>
            <ConfirmSubmitButton className="button button-outline" message="Move this project to trash?">
              Move to trash
            </ConfirmSubmitButton>
          </form>

          <form action={deleteProject} className="admin-panel danger-panel">
            <input type="hidden" name="id" value={project.id} />
            <p className="eyebrow">DANGER ZONE</p>
            <p>Permanently delete this project and its uploaded gallery files.</p>
            <ConfirmSubmitButton className="button button-danger" message="Permanently delete this project and its media? This cannot be undone.">
              Delete permanently
            </ConfirmSubmitButton>
          </form>
        </aside>
      ) : null}
    </div>
  );
}
