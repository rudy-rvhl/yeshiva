import type { Metadata } from "next";
import { ShiurimPage } from "@/components/pages/ShiurimPage";

export const metadata: Metadata = { title: "Shiurim · Chiourim" };
export default function Page() {
  return <ShiurimPage />;
}
