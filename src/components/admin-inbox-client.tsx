"use client";

import { Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteMessage, updateMessageDetails } from "@/app/admin/mutations";
import { ConfirmSubmitButton } from "@/components/confirm-submit";

export type InboxMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  message: string;
  status: string;
  internal_notes: string | null;
  created_at: string;
};

const statuses = ["New", "Read", "Replied", "Archived", "Spam"];

export function AdminInboxList({ messages }: { messages: InboxMessage[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (!messages.length) return;

      if (event.key === "j") {
        event.preventDefault();
        setSelectedIndex((prev) => Math.min(messages.length - 1, prev + 1));
      } else if (event.key === "k") {
        event.preventDefault();
        setSelectedIndex((prev) => Math.max(0, prev - 1));
      } else if (event.key === "r") {
        const current = messages[selectedIndex];
        if (current) {
          window.location.href = `mailto:${encodeURIComponent(current.email)}?subject=${encodeURIComponent(`Re: ${current.subject}`)}`;
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [messages, selectedIndex]);

  if (!messages.length) {
    return (
      <section className="admin-panel">
        <p className="admin-empty">No enquiries match these filters.</p>
      </section>
    );
  }

  return (
    <div className="message-list">
      <p className="inbox-shortcut-hint">
        Keyboard shortcuts: <code>j</code>/<code>k</code> select enquiry · <code>r</code> reply by email
      </p>
      {messages.map((item, idx) => (
        <article
          className={`message-card ${item.status === "New" ? "message-new" : "message-read"} ${
            idx === selectedIndex ? "message-focused" : ""
          }`}
          key={item.id}
          onClick={() => setSelectedIndex(idx)}
        >
          <header>
            <div>
              <strong>{item.subject}</strong>
              <span>
                {item.name} · <a href={`mailto:${item.email}`}>{item.email}</a> · {item.category}
              </span>
            </div>
            <time>
              {new Date(item.created_at).toLocaleString("en", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Kolkata",
              })}
            </time>
          </header>
          <p className="message-body">{item.message}</p>
          <form className="message-manage-form" action={updateMessageDetails}>
            <input type="hidden" name="id" value={item.id} />
            <label>
              Status
              <select name="status" defaultValue={item.status}>
                {statuses.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label className="message-notes-label">
              Private internal notes
              <textarea
                name="internal_notes"
                defaultValue={item.internal_notes ?? ""}
                maxLength={5000}
                rows={2}
                placeholder="Follow-up notes visible only in the admin inbox"
              />
            </label>
            <div className="message-actions">
              <button className="mini-action" type="submit">
                Save status and notes
              </button>
              <a
                className="mini-action"
                href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.subject}`)}`}
              >
                <Mail size={12} strokeWidth={1.5} aria-hidden="true" /> Reply by email ↗
              </a>
            </div>
          </form>
          <form action={deleteMessage} className="message-delete-form">
            <input type="hidden" name="id" value={item.id} />
            <ConfirmSubmitButton
              className="mini-action danger-text"
              message="Delete this contact enquiry? This cannot be undone."
            >
              Delete enquiry
            </ConfirmSubmitButton>
          </form>
        </article>
      ))}
    </div>
  );
}

