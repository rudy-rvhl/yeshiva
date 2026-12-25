import type { Metadata } from "next";
import { ShabbatPage } from "@/components/pages/ShabbatPage";

export const metadata: Metadata = { title: "Shabbat & Parasha · Chabbat & Paracha" };
export default function Page() {
  return <ShabbatPage />;
}
