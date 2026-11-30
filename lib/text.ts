import { projects, skills, summary } from "./content";

export const CITE = /\{\{([\d,\s]+)\}\}/g;

/** Text with citation markers removed. */
export const plain = (s: string) => s.replace(CITE, "").replace(/\s+/g, " ").trim();

export const wordCount = (s: string) => plain(s).split(" ").filter(Boolean).length;

/** Sentences end in . ! or ? followed by whitespace + capital letter, or the end of the string. */
export const sentenceCount = (s: string) =>
  plain(s)
    .split(/(?<=[.!?])\s+(?=[A-Z“"])/)
    .filter((x) => x.trim().length > 0).length;

export const LIMITS = { summaryWords: 250, sentences: 4, maxProjects: 3, minSkills: 3, maxSkills: 10 } as const;

export function compliance() {
  const summaryWords = summary.reduce((n, p) => n + wordCount(p), 0);
  return {
    summaryWords,
    skills: skills.length,
    projects: projects.length,
    perProject: projects.map((p) => ({ id: p.id, desc: sentenceCount(p.description), nasa: sentenceCount(p.nasa) })),
  };
}

/**
 * Fails the build if any NCAS limit is violated, so a non-compliant portfolio can never ship.
 */
export function assertCompliance() {
  const c = compliance();
  const errors: string[] = [];
  if (c.summaryWords > LIMITS.summaryWords) errors.push(`Executive summary has ${c.summaryWords} words (max 250).`);
  if (c.skills !== 10) errors.push(`Expected exactly 10 skills, found ${c.skills}.`);
  if (c.projects > LIMITS.maxProjects) errors.push(`Found ${c.projects} featured projects (max 3).`);
  for (const p of c.perProject) {
    if (p.desc > LIMITS.sentences) errors.push(`${p.id}: description has ${p.desc} sentences (max 4).`);
    if (p.nasa > LIMITS.sentences) errors.push(`${p.id}: NASA alignment has ${p.nasa} sentences (max 4).`);
  }
  if (errors.length) throw new Error("NCAS compliance check failed:\n" + errors.join("\n"));
  return c;
}
