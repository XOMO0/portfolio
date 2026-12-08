"use client";

import { useState, type PointerEvent, type WheelEvent } from "react";
import { Minus, Plus, RotateCcw, Scan } from "lucide-react";
import type { ArchitectureDiagram as DiagramData, ArchitectureEdge, ArchitectureNode } from "@/lib/content";

const colors: Record<string, string> = { frontend: "#a48bff", api: "#76baff", backend: "#63d7bc", database: "#f5bd6e", model: "#f18bd3", external: "#9ba4b5", infrastructure: "#8b9eff" };

export function ArchitectureDiagram({ diagram, title }: { diagram: DiagramData; title: string }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selection, setSelection] = useState<{ kind: "node"; item: ArchitectureNode } | { kind: "edge"; item: ArchitectureEdge } | null>(null);
  const [drag, setDrag] = useState<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const onWheel = (event: WheelEvent<SVGSVGElement>) => { event.preventDefault(); setScale((value) => Math.max(.55, Math.min(1.9, value * (event.deltaY < 0 ? 1.08 : .92)))); };
  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => { if (event.target !== event.currentTarget) return; event.currentTarget.setPointerCapture(event.pointerId); setDrag({ x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }); };
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => { if (drag) setOffset({ x: drag.ox + event.clientX - drag.x, y: drag.oy + event.clientY - drag.y }); };
  const nodes = diagram.nodes;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const reset = () => { setScale(1); setOffset({ x: 0, y: 0 }); };
  return <section className="architecture-section" aria-labelledby="architecture-title">
    <header className="architecture-heading"><div><p className="eyebrow"><span className="eyebrow-line" />SYSTEM MAP</p><h2 id="architecture-title">Architecture</h2><p>Explore the system components and how information moves between them.</p></div><div className="diagram-tools" aria-label="Diagram controls"><button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => setScale((n) => Math.max(.55, n - .15))}><Minus size={15} /></button><button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => setScale((n) => Math.min(1.9, n + .15))}><Plus size={15} /></button><button type="button" title="Fit diagram" aria-label="Fit diagram" onClick={reset}><Scan size={15} /></button><button type="button" title="Reset view" aria-label="Reset view" onClick={reset}><RotateCcw size={15} /></button></div></header>
    {nodes.length ? <div className="diagram-viewport"><svg viewBox="0 0 1000 560" role="img" aria-label={`${title} interactive architecture diagram. Select a component or connection for details.`} onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={() => setDrag(null)} onPointerCancel={() => setDrag(null)}>
      <defs><marker id="diagram-arrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#77718a" /></marker></defs>
      <g transform={`translate(${offset.x} ${offset.y}) translate(500 280) scale(${scale}) translate(-500 -280)`}>
        {diagram.edges.map((edge) => { const source = byId.get(edge.source), target = byId.get(edge.target); if (!source || !target) return null; const sx = source.x + 72, sy = source.y + 37, tx = target.x + 72, ty = target.y + 37; return <g key={edge.id} className="diagram-edge" role="button" tabIndex={0} aria-label={`${source.title} to ${target.title}: ${edge.label || edge.description}`} onClick={() => setSelection({ kind: "edge", item: edge })} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelection({ kind: "edge", item: edge }); }}><path d={`M${sx} ${sy} L${tx} ${ty}`} markerEnd="url(#diagram-arrow)" /><path className="diagram-edge-hit" d={`M${sx} ${sy} L${tx} ${ty}`} /><text x={(sx + tx) / 2} y={(sy + ty) / 2 - 8}>{edge.label}</text></g>; })}
        {nodes.map((node) => <g key={node.id} className="diagram-node" role="button" tabIndex={0} aria-label={`Inspect ${node.title}`} transform={`translate(${node.x} ${node.y})`} onClick={() => setSelection({ kind: "node", item: node })} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelection({ kind: "node", item: node }); }} style={{ "--node-accent": colors[node.category] ?? colors.backend } as React.CSSProperties}><rect width="144" height="74" rx="10" /><text className="diagram-node-category" x="12" y="22">{node.category}</text><text className="diagram-node-title" x="12" y="46">{node.title.length > 18 ? `${node.title.slice(0, 17)}…` : node.title}</text></g>)}
      </g>
    </svg><div className="diagram-legend" aria-label="Diagram layer legend">{Object.entries(colors).filter(([category]) => nodes.some((node) => node.category === category)).map(([category, color]) => <span key={category}><i style={{ backgroundColor: color }} />{category}</span>)}</div></div> : <p className="architecture-empty">{diagram.fallback_image_url ? "The interactive component map is not available; use the static image above." : "Architecture details have not been added yet."}</p>}
    {selection ? <aside className="diagram-details" aria-live="polite"><button type="button" className="diagram-details-close" onClick={() => setSelection(null)} aria-label="Close component details">×</button>{selection.kind === "node" ? <><p className="eyebrow">{selection.item.category}</p><h3>{selection.item.title}</h3><p>{selection.item.description || "No component description was added."}</p>{selection.item.technology ? <p><strong>Technology:</strong> {selection.item.technology}</p> : null}{selection.item.url ? <a href={selection.item.url} target="_blank" rel="noreferrer">Related link</a> : null}</> : <><p className="eyebrow">DATA FLOW</p><h3>{byId.get(selection.item.source)?.title} → {byId.get(selection.item.target)?.title}</h3><p><strong>{selection.item.label}</strong></p><p>{selection.item.description || "No data-flow description was added."}</p></>}</aside> : null}
  </section>;
}
