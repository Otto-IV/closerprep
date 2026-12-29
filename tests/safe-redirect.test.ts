import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNextPath } from "@/lib/safe-redirect";

test("keeps paths on this site", () => {
  assert.equal(safeNextPath("/analyze"), "/analyze");
  assert.equal(safeNextPath("/a/123?from=email#top"), "/a/123?from=email#top");
});

test("falls back to /analyze without a path", () => {
  assert.equal(safeNextPath(null), "/analyze");
  assert.equal(safeNextPath(""), "/analyze");
});

for (const url of [
  "https://evil.example",
  "//evil.example",
  "/\\evil.example",
  "/\t/evil.example",
  "/.//evil.example",
  "javascript:alert(1)",
]) {
  test(`refuses ${JSON.stringify(url)}`, () => {
    assert.equal(safeNextPath(url), "/analyze");
  });
}
