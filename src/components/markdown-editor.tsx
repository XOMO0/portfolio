"use client";

import { useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const tools = [
  { label: "H2", before: "## ", after: "", title: "Heading" },
  { label: "B", before: "**", after: "**", title: "Bold" },
  { label: "I", before: "*", after: "*", title: "Italic" },
  { label: "Link", before: "[", after: "](https://)", title: "Link" },
  { label: "List", before: "- ", after: "", title: "Bulleted list" },
  { label: "1.", before: "1. ", after: "", title: "Numbered list" },
  { label: "Code", before: "```\n", after: "\n```", title: "Code block" },
  { label: "Image", before: "![Description](", after: ")", title: "Image URL" },
];

export function MarkdownEditor({ name, label, defaultValue, rows = 7, hint }: { name: string; label: string; defaultValue?: string | null; rows?: number; hint?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [preview, setPreview] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  function insert(before: string, after: string) {
    const input = area.current;
    if (!input) return;
    const start = input.selectionStart, end = input.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    setValue(next);
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + before.length, start + before.length + selected.length); });
  }

  return <div className="markdown-editor"><div className="markdown-editor-head"><label htmlFor={`markdown-${name}`}>{label}</label><button type="button" className="markdown-preview-toggle" onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</button></div>{preview ? <div className="markdown-preview"><ReactMarkdown remarkPlugins={[remarkGfm]}>{value || "Nothing to preview yet."}</ReactMarkdown></div> : <><div className="markdown-toolbar">{tools.map((tool) => <button type="button" key={tool.title} title={tool.title} onClick={() => insert(tool.before, tool.after)}>{tool.label}</button>)}</div><textarea id={`markdown-${name}`} ref={area} name={name} value={value} rows={rows} onChange={(event) => setValue(event.target.value)} />{hint ? <small>{hint}</small> : <small>Markdown is supported. Raw HTML is disabled in previews and on the public site.</small>}</>}</div>;
}
