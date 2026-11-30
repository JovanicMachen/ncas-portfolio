import { existsSync } from "fs";
import { join } from "path";
import PortfolioButton from "@/components/PortfolioButton";
import Portrait from "@/components/Portrait";
import WaveField from "@/components/viz/WaveField";
import HeroExplain from "@/components/HeroExplain";
import { pages, profile } from "@/lib/content";

/** `wordmark`: the logo already spells out the name, so the text is not repeated. */
const UNIVERSITIES: { name: string; logo?: string; wordmark?: boolean }[] = [
  { name: "Columbia University", logo: existsSync(join(process.cwd(), "public/logos/columbia.svg")) ? "/logos/columbia.svg" : undefined },
  { name: "Princeton University", logo: "/logos/princeton.svg" },
  { name: "Stanford University", logo: "/logos/stanford.svg" },
  { name: "University of Florida", logo: "/logos/florida.svg", wordmark: true },
];

function Label({ children }: { children: React.ReactNode }) {
  return <p className="font-mono text-[12.5px] uppercase tracking-[0.18em] text-mute">{children}</p>;
}

export default function Home() {
  return (
    <>
      {/* Hero — strands respond to the cursor; a click sends a ripple through them */}
      <section className="hero relative h-[min(80svh,740px)] min-h-[500px] overflow-hidden border-b border-rule" aria-label="Introduction">
        <WaveField />
        <HeroExplain />
        <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end p-6 sm:p-10">
          <div className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-[clamp(2.8rem,9vw,7.5rem)] font-medium leading-[0.9] tracking-tightest">Jovanic Machen</h1>
              <p className="mt-4 font-display text-lg sm:text-xl">{profile.title}</p>
              <p className="mt-2 font-mono text-[13px] text-mute">
                {profile.institution} · 4.0 GPA · {profile.location}
              </p>
            </div>
            <Portrait size={224} priority className="hidden sm:block" />
            <Portrait size={148} priority className="sm:hidden" />
          </div>
        </div>
      </section>

      {/* Where the work happened (programs and hackathons). Logos from Wikimedia Commons, shown in grayscale. */}
      <div className="flex flex-col gap-5 border-b border-rule px-6 py-6 lg:flex-row lg:items-center lg:justify-between sm:px-10">
        <Label>Programs &amp; hackathons at</Label>
        <ul className="flex flex-wrap items-center gap-x-9 gap-y-4 font-serif text-[17px] tracking-tight text-ink/80 sm:text-[19px]">
          {UNIVERSITIES.map((u) => (
            <li key={u.name} className="group flex items-center gap-2.5 transition-colors hover:text-ink">
              {u.logo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={u.logo} alt={u.wordmark ? u.name : ""} className={`uni-logo ${u.wordmark ? "h-[22px]" : "h-8"} w-auto`} />
              )}
              {!u.wordmark && <span>{u.name}</span>}
            </li>
          ))}
        </ul>
      </div>

      <div className="home-cta flex flex-wrap justify-center gap-4 px-6 pb-2 pt-20 sm:pt-24">
        <PortfolioButton href="/portfolio" label="View portfolio" />
        <PortfolioButton href={pages[0].href} label="Go in order" pattern="chevrons" />
      </div>



    </>
  );
}
