import type { ReactNode } from "react";
import { Cite } from "@/components/Rich";
import { additionalPrograms, profile } from "@/lib/content";

/**
 * One-page résumé. Typography is set in absolute points (not rem) so the printed sheet
 * is independent of screen scaling and fits a single US Letter page with 0.5in margins.
 */
function H({ children }: { children: ReactNode }) {
  return <h3 className="r-h">{children}</h3>;
}

export default function Resume() {
  const contact = [
    profile.location,
    profile.email && { href: `mailto:${profile.email}`, label: profile.email },
    profile.linkedin && { href: profile.linkedin, label: profile.linkedin.replace(/^https?:\/\/(www\.)?/, "") },
    { href: profile.github, label: profile.github.replace(/^https?:\/\//, "") },
  ].filter(Boolean) as (string | { href: string; label: string })[];

  return (
    <article className="resume-sheet" aria-label="One-page résumé">
      <header className="r-head">
        <div>
          <h2 className="r-name">{profile.name}</h2>
          <p className="r-title">Computer Science Student · Aspiring Quantitative Researcher</p>
        </div>
        <p className="r-contact">
          {contact.map((c, i) => (
            <span key={i}>
              {i > 0 && <span className="r-sep"> · </span>}
              {typeof c === "string" ? c : <a href={c.href}>{c.label}</a>}
            </span>
          ))}
        </p>
      </header>

      <section>
        <H>Education</H>
        <div className="r-row">
          <p><strong>Santa Fe College</strong>, Associate in Arts, Computer Science Transfer Pathway</p>
          <p className="r-meta">GPA 4.0</p>
        </div>
        <ul className="r-list">
          <li>Dean’s List, Spring and Fall 2026 · Honors Program · Phi Theta Kappa · Mathematics Club · TRIO STEM3S</li>
          <li>Coursework: College Algebra; Introduction to Programming; Computer Concepts; College Composition I and II</li>
        </ul>
      </section>

      <section>
        <H>Technical Skills</H>
        <p>Python · Git and GitHub · REST APIs · JSON · pytest · Algorithms · Debugging · Data analysis</p>
      </section>

      <section>
        <H>Research</H>
        <div className="r-row">
          <p><strong>Early Childhood Stunting Research</strong> · Coauthor and corresponding author</p>
          <p className="r-meta">2026 · Research manuscript</p>
        </div>
        <ul className="r-list">
          <li>International collaboration across Santa Fe College, C. V. Raman Global University, and NUST.</li>
          <li>Machine learning and explainable AI for early risk forecasting on 119,507 Indonesian children aged 0 to 60 months.</li>
          <li>Digital growth twins and simulated interventions; reported growth-forecast MAE of 1.59 cm and R² of 0.72.</li>
        </ul>
      </section>

      <section>
        <H>Projects</H>
        <div className="r-row">
          <p><strong>Environmental Health Intelligence</strong> · Python, Open-Meteo API, OpenAI API, pytest</p>
        </div>
        <ul className="r-list">
          <li>Combines temperature, humidity, PM2.5, PM10, and ozone data into an estimated allergy risk score, with pytest unit tests.</li>
        </ul>
        <div className="r-row">
          <p><strong>indoorability</strong> · Swift, ARKit, LiDAR, MapKit, OCR</p>
        </div>
        <ul className="r-list">
          <li>iOS app that helps blind and visually impaired people navigate indoor spaces.</li>
        </ul>
      </section>

      <section>
        <H>Programs</H>
        <ul className="r-list">
          <li>
            {additionalPrograms.map(({ name, ref }, index) => (
              <span key={name}>
                {index > 0 && " · "}
                {name}
                {ref && <Cite n={[ref]} />}
              </span>
            ))}
          </li>
          <li>NASA NCAS Student Challenge · Harvard CS50P</li>
          <li>Hackathons: DivHacks (assembled the team), SwampHacks (led a four-person team), HackPrinceton, Code in Place, BCI Build Sprint, USF</li>
        </ul>
      </section>
    </article>
  );
}
