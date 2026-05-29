import { NextRequest, NextResponse } from "next/server";
import { analyzeTranscript, MODEL } from "@/lib/analyze";
import { storeAnalysis } from "@/lib/analyses";

export const runtime = "nodejs";
// Analysis runs ~60-95s. This is fine on the local dev server. On Vercel the
// function ceiling will bite — Day 3 needs an async/polling architecture.
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { email, transcript } = (body ?? {}) as {
    email?: unknown;
    transcript?: unknown;
  };

  if (typeof transcript !== "string" || transcript.trim().length < 200) {
    return NextResponse.json(
      { error: "Transcript is too short — paste the full call." },
      { status: 400 },
    );
  }
  if (typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json(
      { error: "A valid email is required." },
      { status: 400 },
    );
  }

  try {
    const { analysis } = await analyzeTranscript(transcript);
    const id = await storeAnalysis({ email, transcript, analysis, model: MODEL });
    return NextResponse.json({ id });
  } catch (err) {
    console.error("Analysis failed:", err);
    return NextResponse.json(
      { error: "Analysis failed. Please try again." },
      { status: 500 },
    );
  }
}
