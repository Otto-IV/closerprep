import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/analyze/route";
import { MAX_TRANSCRIPT_CHARS } from "@/lib/validation";

// Every request here is refused before the first call to Supabase or Claude.
async function send(body: string) {
  const res = await POST(
    new NextRequest("http://localhost/api/analyze", { method: "POST", body }),
  );
  return { status: res.status, ...(await res.json()) };
}

const transcript = "Alex: Hello. ".repeat(40);

test("refuses a body that isn't JSON", async () => {
  assert.equal((await send("not json")).status, 400);
});

test("refuses a transcript that is too short", async () => {
  const res = await send(
    JSON.stringify({ email: "a@example.com", transcript: "Hi" }),
  );
  assert.equal(res.status, 400);
  assert.match(res.error, /too short/);
});

test("refuses a transcript that is too long", async () => {
  const res = await send(
    JSON.stringify({
      email: "a@example.com",
      transcript: "a".repeat(MAX_TRANSCRIPT_CHARS + 1),
    }),
  );
  assert.equal(res.status, 400);
  assert.match(res.error, /too long/);
});

for (const email of [undefined, "", "alex", "alex@", "a b@example.com"]) {
  test(`refuses the email ${JSON.stringify(email)}`, async () => {
    const res = await send(JSON.stringify({ email, transcript }));
    assert.equal(res.status, 400);
    assert.match(res.error, /valid email/);
  });
}
