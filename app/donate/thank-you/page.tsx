import type { Metadata } from "next";
import { ThankYou } from "@/components/donate/ThankYou";

export const metadata: Metadata = { title: "Merci · Thank you", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ redirect_status?: string }> }) {
  const { redirect_status } = await searchParams;
  return <ThankYou status={redirect_status ?? "succeeded"} />;
}
