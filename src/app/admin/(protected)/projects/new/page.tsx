import type { Metadata } from "next";
import { ProjectForm } from "@/components/project-form";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "New project | Portfolio CMS" };

export default async function NewProjectPage() {
  await requireAdmin();
  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" />PROJECT EDITOR</p>
          <h1>New project</h1>
          <p>Create a draft and preview it before publishing.</p>
        </div>
      </header>
      <ProjectForm />
    </div>
  );
}
