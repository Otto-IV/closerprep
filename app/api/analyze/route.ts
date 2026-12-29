import { after, NextResponse, type NextRequest } from "next/server";
import {
  completeAnalysis,
  countAnalysesForEmail,
  createPendingAnalysis,
  failAnalysis,
} from "@/lib/analyses";
import {
  ANALYZE_MODEL,
  analyzeTranscript,
  classifyTranscript,
} from "@/lib/analyze";
import { isEntitled } from "@/lib/subscriptions";
import { createClient } from "@/lib/supabase/server";
import {
  FREE_ANALYSES_PER_EMAIL,
  isEmail,
  MAX_TRANSCRIPT_CHARS,
  MIN_TRANSCRIPT_CHARS,
} from "@/lib/validation";

// An analysis takes 60 to 150 seconds, and Vercel drops a connection that waits
// that long for its response. So the work runs in after(), once the response is
// sent, and the client polls for the result. maxDuration covers that work.
export const maxDuration = 300;

export async function POST(req: NextRequest) {
  const body: { email?: unknown; transcript?: unknown } | null = await req
    .json()
    .catch(() => null);
  const email = body?.email;
  const transcript = body?.transcript;

  if (
    typeof transcript !== "string" ||
    transcript.trim().length < MIN_TRANSCRIPT_CHARS
  ) {
    return refuse(400, "Transcript is too short. Paste the full call.");
  }
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    return refuse(400, "Transcript is too long. Paste a single call.");
  }
  if (typeof email !== "string" || !isEmail(email)) {
    return refuse(400, "A valid email is required.");
  }

  // Cheapest checks first, so a refused request costs as little as possible.
  if (!(await hasPaidPlan()) && (await freeLimitReached(email))) {
    return refuse(
      429,
      `You've used your ${FREE_ANALYSES_PER_EMAIL} free analyses on this email. Upgrade to CloserPrep Unlimited for unlimited call breakdowns.`,
    );
  }
  if (!(await looksLikeSalesCall(transcript))) {
    return refuse(
      422,
      "This doesn't look like a sales-call transcript. Paste a conversation between you and a prospect, then try again.",
    );
  }

  let id: string;
  try {
    id = await createPendingAnalysis({ email, transcript });
  } catch (err) {
    console.error("Could not create the analysis:", err);
    return refuse(500, "Could not start the analysis. Please try again.");
  }

  after(async () => {
    try {
      const { analysis } = await analyzeTranscript(transcript);
      await completeAnalysis(id, analysis, ANALYZE_MODEL);
    } catch (err) {
      console.error(`Analysis ${id} failed:`, err);
      await failAnalysis(id, "Analysis failed. Please try again.");
    }
  });

  return NextResponse.json({ id }, { status: 202 });
}

function refuse(status: number, error: string) {
  return NextResponse.json({ error }, { status });
}

// Looks at the signed-in user, not the email in the form, so typing a
// subscriber's address unlocks nothing.
async function hasPaidPlan(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.email ? await isEntitled(data.user.email) : false;
  } catch (err) {
    console.error("Plan check failed, treating the user as free:", err);
    return false;
  }
}

// If one of the next two checks breaks, the analysis goes ahead. An outage
// shouldn't block real users.
async function freeLimitReached(email: string): Promise<boolean> {
  try {
    return (await countAnalysesForEmail(email)) >= FREE_ANALYSES_PER_EMAIL;
  } catch (err) {
    console.error("Free limit check failed, continuing:", err);
    return false;
  }
}

async function looksLikeSalesCall(transcript: string): Promise<boolean> {
  try {
    return (await classifyTranscript(transcript)).isSalesCall;
  } catch (err) {
    console.error("Input check failed, continuing:", err);
    return true;
  }
}
