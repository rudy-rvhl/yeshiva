import { NextResponse } from "next/server";
import { getShabbatInfo } from "@/lib/hebcal";

export const dynamic = "force-dynamic"; // Hebcal responses are cached for 1h inside getShabbatInfo()

export async function GET() {
  const data = await getShabbatInfo();
  return NextResponse.json(data, { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } });
}
