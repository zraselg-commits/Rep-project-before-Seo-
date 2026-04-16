import { NextResponse } from "next/server";
import { listTeamCached } from "@lib/cache";

export const revalidate = 60;

export async function GET() {
  try {
    const members = await listTeamCached();
    return NextResponse.json(members, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
