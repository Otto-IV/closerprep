// Prompt-QA check: verify every quoted snippet in an analysis actually appears
// in the source transcript (catches hallucinated quotes — the #1 credibility risk).
//   npm run check:quotes
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import type { CallAnalysis } from "../lib/analysis";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "test-output");
const transcriptsDir = join(root, "test-transcripts");

// Normalize for fuzzy substring matching: lowercase, smart quotes → plain,
// collapse whitespace. The model may re-case or re-punctuate lightly.
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/['"`‘’“”]/g, "") // drop all quote chars — quoting a quote shouldn't flag
    .replace(/\s+/g, " ")
    .trim();
}

// A quote may stitch non-adjacent fragments with "..." / "…". Check each
// fragment of meaningful length independently.
function fragments(quote: string): string[] {
  return quote
    .split(/\.{3,}|…/)
    .map((f) => norm(f))
    .filter((f) => f.length >= 15);
}

function collectQuotes(a: CallAnalysis): string[] {
  const out: string[] = [];
  for (const p of a.phases) for (const m of p.flaggedMoments) if (m.quote) out.push(m.quote);
  return out;
}

let totalQuotes = 0;
let totalMisses = 0;

for (const file of readdirSync(outDir).filter((f) => f.endsWith(".json"))) {
  const analysis = JSON.parse(readFileSync(join(outDir, file), "utf8")) as CallAnalysis;
  const transcriptPath = join(transcriptsDir, basename(file, ".json") + ".txt");
  let transcript: string;
  try {
    transcript = norm(readFileSync(transcriptPath, "utf8"));
  } catch {
    console.log(`(skip ${file} — no matching transcript)`);
    continue;
  }

  const quotes = collectQuotes(analysis);
  const misses: string[] = [];
  for (const q of quotes) {
    const frags = fragments(q);
    if (frags.length === 0) continue;
    const allFound = frags.every((f) => transcript.includes(f));
    if (!allFound) misses.push(q);
  }

  totalQuotes += quotes.length;
  totalMisses += misses.length;
  const status = misses.length === 0 ? "OK" : `${misses.length} SUSPECT`;
  console.log(`\n${basename(file, ".json")} — ${quotes.length} quotes, ${status}`);
  for (const m of misses) {
    const badFrags = fragments(m).filter((f) => !transcript.includes(f));
    console.log(`  ✗ "${m}"`);
    for (const bf of badFrags) console.log(`      missing fragment: "${bf}"`);
  }
}

console.log(`\n=== ${totalQuotes} quotes checked, ${totalMisses} suspect ===`);
