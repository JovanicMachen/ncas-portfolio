import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { ResumeSection } from "@/components/sections";

export const metadata: Metadata = { title: "Résumé · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/resume">
      <ResumeSection />
    </SubPage>
  );
}
