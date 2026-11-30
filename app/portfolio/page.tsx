import type { Metadata } from "next";
import { PortfolioPrintHelper } from "@/components/PrintButton";
import {
  AboutSection,
  CareerSection,
  CoverSection,
  EducationSection,
  LabSection,
  ProjectsSection,
  ReferencesSection,
  ResumeSection,
  SkillsSection,
} from "@/components/sections";

// Title = required PDF filename.
export const metadata: Metadata = { title: "Jovanic Machen - NCAS Student Challenge - Career Portfolio" };

/** The complete portfolio on one page — the source of the NCAS PDF export. */
export default function Page() {
  return (
    <>
      <PortfolioPrintHelper />
      <CoverSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <LabSection />
      <EducationSection />
      <CareerSection />
      <ResumeSection />
      <ReferencesSection />
    </>
  );
}
