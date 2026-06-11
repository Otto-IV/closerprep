import { countAnalysesForEmail } from "../lib/analyses";

// Usage: node --env-file=.env.local --import tsx scripts/check-count.ts <email>
async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("usage: check-count <email>");
    process.exit(1);
  }
  const used = await countAnalysesForEmail(email);
  console.log(`${email}: ${used} analyses used (free cap = 3)`);
}

main();
