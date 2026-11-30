import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { AboutSection } from "@/components/sections";

export const metadata: Metadata = { title: "About · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/about">
      <AboutSection />
    </SubPage>
  );
}
