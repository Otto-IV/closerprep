// Grades the same transcript several times and compares the grade and the six
// ratings. The same call should get the same grade every time.
//   npm run check:consistency -- <filter> [runs]
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ANALYZE_MODEL, analyzeTranscript } from "../lib/analyze";
import { DIMENSIONS, type CallAnalysis } from "../lib/analysis";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const transcriptsDir = join(root, "test-transcripts");

const filter = (process.argv[2] ?? "").toLowerCase();
const runs = Number(process.argv[3] ?? "3");

const file = readdirSync(transcriptsDir).find(
  (f) => f.endsWith(".txt") && f.toLowerCase().includes(filter),
);
if (!file) {
  console.error(`No transcript matching "${filter}"`);
  process.exit(1);
}

const transcript = readFileSync(join(transcriptsDir, file), "utf8");

function ratingsLine(a: CallAnalysis): string {
  return DIMENSIONS.map((k) => {
    const d = a.dimensions.find((x) => x.dimension === k);
    const r = d?.rating ?? "?";
    return r === "strong"
      ? "S"
      : r === "adequate"
        ? "A"
        : r === "needs_work"
          ? "N"
          : "?";
  }).join(" ");
}

async function main() {
  console.log(`Model: ${ANALYZE_MODEL}\nFile: ${file}\nRuns: ${runs}`);
  console.log(
    `Dimensions order: ${DIMENSIONS.map((d) => d[0].toUpperCase()).join(" ")}  (S=strong A=adequate N=needs_work)\n`,
  );

  const grades: string[] = [];
  const ratingLines: string[] = [];
  for (let i = 1; i <= runs; i++) {
    const started = Date.now();
    const { analysis } = await analyzeTranscript(transcript);
    const secs = ((Date.now() - started) / 1000).toFixed(0);
    grades.push(analysis.overallGrade);
    const line = ratingsLine(analysis);
    ratingLines.push(line);
    console.log(
      `run ${i}: grade ${analysis.overallGrade.padEnd(2)}  dims [${line}]  (${secs}s)`,
    );
  }

  const uniqueGrades = [...new Set(grades)];
  const uniqueRatings = [...new Set(ratingLines)];
  console.log(
    `\nGrade spread: ${grades.join(", ")}  → ${uniqueGrades.length === 1 ? "STABLE" : `${uniqueGrades.length} distinct`}`,
  );
  console.log(
    `Dimension spread: ${uniqueRatings.length === 1 ? "STABLE" : `${uniqueRatings.length} distinct rating sets`}`,
  );
}

main();
