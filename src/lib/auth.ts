import { redirect } from "next/navigation";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase/server";

export async function getAdmin() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: admin } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  return admin ? { user, supabase } : null;
}

export async function requireAdmin() {
  if (!isSupabaseConfigured()) redirect("/admin/setup");
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
