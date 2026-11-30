import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { EducationSection } from "@/components/sections";

export const metadata: Metadata = { title: "Education · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/education">
      <EducationSection />
    </SubPage>
  );
}
