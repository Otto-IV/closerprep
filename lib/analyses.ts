import { supabaseAdmin } from "./supabase";
import {
  RATING_SCORE,
  type CallAnalysis,
  type DimensionKey,
} from "./analysis";

const SCORE_COLUMN: Record<DimensionKey, string> = {
  discovery_depth: "score_discovery_depth",
  pitch_problem_alignment: "score_pitch_problem_alignment",
  objection_handling: "score_objection_handling",
  talk_listen_ratio: "score_talk_listen_ratio",
  commitment_next_steps: "score_commitment_next_steps",
  prospect_engagement: "score_prospect_engagement",
};

function dimensionScores(analysis: CallAnalysis): Record<string, number> {
  const scores: Record<string, number> = {};
  for (const d of analysis.dimensions) {
    const col = SCORE_COLUMN[d.dimension];
    if (col) scores[col] = RATING_SCORE[d.rating];
  }
  return scores;
}

export type AnalysisStatus = "processing" | "done" | "error";

// Stored lowercased/trimmed so the cap counts "Roman@..." and "roman@..." the same.
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Counts analyses that "spend" a free slot: completed reports + jobs still
// in-flight. Errored jobs don't count, so a flaky run isn't held against the user.
export async function countAnalysesForEmail(email: string): Promise<number> {
  const { count, error } = await supabaseAdmin()
    .from("analyses")
    .select("id", { head: true, count: "exact" })
    .eq("email", normalizeEmail(email))
    .in("status", ["done", "processing"]);

  if (error) throw new Error(`Failed to count analyses: ${error.message}`);
  return count ?? 0;
}

// Inserts a placeholder row and returns its id immediately. The real analysis
// runs off the request path and is written back via completeAnalysis/failAnalysis.
export async function createPendingAnalysis(input: {
  email: string;
  transcript: string;
}): Promise<string> {
  const { data, error } = await supabaseAdmin()
    .from("analyses")
    .insert({
      email: normalizeEmail(input.email),
      transcript: input.transcript,
      analysis: {},
      overall_grade: "",
      status: "processing",
    })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to create analysis: ${error.message}`);
  return data.id as string;
}

export async function completeAnalysis(
  id: string,
  analysis: CallAnalysis,
  model: string,
): Promise<void> {
  const { error } = await supabaseAdmin()
    .from("analyses")
    .update({
      analysis,
      overall_grade: analysis.overallGrade,
      status: "done",
      error: null,
      ...dimensionScores(analysis),
      metadata: {
        model,
        sellerLabel: analysis.speakerAttribution.sellerLabel,
        sellerConfidence: analysis.speakerAttribution.confidence,
      },
    })
    .eq("id", id);

  if (error) throw new Error(`Failed to store analysis: ${error.message}`);
}

export async function failAnalysis(id: string, message: string): Promise<void> {
  const { error } = await supabaseAdmin()
    .from("analyses")
    .update({ status: "error", error: message })
    .eq("id", id);

  if (error) console.error(`Failed to mark analysis ${id} as errored:`, error);
}

export interface AnalysisStatusResult {
  status: AnalysisStatus;
  error: string | null;
}

// Lightweight status check for client polling. null = unknown/malformed id.
export async function getAnalysisStatus(
  id: string,
): Promise<AnalysisStatusResult | null> {
  const { data, error } = await supabaseAdmin()
    .from("analyses")
    .select("status, error")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (error.code === "22P02") return null; // malformed uuid
    throw new Error(`Failed to load status: ${error.message}`);
  }
  if (!data) return null;
  return { status: data.status as AnalysisStatus, error: data.error as string | null };
}

export interface StoredAnalysis {
  id: string;
  createdAt: string;
  analysis: CallAnalysis;
  transcript: string;
}

// Returns null when the id is unknown, malformed, or not finished yet so
// callers can 404. /a/[id] only ever renders a completed analysis.
export async function getAnalysis(id: string): Promise<StoredAnalysis | null> {
  const { data, error } = await supabaseAdmin()
    .from("analyses")
    .select("id, created_at, analysis, transcript, status")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (error.code === "22P02") return null; // malformed uuid
    throw new Error(`Failed to load analysis: ${error.message}`);
  }
  if (!data || data.status !== "done") return null;
  return {
    id: data.id as string,
    createdAt: data.created_at as string,
    analysis: data.analysis as CallAnalysis,
    transcript: data.transcript as string,
  };
}
