import type { ReactNode } from "react";
import { signOutAdmin } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin-nav";
import { requireAdmin } from "@/lib/auth";

export default async function ProtectedAdminLayout({ children }: { children: ReactNode }) {
  const { user } = await requireAdmin();
  return <div className="admin-shell"><aside className="admin-sidebar"><a className="admin-logo" href="/admin"><span>M<span>.</span></span><span>PORTFOLIO CMS<small>MONISH TEMBHURNE</small></span></a><AdminNav /><div className="admin-sidebar-bottom"><p>{user.email}</p><form action={signOutAdmin}><button type="submit">Sign out <span>↗</span></button></form><a href="/" target="_blank" rel="noreferrer">View public site ↗</a></div></aside><main className="admin-main">{children}</main></div>;
}
