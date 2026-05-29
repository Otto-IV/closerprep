// Round-trips a canned analysis through Supabase to verify the schema + creds
// without spending an Anthropic call. Inserts a row, reads it back via the
// permalink path, then deletes it.
//   npm run check:db
import { storeAnalysis, getAnalysis } from "../lib/analyses";
import { supabaseAdmin } from "../lib/supabase";
import type { CallAnalysis } from "../lib/analysis";

const sample: CallAnalysis = {
  callSummary: "DB round-trip smoke test.",
  speakerAttribution: { sellerLabel: "Speaker 1", confidence: "high", reasoning: "test" },
  overallGrade: "B+",
  gradeRationale: "test",
  phases: [],
  dimensions: [
    { dimension: "discovery_depth", rating: "strong", evidence: "t" },
    { dimension: "pitch_problem_alignment", rating: "adequate", evidence: "t" },
    { dimension: "objection_handling", rating: "needs_work", evidence: "t" },
    { dimension: "talk_listen_ratio", rating: "adequate", evidence: "t" },
    { dimension: "commitment_next_steps", rating: "strong", evidence: "t" },
    { dimension: "prospect_engagement", rating: "adequate", evidence: "t" },
  ],
  actionableFeedback: [],
};

async function main() {
  const id = await storeAnalysis({
    email: "smoke-test@closerprep.com",
    transcript: "x".repeat(300),
    analysis: sample,
    model: "check:db",
  });
  console.log("inserted id:", id);

  const got = await getAnalysis(id);
  if (!got) throw new Error("read-back failed: getAnalysis returned null");
  if (got.analysis.overallGrade !== "B+") throw new Error("read-back mismatch");
  console.log("read back OK, grade:", got.analysis.overallGrade);

  const { error } = await supabaseAdmin().from("analyses").delete().eq("id", id);
  if (error) throw new Error(`cleanup failed: ${error.message}`);
  console.log("cleaned up. Supabase wiring verified.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
