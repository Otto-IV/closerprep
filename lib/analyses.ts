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

export async function storeAnalysis(input: {
  email: string;
  transcript: string;
  analysis: CallAnalysis;
  model: string;
}): Promise<string> {
  const { email, transcript, analysis, model } = input;
  const { data, error } = await supabaseAdmin()
    .from("analyses")
    .insert({
      email,
      transcript,
      analysis,
      overall_grade: analysis.overallGrade,
      ...dimensionScores(analysis),
      metadata: {
        model,
        sellerLabel: analysis.speakerAttribution.sellerLabel,
        sellerConfidence: analysis.speakerAttribution.confidence,
      },
    })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to store analysis: ${error.message}`);
  return data.id as string;
}

export interface StoredAnalysis {
  id: string;
  createdAt: string;
  analysis: CallAnalysis;
}

// Returns null when the id is unknown (or malformed) so callers can 404.
export async function getAnalysis(id: string): Promise<StoredAnalysis | null> {
  const { data, error } = await supabaseAdmin()
    .from("analyses")
    .select("id, created_at, analysis")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    // A malformed uuid is a 404, not a 500.
    if (error.code === "22P02") return null;
    throw new Error(`Failed to load analysis: ${error.message}`);
  }
  if (!data) return null;
  return {
    id: data.id as string,
    createdAt: data.created_at as string,
    analysis: data.analysis as CallAnalysis,
  };
}
