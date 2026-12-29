// Shows how many free analyses an email address has used.
//   npm run check:count -- <email>
import { countAnalysesForEmail } from "../lib/analyses";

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
