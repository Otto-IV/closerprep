import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { analyzeTranscript, classifyTranscript, MODEL } from "@/lib/analyze";
import {
  createPendingAnalysis,
  completeAnalysis,
  failAnalysis,
} from "@/lib/analyses";

export const runtime = "nodejs";

// Generous ceiling: a long call is ~60-80k chars. Above this is almost
// certainly a paste error or abuse — reject before spending tokens.
const MAX_TRANSCRIPT_CHARS = 100_000;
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
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return NextResponse.json(
      { error: "Transcript is too long — please paste a single call (up to ~100,000 characters)." },
      { status: 400 },
    );
  }
  if (typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json(
      { error: "A valid email is required." },
      { status: 400 },
    );
  }

  // Gate non-sales-call input before spending a full analysis on it. Fail open:
  // a classifier hiccup should not block a real user, so on error we proceed.
  try {
    const { isSalesCall } = await classifyTranscript(transcript);
    if (!isSalesCall) {
      return NextResponse.json(
        {
          error:
            "This doesn't look like a sales-call transcript. Paste a conversation between you and a prospect, then try again.",
        },
        { status: 422 },
      );
    }
  } catch (err) {
    console.error("Input classification failed, proceeding:", err);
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
