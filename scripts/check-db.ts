// Round-trips a canned analysis through the async lifecycle to verify the
// schema + creds without spending an Anthropic call: create pending -> check
// status is processing -> complete -> read back via the permalink path -> delete.
//   npm run check:db
import {
  createPendingAnalysis,
  completeAnalysis,
  getAnalysis,
  getAnalysisStatus,
} from "../lib/analyses";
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
  const id = await createPendingAnalysis({
    email: "smoke-test@closerprep.com",
    transcript: "x".repeat(300),
  });
  console.log("created pending id:", id);

  const pending = await getAnalysisStatus(id);
  if (pending?.status !== "processing") throw new Error("expected processing");
  if ((await getAnalysis(id)) !== null) throw new Error("pending must not render");
  console.log("status processing, permalink withheld OK");

  await completeAnalysis(id, sample, "check:db");
  const done = await getAnalysisStatus(id);
  if (done?.status !== "done") throw new Error("expected done");

  const got = await getAnalysis(id);
  if (!got) throw new Error("read-back failed: getAnalysis returned null");
  if (got.analysis.overallGrade !== "B+") throw new Error("read-back mismatch");
  console.log("completed, read back OK, grade:", got.analysis.overallGrade);

  const { error } = await supabaseAdmin().from("analyses").delete().eq("id", id);
  if (error) throw new Error(`cleanup failed: ${error.message}`);
  console.log("cleaned up. Supabase async wiring verified.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
