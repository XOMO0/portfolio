import { getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const statuses = ["New", "Read", "Replied", "Archived", "Spam"];
const categories = ["Job Opportunity", "Freelance", "Collaboration", "Project Discussion", "Other"];

function csv(value: unknown) {
  let text = String(value ?? "").replace(/[\r\n]+/g, " ");
  if (/^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const admin = await getAdmin();
  if (!admin) return new Response("Unauthorized", { status: 401 });
  const { supabase } = admin;

  const params = new URL(request.url).searchParams;
  const search = (params.get("q") ?? "").trim().slice(0, 100).replace(/[^A-Za-z0-9@._+\-\s]/g, " ");
  let query = supabase
    .from("contact_messages")
    .select("id,name,email,subject,category,message,status,internal_notes,created_at")
    .order("created_at", { ascending: false })
    .limit(5000);
  const status = params.get("status") ?? "";
  const category = params.get("category") ?? "";
  if (statuses.includes(status)) query = query.eq("status", status);
  if (categories.includes(category)) query = query.eq("category", category);
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(from)) query = query.gte("created_at", `${from}T00:00:00.000Z`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) query = query.lte("created_at", `${to}T23:59:59.999Z`);
  if (search) query = query.or(["name", "email", "subject", "message"].map((field) => `${field}.ilike.%${search}%`).join(","));

  const { data, error } = await query;
  if (error) return new Response("Could not export enquiries", { status: 500 });

  const columns = ["id", "name", "email", "subject", "category", "message", "status", "internal_notes", "created_at"] as const;
  const lines = [columns.join(","), ...(data ?? []).map((row) => columns.map((column) => csv(row[column])).join(","))];

  return new Response(`\uFEFF${lines.join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="portfolio-enquiries.csv"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
