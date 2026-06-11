import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { analyzeTranscript, classifyTranscript, MODEL } from "@/lib/analyze";
import {
  countAnalysesForEmail,
  createPendingAnalysis,
  completeAnalysis,
  failAnalysis,
} from "@/lib/analyses";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import { isEntitled } from "@/lib/subscriptions";

export const runtime = "nodejs";

// Generous ceiling: a long call is ~60-80k chars. Above this is almost
// certainly a paste error or abuse — reject before spending tokens.
const MAX_TRANSCRIPT_CHARS = 100_000;
const FREE_ANALYSES_PER_EMAIL = 3;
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
      { error: "Transcript is too short. Paste the full call." },
      { status: 400 },
    );
  }
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return NextResponse.json(
      { error: "Transcript is too long. Please paste a single call (up to ~100,000 characters)." },
      { status: 400 },
    );
  }
  if (typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json(
      { error: "A valid email is required." },
      { status: 400 },
    );
  }

  // Paid users (authenticated + active subscription) skip the free cap entirely.
  // Entitlement is checked on the *session* email, not the form email, so it
  // can't be unlocked by typing someone else's address.
  let paid = false;
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user?.email && (await isEntitled(user.email))) {
      paid = true;
    }
  } catch (err) {
    console.error("Paid-status check failed, treating as free:", err);
  }

  // Free-tier cap: 3 analyses per email (counts done + in-flight). Check
  // before the classifier so a known-capped email never spends a Haiku call.
  // Fails open: a count error shouldn't block a real user from being analyzed.
  if (!paid) {
    try {
      const used = await countAnalysesForEmail(email);
      if (used >= FREE_ANALYSES_PER_EMAIL) {
        return NextResponse.json(
          {
            error:
              "You've used your 3 free analyses on this email. Upgrade to CloserPrep Unlimited for unlimited call breakdowns.",
            code: "cap",
          },
          { status: 429 },
        );
      }
    } catch (err) {
      console.error("Free-tier cap check failed, proceeding:", err);
    }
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
