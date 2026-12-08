"use client";

import { useRef, useState } from "react";
import { MarkdownContent } from "@/components/markdown-content";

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

export function MarkdownEditor({
  name,
  label,
  defaultValue,
  rows = 7,
  hint,
  onValueChange,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  rows?: number;
  hint?: string;
  onValueChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue ?? "");
  const [mode, setMode] = useState<"edit" | "preview" | "split">("edit");
  const area = useRef<HTMLTextAreaElement>(null);

  function update(next: string) {
    setValue(next);
    onValueChange?.(next);
  }

  function insert(before: string, after: string) {
    const input = area.current;
    if (!input) return;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const next = `${value.slice(0, start)}${before}${selected}${after}${value.slice(end)}`;
    update(next);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  return (
    <div className="markdown-editor">
      <div className="markdown-editor-head">
        <label htmlFor={`markdown-${name}`}>{label}</label>
        <div className="markdown-mode-tabs" role="tablist" aria-label={`${label} editor mode`}>
          <button type="button" role="tab" aria-selected={mode === "edit"} className={`markdown-preview-toggle ${mode === "edit" ? "is-active" : ""}`} onClick={() => setMode("edit")}>Edit</button>
          <button type="button" role="tab" aria-selected={mode === "split"} className={`markdown-preview-toggle ${mode === "split" ? "is-active" : ""}`} onClick={() => setMode("split")}>Split</button>
          <button type="button" role="tab" aria-selected={mode === "preview"} className={`markdown-preview-toggle ${mode === "preview" ? "is-active" : ""}`} onClick={() => setMode("preview")}>Preview</button>
        </div>
      </div>

      {mode !== "preview" ? (
        <div className="markdown-toolbar">
          {tools.map((tool) => (
            <button type="button" key={tool.title} title={tool.title} onClick={() => insert(tool.before, tool.after)}>
              {tool.label}
            </button>
          ))}
        </div>
      ) : null}

      <div className={`markdown-editor-body ${mode === "split" ? "markdown-split" : ""}`}>
        <textarea
          id={`markdown-${name}`}
          ref={area}
          name={name}
          value={value}
          rows={rows}
          className={mode === "preview" ? "sr-only" : ""}
          aria-hidden={mode === "preview" ? true : undefined}
          onChange={(event) => update(event.target.value)}
        />
        {mode !== "edit" ? (
          <div className="markdown-preview">
            <MarkdownContent content={value || "Nothing to preview yet."} />
          </div>
        ) : null}
      </div>

      {hint ? <small>{hint}</small> : <small>Markdown is supported. Raw HTML and unsafe links are blocked in previews and on the public site.</small>}
    </div>
  );
}
