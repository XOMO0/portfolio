"use client";

import { ArrowDownToLine, Printer } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";

function ResumeActionsInner({ downloadUrl }: { downloadUrl?: string }) {
  const searchParams = useSearchParams();
  const autoPrint = searchParams.get("download") === "1" && !downloadUrl;

  useEffect(() => {
    if (!autoPrint) return;
    const timeout = window.setTimeout(() => window.print(), 300);
    return () => window.clearTimeout(timeout);
  }, [autoPrint]);

  return (
    <div className="resume-actions">
      {downloadUrl ? (
        <a className="ui-btn ui-btn-primary ui-btn-md" href={downloadUrl} download>
          <ArrowDownToLine size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Download PDF</span>
        </a>
      ) : (
        <button type="button" className="ui-btn ui-btn-primary ui-btn-md" onClick={() => window.print()}>
          <ArrowDownToLine size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Save as PDF</span>
        </button>
      )}
      <button type="button" className="ui-btn ui-btn-secondary ui-btn-md" onClick={() => window.print()}>
        <Printer size={15} strokeWidth={1.5} aria-hidden="true" />
        <span>Print</span>
      </button>
    </div>
  );
}

export function ResumeActions({ downloadUrl }: { downloadUrl?: string }) {
  return (
    <Suspense fallback={null}>
      <ResumeActionsInner downloadUrl={downloadUrl} />
    </Suspense>
  );
}
