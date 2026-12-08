"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import type { ArchitectureDiagram as DiagramData } from "@/lib/content";

const ArchitectureDiagram = dynamic(
  () => import("@/components/architecture-diagram").then((mod) => mod.ArchitectureDiagram),
  { ssr: false, loading: () => <div className="architecture-empty" aria-live="polite">Loading architecture diagram…</div> },
);

export function ArchitectureLazy({ diagram, title }: { diagram: DiagramData; title: string }) {
  const byId = new Map(diagram.nodes.map((node) => [node.id, node]));
  return (
    <>
      {diagram.fallback_image ? (
        <figure className="architecture-static">
          <Image
            src={diagram.fallback_image.src}
            alt={diagram.fallback_image.alt || `${title} architecture diagram`}
            width={diagram.fallback_image.width}
            height={diagram.fallback_image.height}
            sizes="(max-width: 1140px) 100vw, 1000px"
          />
          <figcaption>Static architecture diagram for {title}.</figcaption>
        </figure>
      ) : null}
      <details className="architecture-text-fallback">
        <summary>Read the text version of this architecture</summary>
        <h3>System components</h3>
        <ul>
          {diagram.nodes.map((node) => (
            <li key={node.id}>
              <strong>{node.title}</strong> ({node.category})
              {node.technology ? ` — ${node.technology}` : ""}: {node.description || "No description added."}
            </li>
          ))}
        </ul>
        {diagram.edges.length ? (
          <>
            <h3>Data flows</h3>
            <ul>
              {diagram.edges.map((edge) => (
                <li key={edge.id}>
                  {byId.get(edge.source)?.title} → {byId.get(edge.target)?.title}: {edge.description || edge.label}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </details>
      <ArchitectureDiagram diagram={diagram} title={title} />
    </>
  );
}
