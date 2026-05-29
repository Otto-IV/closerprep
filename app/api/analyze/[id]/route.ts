import { NextResponse } from "next/server";
import { getAnalysisStatus } from "@/lib/analyses";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await getAnalysisStatus(id);
  if (!result) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json(result);
}
