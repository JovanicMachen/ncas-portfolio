import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { ProjectsIndex } from "@/components/sections";

export const metadata: Metadata = { title: "Projects · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/projects">
      <ProjectsIndex />
    </SubPage>
  );
}
