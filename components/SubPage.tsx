import Link from "next/link";
import type { ReactNode } from "react";
import { pages } from "@/lib/content";

/** Wrapper for single-topic pages: breadcrumb above, previous / next links below. */
export default function SubPage({ href, children, crumb }: { href: string; children: ReactNode; crumb?: { href: string; label: string } }) {
  const i = pages.findIndex((p) => p.href === href);
  const page = pages[i];
  const prev = pages[i - 1];
  const next = pages[i + 1];
  return (
    <>
      <div className="no-print mx-auto max-w-frame px-4 pt-8 font-mono text-[13px] text-mute sm:px-6 md:px-10">
        <Link href="/" className="blink">[Home]</Link>
        <span className="mx-2">/</span>
        {crumb ? (
          <>
            <Link href={page.href} className="blink">[{page.label}]</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{crumb.label}</span>
          </>
        ) : (
          <span className="text-ink">{page.label}</span>
        )}
      </div>
      {children}
      {crumb ? (
        <div className="no-print mx-auto max-w-frame border-t border-rule px-4 py-8 font-mono text-[13px] sm:px-6 md:px-10">
          <Link href={page.href} className="blink">[← All {page.label.toLowerCase()}]</Link>
        </div>
      ) : (
      <div className="no-print mx-auto flex max-w-frame items-center justify-between gap-6 border-t border-rule px-4 py-8 font-mono text-[13px] sm:px-6 md:px-10">
        {prev ? (
          <Link href={prev.href} className="blink">[← {prev.label}]</Link>
        ) : (
          <Link href="/" className="blink">[← Home]</Link>
        )}
        {next ? (
          <Link href={next.href} className="blink">[{next.label} →]</Link>
        ) : (
          <Link href="/portfolio" className="blink">[Full portfolio →]</Link>
        )}
      </div>
      )}
    </>
  );
}
