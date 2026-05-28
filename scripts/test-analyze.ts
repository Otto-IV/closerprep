// Dev harness: run the Call Analysis engine over test-transcripts/ and print
// a readable breakdown. NOT part of the app. Run:
//   npm run test:analyze            (all transcripts)
//   npm run test:analyze -- good    (only files whose name contains "good")
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeTranscript, MODEL } from "../lib/analyze";
import {
  DIMENSIONS,
  DIMENSION_LABELS,
  type CallAnalysis,
} from "../lib/analysis";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const transcriptsDir = join(root, "test-transcripts");
const outDir = join(root, "test-output");

const filter = process.argv[2]?.toLowerCase();

function ratingMark(rating: string): string {
  if (rating === "strong") return "STRONG    ";
  if (rating === "adequate") return "adequate  ";
  return "NEEDS WORK";
}

function printAnalysis(a: CallAnalysis): void {
  console.log(`\nGRADE: ${a.overallGrade}  —  ${a.gradeRationale}`);
  console.log(
    `\nSeller: ${a.speakerAttribution.sellerLabel}  (confidence: ${a.speakerAttribution.confidence})`,
  );
  console.log(`  ${a.speakerAttribution.reasoning}`);
  console.log(`\nSummary: ${a.callSummary}`);

  console.log("\nDIMENSIONS:");
  for (const key of DIMENSIONS) {
    const d = a.dimensions.find((x) => x.dimension === key);
    if (!d) {
      console.log(`  [MISSING] ${DIMENSION_LABELS[key]}`);
      continue;
    }
    console.log(`  ${ratingMark(d.rating)}  ${DIMENSION_LABELS[key]}`);
    console.log(`              ${d.evidence}`);
  }

  console.log("\nPHASES:");
  for (const p of a.phases) {
    const t = p.startTimestamp || p.endTimestamp ? ` [${p.startTimestamp}–${p.endTimestamp}]` : "";
    console.log(`  • ${p.name}${t}`);
    console.log(`    ${p.summary}`);
    for (const m of p.flaggedMoments) {
      const tag = m.type === "green" ? "✓" : "✗";
      const ts = m.timestamp ? `${m.timestamp} ` : "";
      console.log(`      ${tag} ${ts}"${m.quote}"`);
      console.log(`        → ${m.note}`);
    }
  }

  console.log(`\nACTIONABLE FEEDBACK (${a.actionableFeedback.length}):`);
  for (const f of a.actionableFeedback) {
    const ts = f.timestamp ? `${f.timestamp} ` : "";
    console.log(`  • ${ts}${f.whatHappened}`);
    console.log(`    → ${f.whatToDoInstead}`);
  }
}

async function main() {
  let files = readdirSync(transcriptsDir).filter((f) => f.endsWith(".txt"));
  if (filter) files = files.filter((f) => f.toLowerCase().includes(filter));

  if (files.length === 0) {
    console.error(`No matching .txt transcripts in ${transcriptsDir}`);
    process.exit(1);
  }

  mkdirSync(outDir, { recursive: true });
  console.log(`Model: ${MODEL}   Transcripts: ${files.length}\n`);

  for (const file of files) {
    const transcript = readFileSync(join(transcriptsDir, file), "utf8");
    console.log("=".repeat(78));
    console.log(`FILE: ${file}  (${transcript.length.toLocaleString()} chars)`);
    console.log("=".repeat(78));

    const started = Date.now();
    try {
      const { analysis, usage, stopReason } = await analyzeTranscript(transcript);
      const secs = ((Date.now() - started) / 1000).toFixed(1);
      printAnalysis(analysis);
      console.log(
        `\n[${secs}s | stop=${stopReason} | in=${usage.input_tokens} out=${usage.output_tokens} ` +
          `cache_read=${usage.cache_read_input_tokens ?? 0} cache_write=${usage.cache_creation_input_tokens ?? 0}]`,
      );
      const outPath = join(outDir, basename(file, ".txt") + ".json");
      writeFileSync(outPath, JSON.stringify(analysis, null, 2));
      console.log(`Full JSON → ${outPath}`);
    } catch (err) {
      console.error(`\nERROR on ${file}:`, err);
    }
    console.log("");
  }
}

main();
