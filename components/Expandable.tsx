"use client";

import { useId, useState, type ReactNode } from "react";
import { Plus, Minus } from "lucide-react";

/**
 * Disclosure for technical details. Content is always in the DOM; the print stylesheet
 * forces `.collapse-body` open so every detail appears in the PDF.
 */
export default function Expandable({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-t border-rule">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="no-print group flex w-full items-center justify-between py-3 text-left font-mono text-[12.5px] uppercase tracking-[0.14em] text-ink hover:text-cobalt focus-visible:text-cobalt"
      >
        <span>{label}</span>
        {open ? <Minus size={14} strokeWidth={1.5} aria-hidden /> : <Plus size={14} strokeWidth={1.5} aria-hidden />}
      </button>
      <p className="print-only hidden pt-3 font-mono text-[11.5px] uppercase tracking-[0.14em]">{label}</p>
      <div id={id} className="collapse-body" data-open={open} role="region" aria-label={label}>
        <div className="collapse-inner" aria-hidden={!open}>
          <div className="pb-5 pt-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
