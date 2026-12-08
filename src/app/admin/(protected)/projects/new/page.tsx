import type { Metadata } from "next";
import { ProjectForm } from "@/components/project-form";

export const metadata: Metadata = { title: "New project | Portfolio CMS" };

export default function NewProjectPage() {
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />PROJECT EDITOR</p><h1>New project</h1><p>Create a draft and preview it before publishing.</p></div></header><ProjectForm /></div>;
}
