import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { SkillsSection } from "@/components/sections";

export const metadata: Metadata = { title: "Skills · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/skills">
      <SkillsSection />
    </SubPage>
  );
}
