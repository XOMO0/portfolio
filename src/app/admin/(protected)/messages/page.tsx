import type { Metadata } from "next";
import Link from "next/link";
import { AdminInboxList, type InboxMessage } from "@/components/admin-inbox-client";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Contact enquiries | Portfolio CMS" };
const statuses = ["New", "Read", "Replied", "Archived", "Spam"];
const categories = ["Job Opportunity", "Freelance", "Collaboration", "Project Discussion", "Other"];

export default async function AdminMessages({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; category?: string; from?: string; to?: string; page?: string; updated?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const filters = await searchParams;
  const search = (filters.q ?? "").trim().slice(0, 100).replace(/[^A-Za-z0-9@._+\-\s]/g, " ");
  const page = Math.max(1, Math.min(10000, Number(filters.page) || 1));
  const pageSize = 30;

  let query = supabase
    .from("contact_messages")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);

  if (statuses.includes(filters.status ?? "")) query = query.eq("status", filters.status!);
  if (categories.includes(filters.category ?? "")) query = query.eq("category", filters.category!);
  if (filters.from && /^\d{4}-\d{2}-\d{2}$/.test(filters.from)) query = query.gte("created_at", `${filters.from}T00:00:00.000Z`);
  if (filters.to && /^\d{4}-\d{2}-\d{2}$/.test(filters.to)) query = query.lte("created_at", `${filters.to}T23:59:59.999Z`);
  if (search) query = query.or(["name", "email", "subject", "message"].map((field) => `${field}.ilike.%${search}%`).join(","));

  const { data: messages, count: totalCount } = await query;
  const exportQuery = new URLSearchParams();
  for (const key of ["q", "status", "category", "from", "to"] as const) if (filters[key]) exportQuery.set(key, filters[key]!);

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-line" aria-hidden="true" />
            INBOUND MESSAGES
          </p>
          <h1>Contact enquiries</h1>
          <p>Private inbox with status, follow-up notes, filters and CSV export.</p>
        </div>
        <a className="button button-outline" href={`/admin/messages/export?${exportQuery.toString()}`}>
          Export CSV ↓
        </a>
      </header>
      {filters.updated ? <p className="form-feedback success">Enquiry updated.</p> : null}

      <div className="inbox-quick-tabs" aria-label="Quick status filters">
        <Link href="/admin/messages" className={!filters.status ? "is-active" : ""}>All</Link>
        <Link href="/admin/messages?status=New" className={filters.status === "New" ? "is-active" : ""}>New</Link>
        <Link href="/admin/messages?status=Replied" className={filters.status === "Replied" ? "is-active" : ""}>Replied</Link>
        <Link href="/admin/messages?status=Archived" className={filters.status === "Archived" ? "is-active" : ""}>Archived</Link>
      </div>

      <section className="admin-panel">
        <form className="inbox-filters" method="get">
          <label>
            Search
            <input name="q" defaultValue={filters.q} placeholder="Name, email, subject or message" maxLength={100} />
          </label>
          <label>
            Status
            <select name="status" defaultValue={filters.status ?? ""}>
              <option value="">All statuses</option>
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select name="category" defaultValue={filters.category ?? ""}>
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            From
            <input type="date" name="from" defaultValue={filters.from} />
          </label>
          <label>
            To
            <input type="date" name="to" defaultValue={filters.to} />
          </label>
          <button className="button button-primary" type="submit">
            Filter
          </button>
          <Link className="text-link" href="/admin/messages">
            Clear
          </Link>
        </form>
      </section>

      <section>
        <AdminInboxList messages={(messages ?? []) as InboxMessage[]} />
        {messages?.length ? (
          <nav className="inbox-pagination" aria-label="Enquiry pages">
            <span>
              {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount ?? 0)} of {totalCount ?? 0}
            </span>
            <Link
              href={
                page > 1
                  ? `/admin/messages?${new URLSearchParams({ ...Object.fromEntries(exportQuery), page: String(page - 1) }).toString()}`
                  : "#"
              }
              aria-disabled={page <= 1}
            >
              ← Previous
            </Link>
            <Link
              href={
                (totalCount ?? 0) > page * pageSize
                  ? `/admin/messages?${new URLSearchParams({ ...Object.fromEntries(exportQuery), page: String(page + 1) }).toString()}`
                  : "#"
              }
              aria-disabled={(totalCount ?? 0) <= page * pageSize}
            >
              Next →
            </Link>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
