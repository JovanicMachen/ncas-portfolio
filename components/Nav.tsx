"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, Menu, X } from "lucide-react";
import { pages } from "@/lib/content";
import ThemeToggle from "./ThemeToggle";
import PrintButton from "./PrintButton";

export default function Nav() {
  const path = usePathname();
  const showDownload = path !== "/" && path !== "/portfolio";
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);
  const isActive = (href: string) => path === href || path.startsWith(href + "/");

  useEffect(() => {
    setMore(false);
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!more) return;
    const onDown = (e: PointerEvent) => !moreRef.current?.contains(e.target as Node) && setMore(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMore(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [more]);

  const primary = pages.filter((p) => p.primary);
  const secondary = pages.filter((p) => !p.primary);

  return (
    <nav aria-label="Primary" className="no-print sticky top-0 z-50 border-b border-rule bg-paper">
      <div className="relative mx-auto flex h-16 max-w-frame items-center justify-between gap-6 px-4 sm:px-6 lg:justify-end">
        <span className="lg:hidden" aria-hidden />

        <ul className="hidden items-center gap-6 text-[13px] lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2">
          <li>
            <Link href="/" className="blink" aria-current={path === "/" ? "page" : undefined}>[Home]</Link>
          </li>
          {primary.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="blink" aria-current={isActive(p.href) ? "page" : undefined}>
                [{p.label}]
              </Link>
            </li>
          ))}
          <li ref={moreRef} className="relative">
            <button type="button" className="blink inline-flex items-center gap-1" aria-expanded={more} aria-haspopup="true" onClick={() => setMore((m) => !m)}>
              [More] <ChevronsUpDown size={12} strokeWidth={1.5} aria-hidden />
            </button>
            {more && (
              <ul className="absolute right-0 top-9 w-60 border border-rule bg-paper py-2">
                {secondary.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="flex items-baseline gap-3 px-4 py-1.5 font-mono text-[13px] hover:text-cobalt" aria-current={isActive(p.href) ? "page" : undefined}>
                      
                      {p.label}
                    </Link>
                  </li>
                ))}
                {showDownload && (
                  <li className="mt-2 border-t border-rule px-4 pt-3">
                    <PrintButton variant="bracket" label="Download PDF" className="text-[13px]" />
                  </li>
                )}
              </ul>
            )}
          </li>
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center lg:hidden"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={16} strokeWidth={1.5} aria-hidden /> : <Menu size={16} strokeWidth={1.5} aria-hidden />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-rule bg-paper lg:hidden">
          <ul className="mx-auto grid max-w-frame grid-cols-2 gap-x-6 px-4 py-4 sm:px-6">
            <li>
              <Link href="/" className="block py-2 font-mono text-[13px]">Home</Link>
            </li>
            {pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="block py-2 font-mono text-[13px]" aria-current={isActive(p.href) ? "page" : undefined}>
                  
                  {p.label}
                </Link>
              </li>
            ))}
            {showDownload && (
              <li className="col-span-2 pt-3">
                <PrintButton variant="bracket" label="Download PDF" className="text-[13px]" />
              </li>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}
