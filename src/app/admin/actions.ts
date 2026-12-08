"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";

export async function signInAdmin(formData: FormData) {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(8) }).safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) redirect("/admin/login?error=credentials");
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/admin/setup");
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) redirect("/admin/login?error=credentials");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login?error=credentials");
  const { data: role } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!role) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=unauthorized");
  }
  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createServerSupabase();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

