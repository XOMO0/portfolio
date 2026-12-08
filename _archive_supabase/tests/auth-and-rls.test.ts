import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { verifyAdminFromClient, type AuthCheckClient } from "../src/lib/auth";

function makeMockClient(user: { id: string; email: string } | null, adminUserIds: string[]): AuthCheckClient {
  return {
    auth: {
      getUser: async () => ({ data: { user } }),
    },
    from: () => ({
      select: () => ({
        eq: (_col: string, val: string) => ({
          maybeSingle: async () => ({
            data: adminUserIds.includes(val) ? { user_id: val } : null,
          }),
        }),
      }),
    }),
  };
}

test("verifyAdminFromClient rejects unconfigured, anonymous, and non-admin sessions", async () => {
  assert.equal(await verifyAdminFromClient(null), null);

  const anonClient = makeMockClient(null, ["admin-1"]);
  assert.equal(await verifyAdminFromClient(anonClient), null);

  const nonAdminClient = makeMockClient({ id: "user-2", email: "visitor@example.com" }, ["admin-1"]);
  assert.equal(await verifyAdminFromClient(nonAdminClient), null);
});

test("verifyAdminFromClient accepts users present in admin_users", async () => {
  const adminClient = makeMockClient({ id: "admin-1", email: "admin@example.com" }, ["admin-1"]);
  const result = await verifyAdminFromClient(adminClient);
  assert.ok(result);
  assert.equal(result.user.id, "admin-1");
});

test("all admin mutations enforce requireAdmin() server-side", () => {
  const mutationsSource = readFileSync(resolve(process.cwd(), "src/app/admin/mutations.ts"), "utf8");
  const exportedActions = [...mutationsSource.matchAll(/export async function (\w+)\(/g)].map((m) => m[1]);
  assert.ok(exportedActions.length >= 25);

  for (const name of exportedActions) {
    const start = mutationsSource.indexOf(`export async function ${name}(`);
    const bodySnippet = mutationsSource.slice(start, start + 350);
    assert.ok(
      bodySnippet.includes("await requireAdmin()"),
      `Server action ${name} must call await requireAdmin() near entry`,
    );
  }
});

test("migrations enforce RLS on every table and protect private data from anon reads", () => {
  const m1 = readFileSync(resolve(process.cwd(), "supabase/migrations/202612070001_portfolio.sql"), "utf8");
  const m2 = readFileSync(resolve(process.cwd(), "supabase/migrations/202612070002_additional_portfolio_features.sql"), "utf8");
  const m3 = readFileSync(resolve(process.cwd(), "supabase/migrations/202612090003_security_hardening.sql"), "utf8");
  const allSql = `${m1}\n${m2}\n${m3}`.toLowerCase();

  const tables = [
    "admin_users",
    "profiles",
    "projects",
    "project_media",
    "project_technologies",
    "skills",
    "experience",
    "education",
    "certifications",
    "social_links",
    "site_settings",
    "contact_messages",
    "project_architectures",
    "project_walkthroughs",
    "resume_versions",
  ];

  for (const table of tables) {
    assert.ok(
      allSql.includes(`alter table public.${table} enable row level security`),
      `RLS must be enabled on public.${table}`,
    );
  }

  assert.ok(m3.includes("revoke select on public.resume_versions from anon"));
  assert.ok(m3.includes("revoke all on public.contact_messages from anon, public"));
  assert.ok(m3.includes("status = 'published' and deleted_at is null"));
  assert.ok(m3.includes("drop policy if exists \"public reads active resume file\" on storage.objects"));
});

