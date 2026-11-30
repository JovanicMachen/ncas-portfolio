import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SubPage from "@/components/SubPage";
import { Frame } from "@/components/Section";
import { MoreProjectArticle, ProjectArticle } from "@/components/sections";
import { isFullProject, moreProjects, projects } from "@/lib/content";

export const dynamicParams = false;

const all = [
  ...projects.map((p) => ({ id: p.id, title: p.title, featured: true as const })),
  ...moreProjects.map((p) => ({ id: p.id, title: p.title, featured: false as const })),
];

export function generateStaticParams() {
  return all.map((p) => ({ id: p.id }));
}

export function generateMetadata({ params }: { params: { id: string } }): Metadata {
  const p = all.find((x) => x.id === params.id);
  return { title: p ? `${p.title} · Jovanic Machen` : "Project" };
}

export default function Page({ params }: { params: { id: string } }) {
  const i = all.findIndex((x) => x.id === params.id);
  if (i < 0) notFound();
  const entry = all[i];
  const prev = all[i - 1];
  const next = all[i + 1];
  const featured = projects.find((p) => p.id === entry.id) ?? moreProjects.filter(isFullProject).find((p) => p.id === entry.id);
  const more = moreProjects.find((p) => p.id === entry.id && !isFullProject(p));
  return (
    <SubPage href="/projects" crumb={{ href: `/projects/${entry.id}`, label: entry.title }}>
      <Frame className="pt-6">
        <p className="font-mono text-[13px] uppercase tracking-[0.14em] text-mute">
          {entry.featured ? "Featured project" : "More projects"}
        </p>
        {featured && <ProjectArticle p={featured} heading="h2" />}
        {more && !isFullProject(more) && <MoreProjectArticle p={more} heading="h2" />}
        <div className="flex justify-between gap-6 border-t border-rule py-6 font-mono text-[13px]">
          {prev ? <Link href={`/projects/${prev.id}`} className="blink">[← {prev.title}]</Link> : <span />}
          {next ? <Link href={`/projects/${next.id}`} className="blink">[{next.title} →]</Link> : <span />}
        </div>
      </Frame>
    </SubPage>
  );
}
