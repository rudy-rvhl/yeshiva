import type { Metadata } from "next";
import { MinyanimPage } from "@/components/pages/MinyanimPage";

export const metadata: Metadata = { title: "Minyanim · Offices" };
export default function Page() {
  return <MinyanimPage />;
}
