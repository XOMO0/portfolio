import type { Metadata } from "next";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Admin setup | Monish Tembhurne" };

export default function AdminSetup() {
  const configured = isSupabaseConfigured();
  return <main className="admin-auth-page"><div className="admin-auth-glow" /><Link className="admin-brand" href="/">M<span>.</span> MONISH TEMBHURNE</Link><section className="admin-auth-card setup-card"><p className="eyebrow"><span className="eyebrow-line" />PRIVATE DASHBOARD</p><h1>{configured ? "Database setup needed." : "Connect your workspace."}</h1><p>{configured ? "Supabase keys are present. Apply the database migration and create your first administrator to enable the CMS." : "Add your Supabase project URL and anon key to .env.local, then apply the included database migration."}</p><ol><li>Create a Supabase project on the free plan.</li><li>Copy the values into .env.local using .env.example.</li><li>Run supabase/migrations/202612070001_portfolio.sql in the Supabase SQL Editor.</li><li>Create an Auth user, then add its UUID to admin_users as described in README.md.</li></ol><Link className="button button-primary" href="/">Back to portfolio <span>↗</span></Link></section></main>;
}
