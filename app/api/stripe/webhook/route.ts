import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { upsertSubscriber } from "@/lib/subscriptions";

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook not configured." },
      { status: 500 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "No signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(
      await req.text(),
      signature,
      secret,
    );
  } catch (err) {
    console.error("Webhook signature check failed:", err);
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    const subscriptionId = subscriptionIdFrom(event);
    if (subscriptionId) await syncSubscription(subscriptionId);
  } catch (err) {
    // Stripe retries when it gets an error status.
    console.error(`Webhook handler failed for ${event.type}:`, err);
    return NextResponse.json({ error: "Handler error." }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

function subscriptionIdFrom(event: Stripe.Event): string | null {
  switch (event.type) {
    case "checkout.session.completed": {
      const { subscription } = event.data.object;
      return typeof subscription === "string"
        ? subscription
        : (subscription?.id ?? null);
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
      return event.data.object.id;
    default:
      return null;
  }
}

// Stripe doesn't guarantee that events arrive in order. So this loads the
// subscription as it is now, and ignores the copy inside the event.
async function syncSubscription(subscriptionId: string): Promise<void> {
  const subscription = await stripe().subscriptions.retrieve(subscriptionId, {
    expand: ["customer"],
  });
  const customer = subscription.customer as
    Stripe.Customer | Stripe.DeletedCustomer;
  if (customer.deleted || !customer.email) {
    console.error(`Subscription ${subscriptionId} has no customer email.`);
    return;
  }

  await upsertSubscriber({
    email: customer.email,
    stripeCustomerId: customer.id,
    stripeSubscriptionId: subscription.id,
    status: subscription.status,
    currentPeriodEnd: subscription.items.data[0]?.current_period_end ?? null,
  });
}
