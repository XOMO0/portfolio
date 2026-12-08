"use client";

import { useState } from "react";
import type { ArchitectureDiagram, ArchitectureEdge, ArchitectureNode, WalkthroughStep } from "@/lib/content";
import { ArchitectureDiagram as ArchitecturePreview } from "@/components/architecture-diagram";

const categories = ["frontend", "api", "backend", "database", "model", "external", "infrastructure"];
const newId = () => crypto.randomUUID();
const emptyNode = (index: number): ArchitectureNode => ({ id: newId(), title: `Component ${index + 1}`, category: "backend", description: "", technology: "", x: 80 + (index % 4) * 205, y: 70 + Math.floor(index / 4) * 120 });
const emptyStep = (index: number): WalkthroughStep => ({ id: newId(), title: `Step ${index + 1}`, description: "" });

export function ProjectFeatureEditors({
  architecture,
  walkthrough,
  media,
}: {
  architecture?: ArchitectureDiagram | null;
  walkthrough?: { steps: WalkthroughStep[]; is_enabled?: boolean; animation_preset?: "fade" | "slide" | "scale" } | null;
  media: { storage_path: string; caption: string | null; alt_text: string }[];
}) {
  const [nodes, setNodes] = useState<ArchitectureNode[]>(architecture?.nodes ?? []);
  const [edges, setEdges] = useState<ArchitectureEdge[]>(architecture?.edges ?? []);
  const [steps, setSteps] = useState<WalkthroughStep[]>(walkthrough?.steps ?? []);
  const [enabled, setEnabled] = useState(walkthrough?.is_enabled ?? Boolean(walkthrough?.steps.length));
  const [animationPreset, setAnimationPreset] = useState(walkthrough?.animation_preset ?? "fade");
  const updateNode = (id: string, key: keyof ArchitectureNode, value: string) => setNodes((items) => items.map((node) => node.id === id ? { ...node, [key]: key === "x" || key === "y" ? Number(value) : value } : node));
  const updateEdge = (id: string, key: keyof ArchitectureEdge, value: string) => setEdges((items) => items.map((edge) => edge.id === id ? { ...edge, [key]: value } : edge));
  const updateStep = (id: string, key: keyof WalkthroughStep, value: string) => setSteps((items) => items.map((step) => step.id === id ? { ...step, [key]: value || undefined } : step));
  const diagram = { nodes, edges } as ArchitectureDiagram;
  return <>
    <input type="hidden" name="architecture_nodes" value={JSON.stringify(nodes)} />
    <input type="hidden" name="architecture_edges" value={JSON.stringify(edges)} />
    <input type="hidden" name="walkthrough_steps" value={JSON.stringify(steps)} />
    <input type="hidden" name="walkthrough_enabled" value={enabled ? "on" : ""} />
    <input type="hidden" name="walkthrough_animation_preset" value={animationPreset} />
    <section className="admin-panel feature-editor-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />INTERACTIVE SYSTEM MAP</p><h2>Architecture diagram</h2><p>Components and connections are shown only when the project is published.</p></div><button type="button" className="button button-outline" onClick={() => setNodes((items) => [...items, emptyNode(items.length)])}>Add component</button></div>
      {nodes.length ? <div className="architecture-admin-list">{nodes.map((node, index) => <fieldset className="architecture-admin-node" key={node.id}><legend>Component {index + 1}</legend><button type="button" className="text-button danger-text" onClick={() => { setNodes((items) => items.filter((item) => item.id !== node.id)); setEdges((items) => items.filter((edge) => edge.source !== node.id && edge.target !== node.id)); }}>Remove</button><div className="form-row"><label>Name<input value={node.title} maxLength={80} onChange={(event) => updateNode(node.id, "title", event.target.value)} /></label><label>System layer<select value={node.category} onChange={(event) => updateNode(node.id, "category", event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select></label></div><div className="form-row"><label>Technology<input value={node.technology} maxLength={120} onChange={(event) => updateNode(node.id, "technology", event.target.value)} /></label><label>External link (optional)<input type="url" value={node.url ?? ""} onChange={(event) => updateNode(node.id, "url", event.target.value)} placeholder="https://..." /></label></div><label>Purpose and responsibilities<textarea value={node.description} maxLength={700} rows={2} onChange={(event) => updateNode(node.id, "description", event.target.value)} /></label><div className="form-row position-row"><label>Canvas X<input type="number" min="0" max="850" value={node.x} onChange={(event) => updateNode(node.id, "x", event.target.value)} /></label><label>Canvas Y<input type="number" min="0" max="470" value={node.y} onChange={(event) => updateNode(node.id, "y", event.target.value)} /></label></div></fieldset>)}</div> : <p className="admin-empty">No architecture components yet. Add verified parts of this project to build its diagram.</p>}
      <div className="admin-panel-heading connection-heading"><div><p className="eyebrow">DIRECTIONAL DATA FLOWS</p><h3>Connections</h3></div><button type="button" className="button button-outline" disabled={nodes.length < 2} onClick={() => setEdges((items) => [...items, { id: newId(), source: nodes[0].id, target: nodes[1].id, label: "", description: "" }])}>Add connection</button></div>
      {edges.map((edge, index) => <fieldset className="architecture-admin-edge" key={edge.id}><legend>Connection {index + 1}</legend><button type="button" className="text-button danger-text" onClick={() => setEdges((items) => items.filter((item) => item.id !== edge.id))}>Remove</button><div className="form-row"><label>From<select value={edge.source} onChange={(event) => updateEdge(edge.id, "source", event.target.value)}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.title}</option>)}</select></label><label>To<select value={edge.target} onChange={(event) => updateEdge(edge.id, "target", event.target.value)}>{nodes.filter((node) => node.id !== edge.source).map((node) => <option key={node.id} value={node.id}>{node.title}</option>)}</select></label></div><label>Flow label<input value={edge.label} maxLength={80} onChange={(event) => updateEdge(edge.id, "label", event.target.value)} /></label><label>Data-flow description<textarea value={edge.description} maxLength={500} rows={2} onChange={(event) => updateEdge(edge.id, "description", event.target.value)} /></label></fieldset>)}
      {nodes.length ? <details className="architecture-admin-preview"><summary>Preview diagram</summary><ArchitecturePreview diagram={diagram} title="Project preview" /></details> : null}
      <label>Static fallback image<select name="architecture_fallback_path" defaultValue={architecture?.fallback_image_url?.replace(/^\/media\//, "") ?? ""}><option value="">No fallback image</option>{media.map((item) => <option key={item.storage_path} value={item.storage_path}>{item.caption || item.alt_text || item.storage_path.split("/").pop()}</option>)}</select><small>Upload an architecture image in Project images, then select it here.</small></label>
    </section>
    <section className="admin-panel feature-editor-panel"><div className="admin-panel-heading"><div><p className="eyebrow"><span className="eyebrow-line" />GUIDED PROJECT STORY</p><h2>Walkthrough steps</h2><p>Document the real workflow. Leave this disabled for projects without verified steps.</p></div><button type="button" className="button button-outline" onClick={() => setSteps((items) => [...items, emptyStep(items.length)])}>Add step</button></div>
      <label className="check-label walkthrough-enable"><input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} /> Enable walkthrough when this project is published</label>
      <label>Animation style<select value={animationPreset} onChange={(event) => setAnimationPreset(event.target.value as "fade" | "slide" | "scale")}><option value="fade">Fade in</option><option value="slide">Slide up</option><option value="scale">Soft scale</option></select><small>Motion respects the visitor&apos;s reduced-motion preference.</small></label>
      {steps.map((step, index) => <fieldset className="walkthrough-admin-step" key={step.id}><legend>Step {index + 1}</legend><button type="button" className="text-button danger-text" onClick={() => setSteps((items) => items.filter((item) => item.id !== step.id))}>Remove</button><div className="form-row"><label>Title<input value={step.title} maxLength={100} onChange={(event) => updateStep(step.id, "title", event.target.value)} /></label><label>Screenshot (optional)<select value={step.media_url ?? ""} onChange={(event) => updateStep(step.id, "media_url", event.target.value)}><option value="">No screenshot</option>{media.map((item) => <option key={item.storage_path} value={item.storage_path}>{item.caption || item.alt_text || item.storage_path.split("/").pop()}</option>)}</select></label></div><label>Explanation<textarea value={step.description} maxLength={700} rows={3} onChange={(event) => updateStep(step.id, "description", event.target.value)} /></label><label>Demo video URL (optional)<input type="url" value={step.video_url ?? ""} placeholder="YouTube, Unlisted, or Vimeo URL" onChange={(event) => updateStep(step.id, "video_url", event.target.value)} /></label><div className="step-reorder"><button type="button" disabled={index === 0} onClick={() => setSteps((items) => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next; })}>Move up</button><button type="button" disabled={index === steps.length - 1} onClick={() => setSteps((items) => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; return next; })}>Move down</button></div></fieldset>)}
    </section>
  </>;
}
