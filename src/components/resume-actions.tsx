"use client";

import { useEffect } from "react";
import { ArrowDownToLine, Printer } from "lucide-react";

export function ResumeActions({ downloadUrl, autoPrint }: { downloadUrl?: string; autoPrint: boolean }) {
  useEffect(() => { if (autoPrint) { const timeout = window.setTimeout(() => window.print(), 300); return () => window.clearTimeout(timeout); } }, [autoPrint]);
  return <div className="resume-actions">{downloadUrl ? <a className="button button-primary" href={downloadUrl}><ArrowDownToLine size={15} />Download PDF</a> : <button type="button" className="button button-primary" onClick={() => window.print()}><ArrowDownToLine size={15} />Save as PDF</button>}<button type="button" className="button button-outline" onClick={() => window.print()}><Printer size={15} />Print</button></div>;
}
