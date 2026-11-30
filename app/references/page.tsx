import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { ReferencesSection } from "@/components/sections";

export const metadata: Metadata = { title: "References · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/references">
      <ReferencesSection />
    </SubPage>
  );
}
