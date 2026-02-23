import { NextRequest, NextResponse } from "next/server";
import { sucheRezepte } from "@/lib/search";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") ?? "";

  if (!q.trim()) {
    return NextResponse.json([]);
  }

  const results = await sucheRezepte(q);
  return NextResponse.json(results);
}
