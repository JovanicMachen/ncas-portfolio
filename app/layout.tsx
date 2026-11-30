import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IBM_Plex_Mono, Inter, Space_Grotesk } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import { MotionProvider } from "@/components/Reveal";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import Ascii from "@/components/Ascii";
import PrintButton from "@/components/PrintButton";
import { profile } from "@/lib/content";
import { themeScript } from "@/lib/theme";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["400", "500", "600"], display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500"], display: "swap" });

// The title doubles as the default "Save as PDF" filename.
export const metadata: Metadata = {
  title: "Jovanic Machen - NCAS Student Challenge - Career Portfolio",
  description:
    "Career portfolio of Jovanic Machen, computer science student at Santa Fe College and aspiring quantitative researcher, prepared for the NASA Community College Aerospace Scholars (NCAS) Student Challenge.",
  authors: [{ name: "Jovanic Machen" }],
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

function Footer() {
  return (
    <footer className="border-t border-rule">

      <div className="flex flex-col items-center gap-3 px-4 py-10 text-center font-mono text-[13px]">
        <p>© 2026 {profile.name}</p>
        <p className="no-print flex flex-wrap justify-center gap-x-2 gap-y-1">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="blink">[GitHub]</a>
          {profile.linkedin && <><span>·</span><a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="blink">[LinkedIn]</a></>}
          {profile.email && <><span>·</span><a href={`mailto:${profile.email}`} className="blink">[Email]</a></>}
          <span>·</span>
          <Link href="/portfolio" className="blink">[Full portfolio]</Link>
          <span>·</span>
          <PrintButton variant="bracket" label="PDF" />
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[60] focus:bg-ink focus:px-3 focus:py-2 focus:text-paper">
          Skip to content
        </a>
        <MotionProvider>
          <Cursor />
          <Nav />
          <div className="relative overflow-x-clip">
            {/* generative side gutters */}
            <div aria-hidden className="no-print absolute inset-y-0 left-0 hidden overflow-hidden xl:block" style={{ width: "calc((100% - 1200px) / 2)" }}>
              <Ascii rows={460} cols={60} seed={1.3} />
            </div>
            <div aria-hidden className="no-print absolute inset-y-0 right-0 hidden overflow-hidden xl:block" style={{ width: "calc((100% - 1200px) / 2)" }}>
              <Ascii rows={460} cols={60} seed={2.9} />
            </div>
            <div className="frame-x relative mx-auto max-w-frame border-rule xl:border-x">
              <main id="main">{children}</main>
              <Footer />
            </div>
          </div>
        </MotionProvider>
      </body>
    </html>
  );
}
