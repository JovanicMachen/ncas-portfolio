/**
 * Every portfolio section as a standalone component. Each one is used twice:
 * on its own page (/about, /skills, …) and in the combined /portfolio page that is printed to PDF,
 * so the website and the PDF always share identical content.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import Expandable from "@/components/Expandable";
import Resume from "@/components/Resume";
import Tex from "@/components/Tex";
import PrintButton from "@/components/PrintButton";
import { Cite, Rich } from "@/components/Rich";
import { Annot, Frame, SectionHeader } from "@/components/Section";
import WaveField from "@/components/viz/WaveField";
import Lorenz from "@/components/viz/Lorenz";
import Airfoil from "@/components/viz/Airfoil";
import PythagorasTree from "@/components/viz/PythagorasTree";
import Pipeline from "@/components/viz/Pipeline";
import StuntingUnits from "@/components/viz/StuntingUnits";
import MABacktest from "@/components/viz/MABacktest";
import IndoorRoute from "@/components/viz/IndoorRoute";
import {
  careers,
  coursework,
  hackathons,
  experience,
  campusActivities,
  moreProjects,
  isFullProject,
  type MoreProject,
  plan,
  profile,
  programs,
  projects,
  references,
  researchAreas,
  skills,
  summary,
  type Project,
} from "@/lib/content";
import { assertCompliance } from "@/lib/text";
import Portrait from "@/components/Portrait";

// Build fails here if any NCAS word / sentence / count limit is exceeded.
export const report = assertCompliance();

const LORENZ = String.raw`\begin{aligned}\frac{dx}{dt}&=\sigma(y-x)\\[2pt]\frac{dy}{dt}&=x(\rho-z)-y\\[2pt]\frac{dz}{dt}&=xy-\beta z\end{aligned}`;

const projectViz: Record<string, ReactNode> = {
  "environmental-health": <Pipeline />,
  "stunting-research": <StuntingUnits />,
  "quant-trader": <MABacktest />,
  indoorability: <IndoorRoute />,
};

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-baseline gap-1 border-b border-rule hover:border-cobalt hover:text-cobalt">
      {children}
      <ArrowUpRight size={11} strokeWidth={1.5} aria-hidden className="no-print self-center" />
    </a>
  );
}

const pad = "py-16 md:py-20 print:py-8";

/* ───────────── Cover (portfolio / PDF only) ───────────── */

export function CoverSection() {
  return (
    <header id="top" className="border-b border-rule">
      <div className="hero relative aspect-[3/1] w-full overflow-hidden print:aspect-[4/1]">
        <WaveField />
      </div>
      <Frame className="pb-10 pt-8">
        <Annot>NCAS Student Challenge · Career Portfolio · 2026–2027</Annot>
        <h1 className="mt-6 font-display text-[clamp(3rem,9vw,7.5rem)] font-medium leading-[0.88] tracking-tightest print:text-[48pt]">
          Jovanic Machen
        </h1>
        <p className="mt-5 max-w-xl font-display text-xl leading-snug sm:text-2xl">{profile.title}</p>
        <div className="mt-10 grid grid-cols-12 gap-x-6 gap-y-6 border-t border-ink pt-5 text-sm">
          <div className="col-span-12 sm:col-span-6 lg:col-span-4">
            <Annot>Institution</Annot>
            <p className="mt-2 font-medium">{profile.institution}</p>
            <p className="text-mute">{profile.program}</p>
            <p className="mt-2 text-mute">{profile.location}</p>
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-4">
            <Annot>Affiliations</Annot>
            <ul className="mt-2 space-y-0.5">
              {profile.affiliations.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 lg:col-span-4">
            <Annot>Academic standing</Annot>
            <dl className="mt-2 grid grid-cols-2 gap-4">
              {profile.standing.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="whitespace-nowrap font-display text-2xl tabular-nums tracking-tight">{s.value}</dd>
                  <dd className="mt-0.5 font-mono text-[11.5px] text-mute">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="col-span-12 flex flex-wrap items-center gap-x-6 gap-y-3">
            <PrintButton />
            <ExtLink href={profile.github}>github.com/JovanicMachen</ExtLink>
            {profile.email && <a href={`mailto:${profile.email}`} className="border-b border-rule hover:text-cobalt">{profile.email}</a>}
            {profile.linkedin && <ExtLink href={profile.linkedin}>LinkedIn</ExtLink>}
          </div>
        </div>
      </Frame>
    </header>
  );
}

/* ───────────── 01 · About ───────────── */

export function AboutSection() {
  return (
    <section id="about" className={pad} aria-labelledby="about-h">
      <Frame>
        <SectionHeader n="01" label="About" title={<span id="about-h">Executive summary</span>} />
        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-8">
          <aside className="col-span-12 md:col-span-3">
            <Portrait size={220} className="print:!h-[1.5in] print:!w-[1.5in]" />
          </aside>
          <div className="col-span-12 space-y-6 md:col-span-8">
            {summary.map((p, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <p className="max-w-[42rem] text-[1.12rem] leading-[1.75] text-ink sm:text-[1.2rem] print:text-[10.5pt] print:leading-relaxed">
                  <Rich text={p} />
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </Frame>
    </section>
  );
}

/* ───────────── 02 · Skills ───────────── */

export function SkillsSection() {
  return (
    <section id="skills" className={pad} aria-labelledby="skills-h">
      <Frame>
        <SectionHeader n="02" label="Skills" title={<span id="skills-h">Skills</span>} />
        <ol className="print-full mt-12 grid grid-cols-1 gap-x-10 md:grid-cols-2 lg:ml-[25%]">
          {skills.map((s, i) => (
            <li key={s.name} className="avoid-break border-t border-rule py-5">
              <Reveal>
                <div className="flex items-baseline gap-4">
                  
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-tight">{s.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink/80"><Rich text={s.evidence} /></p>
                    <p className="mt-2 text-sm leading-relaxed">
                      <span className="mr-2 font-mono text-[11.5px] uppercase tracking-[0.12em] text-cobalt">NASA ↦</span>
                      <Rich text={s.nasa} />
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Frame>
    </section>
  );
}

/* ───────────── 03 · Projects ───────────── */

export function ProjectArticle({ p, heading = "h3" }: { p: Project; heading?: "h2" | "h3" }) {
  const H = heading;
  return (
    <article id={p.id} className="project grid grid-cols-12 gap-x-6 gap-y-8 py-12 print:py-6">
      <aside className="col-span-12 md:col-span-3">
        
        <p className="font-mono text-[12.5px] uppercase leading-relaxed tracking-[0.12em] text-mute">{p.category}</p>
        {p.role && <p className="mt-3 text-sm font-medium">{p.role}</p>}
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.technologies.map((t) => (
            <li key={t} className="border border-rule px-1.5 py-0.5 font-mono text-[11.5px]">{t}</li>
          ))}
        </ul>
      </aside>
      <div className="col-span-12 md:col-span-9">
        <Reveal>
          <H className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{p.title}</H>
          <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2">
            <div className="avoid-break">
              <Annot>Description</Annot>
              <p className="mt-2 leading-relaxed"><Rich text={p.description} /></p>
            </div>
            <div className="avoid-break">
              <Annot className="!text-cobalt">NASA alignment</Annot>
              <p className="mt-2 leading-relaxed"><Rich text={p.nasa} /></p>
            </div>
          </div>
        </Reveal>
        <div className="avoid-break mt-10">{projectViz[p.id]}</div>
        <div className="mt-8">
          <Expandable label="Technical details">
            <dl className="grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
              {p.details.map((d) => (
                <div key={d.label} className="avoid-break">
                  <dt className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-mute">{d.label}</dt>
                  <dd>
                    <ul className="mt-1.5 list-[square] space-y-1 pl-4 text-sm leading-relaxed marker:text-cobalt">
                      {d.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Expandable>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-rule pt-3 font-mono text-[12.5px] text-mute">
            {p.refs.length > 0 && <span className="print-only hidden">References <Cite n={p.refs} /></span>}
            {p.repo && <ExtLink href={p.repo.href}>{p.repo.label}</ExtLink>}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Write-up for an additional (non-featured) project: same layout as a featured one, without a NASA paragraph. */
export function MoreProjectArticle({ p, heading = "h3" }: { p: MoreProject; heading?: "h2" | "h3" }) {
  const H = heading;
  return (
    <article id={p.id} className="project grid grid-cols-12 gap-x-6 gap-y-8 py-12 print:py-6">
      <aside className="col-span-12 md:col-span-3">
        
        <p className="font-mono text-[13px] uppercase leading-relaxed tracking-[0.12em] text-mute">{p.category}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {p.technologies.map((t) => (
            <li key={t} className="border border-rule px-1.5 py-0.5 font-mono text-[12.5px]">{t}</li>
          ))}
        </ul>
      </aside>
      <div className="col-span-12 md:col-span-9">
        <H className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{p.title}</H>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">{p.description}</p>
        <ul className="mt-6 list-[square] space-y-1.5 pl-4 leading-relaxed marker:text-cobalt">
          {p.points.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-3 font-mono text-[13px]">
          <a href={p.repo.href} target="_blank" rel="noopener noreferrer" className="blink">[{p.repo.label} ↗]</a>

        </div>
      </div>
    </article>
  );
}

/** Full project write-ups (used by the PDF page). */
export function ProjectsSection() {
  return (
    <section id="projects" className={pad} aria-labelledby="projects-h">
      <Frame>
        <SectionHeader n="03" label="Projects" title={<span id="projects-h">Featured projects &amp; research</span>} />
        <div className="mt-6 divide-y divide-rule">
          {projects.map((p) => (
            <ProjectArticle key={p.id} p={p} />
          ))}
        </div>
        <div className="mt-6 border-t border-ink pt-5">
          <Annot>More projects</Annot>
          <div className="divide-y divide-rule">
            {moreProjects.map((p) => (isFullProject(p) ? <ProjectArticle key={p.id} p={p} /> : <MoreProjectArticle key={p.id} p={p} />))}
          </div>
        </div>
      </Frame>
    </section>
  );
}

function ProjectRow({ href, index, title, category }: { href: string; index: string; title: string; category: string }) {
  return (
    <li className="border-t border-rule">
      <Link href={href} className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-1 py-6 transition-colors hover:bg-ink/[0.03]">
        
        <span className="col-span-12 font-display text-2xl font-medium tracking-tight group-hover:text-cobalt sm:text-3xl md:col-span-7">{title}</span>
        <span className="col-span-12 font-mono text-[13px] uppercase tracking-[0.1em] text-mute md:col-span-4">{category}</span>
        <span className="hidden text-right font-mono text-[13px] md:col-span-1 md:block" aria-hidden>→</span>
      </Link>
    </li>
  );
}

/** Minimal index: one line per project, each opening its own page. */
export function ProjectsIndex() {
  return (
    <section className={pad} aria-labelledby="projects-h">
      <Frame>
        <SectionHeader n="03" label="Projects" title={<span id="projects-h">Projects</span>} />
        <div className="mt-12"><Annot>Featured</Annot></div>
        <ol className="mt-3 border-b border-rule">
          {projects.map((p) => (
            <ProjectRow key={p.id} href={`/projects/${p.id}`} index={p.index} title={p.title} category={p.category} />
          ))}
        </ol>
        <div className="mt-14"><Annot>More projects</Annot></div>
        <ol className="mt-3 border-b border-rule">
          {moreProjects.map((p) => (
            <ProjectRow key={p.id} href={`/projects/${p.id}`} index={p.index} title={p.title} category={p.category} />
          ))}
        </ol>
      </Frame>
    </section>
  );
}

/* ───────────── 04 · Lab ───────────── */

export function LabSection() {
  return (
    <section id="lab" className="pt-16 md:pt-20 print:pt-8" aria-labelledby="lab-h">
      <Frame>
        <SectionHeader n="04" label="Lab" title={<span id="lab-h">Computational studies</span>} />
        <div className="mt-10 grid grid-cols-12 gap-x-6">
          <p className="col-span-12 max-w-2xl text-[1.05rem] leading-relaxed text-ink/85 md:col-span-8 md:col-start-4">
            Three small models, each computed live in the browser. Change the parameters and watch the behavior change.
          </p>
        </div>
      </Frame>

      <div className="band mt-16 py-20 print:mt-8 print:py-6">
        <Frame>
          <div className="grid grid-cols-12 gap-x-6 gap-y-4 border-t border-[var(--band-rule)] pt-5">
            <p className="band-mute col-span-12 font-mono text-[12.5px] uppercase tracking-[0.14em] md:col-span-3">
              Interactive Lorenz system
            </p>
            <div className="col-span-12 md:col-span-9">
              <h3 className="band-fg font-display text-[2.2rem] font-medium leading-[1] tracking-tightest sm:text-6xl">The geometry of chaos</h3>
              <p className="band-mute mt-5 max-w-2xl leading-relaxed">
                Adjust the parameters or drag the visualization to rotate it. Generated through numerical integration of differential
                equations.
              </p>
            </div>
          </div>
          <div className="mt-14">
            <Lorenz equations={<Tex tex={LORENZ} display />} />
          </div>
        </Frame>
      </div>

      <Frame className="py-20 print:py-6">
        <div className="grid grid-cols-12 gap-x-6 gap-y-4 border-t border-ink pt-5">
          <p className="col-span-12 font-mono text-[12.5px] uppercase tracking-[0.14em] text-mute md:col-span-3">
            Aerodynamics
          </p>
          <h3 className="col-span-12 font-display text-4xl font-medium leading-none tracking-tightest sm:text-5xl md:col-span-9">Airfoil at angle of attack</h3>
        </div>
        <div className="mt-12">
          <Airfoil />
        </div>

        <div className="mt-24 grid grid-cols-12 gap-x-6 gap-y-4 border-t border-ink pt-5 print:mt-10">
          <p className="col-span-12 font-mono text-[12.5px] uppercase tracking-[0.14em] text-mute md:col-span-3">
            Recursion
          </p>
          <h3 className="col-span-12 font-display text-4xl font-medium leading-none tracking-tightest sm:text-5xl md:col-span-9">Complexity from one rule</h3>
        </div>
        <div className="mt-12">
          <PythagorasTree />
        </div>
      </Frame>
    </section>
  );
}

/* ───────────── 05 · Education ───────────── */

export function EducationSection() {
  return (
    <section id="education" className={pad} aria-labelledby="education-h">
      <Frame>
        <SectionHeader n="05" label="Education" title={<span id="education-h">Education &amp; experience</span>} />
        <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-14 print:mt-6 print:gap-y-6">
          <div className="col-span-12 md:col-span-4">
            <p className="font-display text-2xl font-medium tracking-tight">{profile.institution}</p>
            <p className="mt-1 text-mute">{profile.program}</p>
            <p className="mt-4 font-mono text-[13px]">GPA 4.0 · Dean’s List, Spring and Fall 2026</p>
            <ul className="mt-4 space-y-1 text-sm text-mute">
              {campusActivities.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
          <div className="col-span-12 md:col-span-8">
            <Annot>Completed coursework</Annot>
            <ul className="mt-3 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
              {coursework.map((c) => (
                <li key={c.code} className="flex items-baseline gap-4 border-t border-rule py-2.5 text-sm">
                  <span className="w-20 shrink-0 font-mono text-[13px] text-cobalt">{c.code}</span>
                  {c.name}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-12 md:col-span-4"><Annot>Experience &amp; programs</Annot></div>
          <ol className="col-span-12 md:col-span-8">
            {experience.map((e) => (
              <li key={e.role} className="avoid-break border-t border-rule py-5 print:py-3">

                <div>
                  <p className="font-display text-lg font-medium tracking-tight">
                    {e.role}
                    {e.ref && <Cite n={[e.ref]} />}
                  </p>
                  <p className="font-mono text-[12.5px] uppercase tracking-[0.1em] text-mute">{e.org}</p>
                  <ul className="mt-2 list-[square] space-y-1 pl-4 text-sm leading-relaxed marker:text-cobalt">
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
            {programs.map((p) => (
              <li key={p.name} className="avoid-break flex flex-wrap items-baseline gap-x-4 border-t border-rule py-3 text-sm">
                <p className="w-44 shrink-0 font-mono text-[12.5px] uppercase tracking-[0.1em] text-mute">{p.org}</p>
                <p>
                  {p.name}
                  {p.ref && <Cite n={[p.ref]} />}
                </p>
              </li>
            ))}
          </ol>

          <div className="col-span-12 md:col-span-4"><Annot>Hackathons</Annot></div>
          <ul className="col-span-12 grid grid-cols-1 gap-x-8 sm:grid-cols-2 md:col-span-8 lg:grid-cols-3">
            {hackathons.map((h) => (
              <li key={h.name} className="avoid-break border-t border-rule py-3 print:py-2">
                <p className="font-display text-lg tracking-tight">{h.name}</p>
                <p className="font-mono text-[12px] uppercase tracking-[0.1em] text-mute">{h.host}</p>
                {h.note && <p className="mt-1 text-sm">{h.note}</p>}
              </li>
            ))}
          </ul>
        </div>
      </Frame>
    </section>
  );
}

/* ───────────── 06 · Career ───────────── */

export function CareerSection() {
  return (
    <section id="career" className={pad} aria-labelledby="career-h">
      <Frame>
        <SectionHeader n="06" label="Career Pathway" title={<span id="career-h">NASA career pathway alignment</span>} />
        <div className="mt-12 grid grid-cols-1 gap-x-6 md:grid-cols-3 print:mt-6">
          {careers.map((c, i) => (
            <Reveal key={c.role} delay={i * 0.06}>
              <div className="avoid-break h-full border-t border-ink py-5">
                <Annot className={i === 0 ? "!text-cobalt" : ""}>{c.tier}</Annot>
                <p className="mt-3 font-display text-2xl font-medium leading-tight tracking-tight">{c.role}</p>
                {c.onet && (
                  <p className="mt-3 font-mono text-[12.5px] text-mute">
                    O*NET: {c.onet}
                    {c.ref && <Cite n={[c.ref]} />}
                  </p>
                )}
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-6 print:mt-6">
          <div className="col-span-12 md:col-span-3"><Annot>NASA research areas of interest</Annot><Cite n={[7]} /></div>
          <ul className="col-span-12 flex flex-wrap gap-2 md:col-span-9">
            {researchAreas.map((r) => (
              <li key={r.name} className="border border-rule px-2.5 py-1 text-sm">
                {r.name}
                {r.ref && <Cite n={[r.ref]} />}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16 grid grid-cols-12 gap-x-6 gap-y-6 print:mt-6">
          <div className="col-span-12 md:col-span-3"><Annot>Professional development plan</Annot></div>
          <ol className="relative col-span-12 md:col-span-9">
            <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-rule" />
            {plan.map((s, i) => (
              <li key={s.stage} className="avoid-break relative pb-8 pl-10 last:pb-0 print:pb-4">
                <span aria-hidden className={`absolute left-0 top-1.5 h-[11px] w-[11px] border ${i === 0 ? "border-cobalt bg-cobalt" : "border-ink bg-paper"}`} />
                <p className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-mute">{s.stage}</p>
                <p className="mt-2 max-w-2xl leading-relaxed"><Rich text={s.text} /></p>
              </li>
            ))}
          </ol>
        </div>
      </Frame>
    </section>
  );
}

/* ───────────── 07 · Résumé ───────────── */

export function ResumeSection() {
  return (
    <section id="resume" className="py-16 md:py-20 print:py-0" aria-labelledby="resume-h">
      <Frame>
        <div className="no-print">
          <SectionHeader n="07" label="Résumé" title={<span id="resume-h">Professional résumé</span>} />
        </div>
        <div className="mt-12 print:mt-0">
          <Resume />
        </div>
      </Frame>
    </section>
  );
}

/* ───────────── 08 · References ───────────── */

export function ReferencesSection() {
  return (
    <section id="references" className={pad} aria-labelledby="references-h">
      <Frame>
        <SectionHeader n="08" label="References" title={<span id="references-h">References</span>} />
        <ol className="print-full mt-12 grid grid-cols-1 gap-x-10 lg:ml-[25%] print:mt-4">
          {references.map((r) => (
            <li key={r.n} id={`ref-${r.n}`} className="avoid-break grid scroll-mt-20 grid-cols-[2.5rem_1fr] border-t border-rule py-3 text-sm target:bg-cobalt/5 print:py-1.5">
              <span className="font-mono text-[13px] text-cobalt">[{r.n}]</span>
              <div>
                <p className="leading-relaxed">{r.text}</p>
                {r.href ? (
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="break-all font-mono text-[12.5px] text-mute hover:text-cobalt">
                    {r.href}
                  </a>
                ) : (
                  <p className="font-mono text-[12.5px] text-mute">Program document provided to NCAS participants.</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Frame>
    </section>
  );
}
