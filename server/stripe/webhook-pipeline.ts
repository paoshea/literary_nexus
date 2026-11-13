/**
 * Signature-first Stripe webhook processing.
 *
 * Every Stripe webhook route:
 *   1. Requires a `whsec_...` signing secret. A missing or malformed secret
 *      (e.g. an `sk_` API key pasted into the variable) returns 500 — fail
 *      closed, nothing processed.
 *   2. Verifies `Stripe-Signature` against the exact raw request bytes
 *      (captured by the body parser). Any failure returns 400.
 *   3. Invokes an explicitly supplied processor only after verification.
 *      The canonical route records an audit event, never grants entitlements.
 *
 * Before this, several of these routes accepted unsigned JSON and changed
 * subscription tiers, so anyone could forge an upgrade. Applying verified
 * events to entitlements is deliberately out of scope here and lives on the
 * separate Stripe commercialization branch.
 */
import type { Request, RequestHandler } from "express";
import type Stripe from "stripe";
import { getStripeWebhookPayload, MissingRawBodyError } from "../stripe-webhook-payload";

export interface StripeWebhookHandlerOptions {
  /** Short stable name used in logs. */
  endpoint: string;
  stripe: Pick<Stripe, "webhooks">;
  getWebhookSecret: () => string | undefined;
  processVerifiedEvent?: (event: Stripe.Event) => Promise<void>;
}

/**
 * Each Stripe Dashboard endpoint has its own signing secret. Routes read an
 * endpoint-specific variable first and fall back to the shared
 * STRIPE_WEBHOOK_SECRET. A fallback never weakens verification.
 */
export function endpointSecretFrom(specificVar: string, env: Record<string, string | undefined> = process.env) {
  return () => env[specificVar]?.trim() || env.STRIPE_WEBHOOK_SECRET;
}

export function isValidWebhookSecret(secret: string | undefined): secret is string {
  return typeof secret === "string" && /^whsec_\S+$/.test(secret.trim());
}

export function createStripeWebhookHandler(opts: StripeWebhookHandlerOptions): RequestHandler {
  const tag = `[stripe-webhook:${opts.endpoint}]`;
  return async (req: Request, res) => {
    const secret = opts.getWebhookSecret();
    if (!isValidWebhookSecret(secret)) {
      console.error(`${tag} signing secret missing or not a whsec_ value; rejecting`);
      return res.status(500).json({ error: "Webhook endpoint not configured" });
    }

    const sig = req.headers["stripe-signature"];
    if (typeof sig !== "string" || !sig) {
      return res.status(400).json({ error: "Missing Stripe-Signature header" });
    }

    let event: Stripe.Event;
    try {
      event = opts.stripe.webhooks.constructEvent(getStripeWebhookPayload(req), sig, secret.trim());
    } catch (err) {
      if (err instanceof MissingRawBodyError) {
        console.error(`${tag} ${err.message}`);
        return res.status(500).json({ error: "Webhook endpoint not configured" });
      }
      console.warn(`${tag} signature verification failed`);
      return res.status(400).json({ error: "Invalid signature" });
    }

    if (opts.processVerifiedEvent) {
      try {
        await opts.processVerifiedEvent(event);
      } catch {
        console.error(`${tag} verified event persistence failed; retry required`);
        return res.status(500).json({ error: "Webhook processing failed" });
      }
    }
    return res.status(200).json({ received: true, processed: Boolean(opts.processVerifiedEvent) });
  };
}
