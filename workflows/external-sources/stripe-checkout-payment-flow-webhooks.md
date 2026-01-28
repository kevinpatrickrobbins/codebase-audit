---
description: Step-by-step guide to implementing Stripe Checkout with secure webhook-based fulfillment in a Next.js application.
---

## Mission

Implement a secure Stripe Checkout payment flow where **payment success and fulfillment are determined exclusively by verified webhooks**, not client-side redirects.

This workflow focuses on correctness, fraud prevention, and safe fulfillment.

---

## Trust Boundaries (Critical)

- **Authoritative signal:** Stripe webhooks (verified signature)
- **Non-authoritative signals:**
  - Client-side success redirects
  - Query parameters
  - Frontend callbacks

Order fulfillment MUST occur **only** in response to verified webhook events.

---

## 1. Install Stripe SDK

Install the official Stripe SDK:

```sh
npm install stripe
```

---

## 2. Create Checkout Session (Server Action)

Create a server-side action to initiate a Stripe Checkout session.

Example (Next.js Server Action):

```ts
'use server'
import Stripe from 'stripe';
import { redirect } from 'next/navigation';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function checkout() {
  const session = await stripe.checkout.sessions.create({
    line_items: [{ price: 'price_id', quantity: 1 }],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_URL}/success`,
    cancel_url: `${process.env.NEXT_PUBLIC_URL}/cancel`,
  });

  redirect(session.url!);
}
```

### Notes

- `price_id` should come from configuration, not be hard-coded in production.
- The success URL is **informational only** — it does not indicate payment completion.
- No fulfillment logic belongs here.

---

## 3. Handle Stripe Webhooks (Server Route)

Implement a webhook endpoint to receive and verify Stripe events.

Webhook signature verification is **mandatory**.

Example (`api/webhooks/stripe/route.ts`):

```ts
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const headersList = await headers();
  const sig = headersList.get('stripe-signature')!;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
  } catch (err) {
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    // Fulfill order here (idempotently)
  }

  return NextResponse.json({ received: true });
}
```

---

## 4. Fulfillment Rules (Important)

When handling `checkout.session.completed`:

- Fulfillment MUST be idempotent  
  (Stripe may retry webhook delivery)
- Store and check:
  - `event.id`
  - or `session.id`
- Never assume a webhook is delivered only once
- Never fulfill based on frontend redirects

---

## 5. Local Webhook Testing

Use the Stripe CLI to test webhooks locally:

```sh
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Then trigger test events from the Stripe dashboard or CLI.

---

## 6. Environment Variables Required

Ensure the following are set:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_URL`

Webhook secrets must match the environment (local vs production).

---

## Output Artifacts

After completing this workflow, the system should have:

- A server-side checkout initiation action
- A verified webhook endpoint
- Fulfillment logic triggered only by webhooks
- Logging or persistence for processed events

---

## Completion Criteria

This workflow is complete when:

- Payments can be completed via Stripe Checkout
- Fulfillment occurs only after verified webhook receipt
- Duplicate webhook deliveries do not cause double fulfillment
- Client-side success pages are informational only
