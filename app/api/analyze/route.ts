import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { analyzeTranscript, MODEL } from "@/lib/analyze";
import {
  createPendingAnalysis,
  completeAnalysis,
  failAnalysis,
} from "@/lib/analyses";

export const runtime = "nodejs";
// The analysis (~60-150s) runs in after(), off the request path. A long
// synchronous response is severed by Vercel's edge before maxDuration is hit;
// after() lets the work run up to maxDuration on Fluid Compute while the client
// polls for status. maxDuration governs the background work here, not the response.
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

  let id: string;
  try {
    id = await createPendingAnalysis({ email, transcript });
  } catch (err) {
    console.error("Failed to create analysis row:", err);
    return NextResponse.json(
      { error: "Could not start the analysis. Please try again." },
      { status: 500 },
    );
  }

  after(async () => {
    try {
      const { analysis } = await analyzeTranscript(transcript);
      await completeAnalysis(id, analysis, MODEL);
    } catch (err) {
      console.error(`Analysis ${id} failed:`, err);
      await failAnalysis(id, "Analysis failed. Please try again.");
    }
  });

  return NextResponse.json({ id }, { status: 202 });
}
