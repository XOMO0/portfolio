import type { Metadata } from "next";
import Link from "next/link";
import { deleteMessage, updateMessageDetails } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Contact enquiries | Portfolio CMS" };
const statuses = ["New", "Read", "Replied", "Archived", "Spam"];
const categories = ["Job Opportunity", "Freelance", "Collaboration", "Project Discussion", "Other"];

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; category?: string; from?: string; to?: string; page?: string; updated?: string }> }) {
  const { supabase } = await requireAdmin();
  const filters = await searchParams;
  const search = (filters.q ?? "").trim().slice(0, 100).replace(/[^A-Za-z0-9@._+\-\s]/g, " ");
  const page = Math.max(1, Math.min(10000, Number(filters.page) || 1));
  const pageSize = 30;
  let query = supabase.from("contact_messages").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (statuses.includes(filters.status ?? "")) query = query.eq("status", filters.status!);
  if (categories.includes(filters.category ?? "")) query = query.eq("category", filters.category!);
  if (filters.from && /^\d{4}-\d{2}-\d{2}$/.test(filters.from)) query = query.gte("created_at", `${filters.from}T00:00:00.000Z`);
  if (filters.to && /^\d{4}-\d{2}-\d{2}$/.test(filters.to)) query = query.lte("created_at", `${filters.to}T23:59:59.999Z`);
  if (search) query = query.or(["name", "email", "subject", "message"].map((field) => `${field}.ilike.%${search}%`).join(","));
  const { data: messages, count: totalCount } = await query;
  const exportQuery = new URLSearchParams();
  for (const key of ["q", "status", "category", "from", "to"] as const) if (filters[key]) exportQuery.set(key, filters[key]!);
  return <div className="admin-page"><header className="admin-page-head"><div><p className="eyebrow"><span className="eyebrow-line" />INBOUND MESSAGES</p><h1>Contact enquiries</h1><p>Private inbox with status, follow-up notes, filters and CSV export.</p></div><a className="button button-outline" href={`/admin/messages/export?${exportQuery.toString()}`}>Export CSV ↓</a></header>{filters.updated ? <p className="form-feedback success">Enquiry updated.</p> : null}
    <section className="admin-panel"><form className="inbox-filters" method="get"><label>Search<input name="q" defaultValue={filters.q} placeholder="Name, email, subject or message" maxLength={100} /></label><label>Status<select name="status" defaultValue={filters.status ?? ""}><option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select></label><label>Category<select name="category" defaultValue={filters.category ?? ""}><option value="">All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>From<input type="date" name="from" defaultValue={filters.from} /></label><label>To<input type="date" name="to" defaultValue={filters.to} /></label><button className="button button-primary" type="submit">Filter</button><Link className="text-link" href="/admin/messages">Clear</Link></form></section>
    <section className="message-list">{messages?.length ? messages.map((item) => <article className={`message-card ${item.status === "New" ? "message-new" : "message-read"}`} key={item.id}><header><div><strong>{item.subject}</strong><span>{item.name} · <a href={`mailto:${item.email}`}>{item.email}</a> · {item.category}</span></div><time>{new Date(item.created_at).toLocaleString("en", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}</time></header><p className="message-body">{item.message}</p><form className="message-manage-form" action={updateMessageDetails}><input type="hidden" name="id" value={item.id} /><label>Status<select name="status" defaultValue={item.status}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label><label className="message-notes-label">Private internal notes<textarea name="internal_notes" defaultValue={item.internal_notes ?? ""} maxLength={5000} rows={2} placeholder="Follow-up notes visible only in the admin inbox" /></label><div className="message-actions"><button className="mini-action" type="submit">Save status and notes</button><a className="mini-action" href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}>Reply by email ↗</a></div></form><form action={deleteMessage} className="message-delete-form"><input type="hidden" name="id" value={item.id} /><ConfirmSubmitButton className="mini-action danger-text" message="Delete this contact enquiry? This cannot be undone.">Delete enquiry</ConfirmSubmitButton></form></article>) : <section className="admin-panel"><p className="admin-empty">No enquiries match these filters.</p></section>}
      {messages?.length ? <nav className="inbox-pagination" aria-label="Enquiry pages"><span>{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount ?? 0)} of {totalCount ?? 0}</span><Link href={page > 1 ? `/admin/messages?${new URLSearchParams({ ...Object.fromEntries(exportQuery), page: String(page - 1) }).toString()}` : "#"} aria-disabled={page <= 1}>← Previous</Link><Link href={(totalCount ?? 0) > page * pageSize ? `/admin/messages?${new URLSearchParams({ ...Object.fromEntries(exportQuery), page: String(page + 1) }).toString()}` : "#"} aria-disabled={(totalCount ?? 0) <= page * pageSize}>Next →</Link></nav> : null}
    </section>
  </div>;
}
