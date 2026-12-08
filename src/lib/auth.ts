import { redirect } from "next/navigation";
import { createServerSupabase, isSupabaseConfigured } from "@/lib/supabase/server";

export type AuthUserLike = { id: string; email?: string | null };

export type AuthCheckClient = {
  auth: {
    getUser: () => Promise<{ data: { user: AuthUserLike | null } }>;
  };
  from: (table: "admin_users") => {
    select: (columns: string) => {
      eq: (col: string, val: string) => {
        maybeSingle: () => Promise<{ data: { user_id: string } | null }>;
      };
    };
  };
};

export async function verifyAdminFromClient<T extends AuthCheckClient>(client: T | null): Promise<{ user: AuthUserLike; supabase: T } | null> {
  if (!client) return null;
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data: admin } = await client.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
  return admin ? { user, supabase: client } : null;
}

export async function getAdmin() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabase();
  if (!supabase) return null;
  const verified = await verifyAdminFromClient(supabase as unknown as AuthCheckClient);
  if (!verified) return null;
  return { user: verified.user, supabase };
}

export async function requireAdmin() {
  if (!isSupabaseConfigured()) redirect("/admin/setup");
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  // Return full typed server supabase client
  const supabase = await createServerSupabase();
  if (!supabase) redirect("/admin/setup");
  return { user: admin.user, supabase };
}
