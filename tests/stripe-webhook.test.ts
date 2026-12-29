import assert from "node:assert/strict";
import { afterEach, before, mock, test } from "node:test";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/stripe/webhook/route";
import { stripe } from "@/lib/stripe";

const SECRET = "whsec_test";

before(() => {
  process.env.STRIPE_SECRET_KEY = "sk_test_123";
  process.env.STRIPE_WEBHOOK_SECRET = SECRET;
  process.env.SUPABASE_URL = "http://supabase.test";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test";
});

afterEach(() => mock.restoreAll());

// What Stripe returns when asked for the subscription, and what we then store.
function mockServices(status: string) {
  mock.method(stripe().subscriptions, "retrieve", async (id: string) => ({
    id,
    status,
    customer: { id: "cus_1", email: "Alex@Example.com" },
    items: { data: [{ current_period_end: 1_800_000_000 }] },
  }));
  const saved: Record<string, unknown>[] = [];
  mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit) => {
    saved.push(JSON.parse(String(init.body)));
    return new Response(null, { status: 201 });
  });
  return saved;
}

function send(event: object, signature?: string) {
  const payload = JSON.stringify(event);
  return POST(
    new NextRequest("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: payload,
      headers: {
        "stripe-signature":
          signature ??
          stripe().webhooks.generateTestHeaderString({
            payload,
            secret: SECRET,
          }),
      },
    }),
  );
}

test("stores the plan after checkout", async () => {
  const saved = mockServices("active");
  const res = await send({
    type: "checkout.session.completed",
    data: { object: { subscription: "sub_1" } },
  });
  assert.equal(res.status, 200);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].email, "alex@example.com");
  assert.equal(saved[0].status, "active");
  assert.equal(saved[0].current_period_end, "2027-01-15T08:00:00.000Z");
});

test("an old event that arrives late doesn't bring back a canceled plan", async () => {
  const saved = mockServices("canceled");
  const res = await send({
    type: "customer.subscription.updated",
    data: { object: { id: "sub_1", status: "active" } },
  });
  assert.equal(res.status, 200);
  assert.equal(saved[0].status, "canceled");
});

test("ignores events it doesn't handle", async () => {
  const saved = mockServices("active");
  const res = await send({ type: "invoice.paid", data: { object: {} } });
  assert.equal(res.status, 200);
  assert.equal(saved.length, 0);
});

test("refuses a wrong signature", async () => {
  mock.method(console, "error", () => {});
  const saved = mockServices("active");
  const res = await send({ type: "invoice.paid" }, "t=1,v1=wrong");
  assert.equal(res.status, 400);
  assert.equal(saved.length, 0);
});
