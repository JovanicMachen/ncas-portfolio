import type { ReactNode } from "react";
import Reveal from "./Reveal";

export function Frame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-frame px-4 sm:px-6 md:px-10 ${className}`}>{children}</div>;
}

/** Section header: a thin rule and one large title. (`n` and `label` are kept for call sites but not shown.) */
export function SectionHeader({
  title,
  note,
  dark = false,
}: {
  n?: string;
  label?: string;
  title: ReactNode;
  note?: ReactNode;
  dark?: boolean;
}) {
  return (
    <Reveal>
      <header className={`border-t pt-6 ${dark ? "band-rule" : "border-ink"}`}>
        <h2 className="font-display text-[2.4rem] font-medium leading-[0.98] tracking-tightest sm:text-6xl md:text-7xl print:text-4xl">
          {title}
        </h2>
        {note && <div className={`mt-4 font-mono text-[12.5px] ${dark ? "band-mute" : "text-mute"}`}>{note}</div>}
      </header>
    </Reveal>
  );
}

/** Small monospace annotation, used like a figure label or margin note. */
export function Annot({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute ${className}`}>{children}</span>;
}
