import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { CareerSection } from "@/components/sections";

export const metadata: Metadata = { title: "Career Pathway · Jovanic Machen" };

export default function Page() {
  return (
    <SubPage href="/career">
      <CareerSection />
    </SubPage>
  );
}
