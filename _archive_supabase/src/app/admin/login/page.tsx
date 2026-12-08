import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdmin } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { signInAdmin } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Admin login | Monish Tembhurne" };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!isSupabaseConfigured()) redirect("/admin/setup");
  if (await getAdmin()) redirect("/admin");
  const { error } = await searchParams;
  return <main className="admin-auth-page"><div className="admin-auth-glow" /><Link className="admin-brand" href="/">M<span>.</span> MONISH TEMBHURNE</Link><section className="admin-auth-card"><p className="eyebrow"><span className="eyebrow-line" />PRIVATE DASHBOARD</p><h1>Welcome back.</h1><p>Sign in with your administrator account to manage the portfolio.</p>{error === "unauthorized" ? <p className="admin-error">This account is not authorized as an administrator.</p> : error ? <p className="admin-error">Those sign-in details could not be verified.</p> : null}<form action={signInAdmin} className="admin-form"><label>Email<input type="email" name="email" autoComplete="username" required /></label><label>Password<input type="password" name="password" autoComplete="current-password" required minLength={8} /></label><button className="button button-primary" type="submit">Sign in <span>↗</span></button></form><Link className="admin-back-link" href="/">← Back to portfolio</Link></section></main>;
}
