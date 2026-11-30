import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { LabSection } from "@/components/sections";

export const metadata: Metadata = { title: "Lab · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/lab">
      <LabSection />
    </SubPage>
  );
}
