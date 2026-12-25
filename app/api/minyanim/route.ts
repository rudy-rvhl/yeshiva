import { NextResponse } from "next/server";
import { getLiveSchedule } from "@/lib/zmanim-now";

export const dynamic = "force-dynamic"; // pages from zmanim.now are cached 30 min inside getLiveSchedule()

export async function GET() {
  const data = await getLiveSchedule();
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800" } });
}
