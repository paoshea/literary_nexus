import type { Request, Response } from "express";
import type Stripe from "stripe";
import { getStripeWebhookPayload, MissingRawBodyError } from "../stripe-webhook-payload";

/**
 * One verification + idempotency pipeline shared by every Stripe webhook
 * route. Order of operations:
 *
 *   1. Signing secret must be configured and look like a Stripe endpoint
 *      secret (whsec_...). Otherwise 500 — fail closed, nothing processed.
 *      (500, not 400, so Stripe keeps retrying until config is fixed.)
 *   2. Stripe-Signature header must be present, and constructEvent must
 *      succeed against the exact raw request bytes. Otherwise 400.
 *   3. If a ledger is supplied and this endpoint already recorded the
 *      event id, respond 200 without re-running side effects.
 *   4. For customer.subscription.* events, if the ledger has already
 *      recorded a strictly newer event for the same subscription, the
 *      side effects are skipped (stale delivery), but the event is still
 *      recorded and acknowledged.
 *   5. Run side effects. If they throw → 500, nothing recorded, so Stripe
 *      retries.
 *   6. Record the event in the ledger. If that fails → 500 so Stripe
 *      retries; side effects must therefore be idempotent "set state"
 *      writes (they are for every handler using this pipeline).
 *   7. 200.
 *
 * Unverified events never reach step 5.
 */

export type WebhookEffectResult = {
  customerId?: string | null;
  userId?: string | null;
  status?: string | null;
};

export interface StripeWebhookLedger {
  hasProcessed(endpoint: string, eventId: string): Promise<boolean>;
  hasNewerSubscriptionEvent(endpoint: string, subscriptionId: string, createdAt: Date): Promise<boolean>;
  record(entry: {
    endpoint: string;
    event: Stripe.Event;
    subscriptionId: string | null;
    customerId: string | null;
    userId: string | null;
    status: string | null;
  }): Promise<void>;
}

export interface StripeWebhookHandlerOptions {
  /** Short stable name, used for logs and as the ledger namespace. */
  endpoint: string;
  stripe: Pick<Stripe, "webhooks">;
  getWebhookSecret: () => string | undefined;
  /** Durable idempotency/ordering store. Omit only for handlers with no side effects. */
  ledger?: StripeWebhookLedger;
  /** Side effects for a verified, non-duplicate, non-stale event. */
  process?: (event: Stripe.Event) => Promise<WebhookEffectResult | void>;
  /** Extra fields merged into the 200 response body. */
  responseExtras?: (event: Stripe.Event) => Record<string, unknown>;
}

/**
 * Each Stripe Dashboard endpoint has its own signing secret. Routes read an
 * endpoint-specific variable first and fall back to the shared
 * STRIPE_WEBHOOK_SECRET (the only one configured today). A fallback never
 * weakens verification: a valid HMAC from that secret is still required.
 */
export function endpointSecretFrom(specificVar: string, env: Record<string, string | undefined> = process.env) {
  return () => env[specificVar]?.trim() || env.STRIPE_WEBHOOK_SECRET;
}

export function isValidWebhookSecret(secret: string | undefined): secret is string {
  return typeof secret === "string" && /^whsec_\S+$/.test(secret.trim());
}

/** Subscription id an event is "about", used for out-of-order protection. */
export function subscriptionIdForOrdering(event: Stripe.Event): string | null {
  if (!event.type.startsWith("customer.subscription.")) return null;
  const obj = event.data?.object as { id?: unknown } | undefined;
  return typeof obj?.id === "string" ? obj.id : null;
}

function relatedSubscriptionId(event: Stripe.Event): string | null {
  const direct = subscriptionIdForOrdering(event);
  if (direct) return direct;
  const sub = (event.data?.object as any)?.subscription;
  if (typeof sub === "string") return sub;
  if (sub && typeof sub.id === "string") return sub.id;
  return null;
}

function customerIdOf(event: Stripe.Event): string | null {
  const c = (event.data?.object as any)?.customer;
  if (typeof c === "string") return c;
  if (c && typeof c.id === "string") return c.id;
  return null;
}

export function createStripeWebhookHandler(opts: StripeWebhookHandlerOptions) {
  const tag = `[stripe-webhook:${opts.endpoint}]`;

  return async (req: Request, res: Response) => {
    const secret = opts.getWebhookSecret();
    if (!isValidWebhookSecret(secret)) {
      console.error(`${tag} signing secret missing or malformed; rejecting (fail closed)`);
      return res.status(500).json({ error: "Webhook not configured", code: "SECRET_NOT_CONFIGURED" });
    }

    const sig = req.headers["stripe-signature"];
    if (typeof sig !== "string" || !sig.trim()) {
      return res.status(400).json({ error: "Missing Stripe-Signature header", code: "SIGNATURE_MISSING" });
    }

    let event: Stripe.Event;
    try {
      event = opts.stripe.webhooks.constructEvent(getStripeWebhookPayload(req), sig, secret.trim());
    } catch (err: any) {
      const code = err instanceof MissingRawBodyError ? "RAW_BODY_MISSING" : "SIGNATURE_INVALID";
      console.warn(`${tag} rejected: ${code}: ${err?.message}`);
      return res.status(400).json({ error: "Webhook signature verification failed", code });
    }

    const extras = () => (opts.responseExtras ? opts.responseExtras(event) : {});

    try {
      if (opts.ledger && (await opts.ledger.hasProcessed(opts.endpoint, event.id))) {
        console.log(`${tag} duplicate ${event.id} (${event.type}) acknowledged without reprocessing`);
        return res.json({ received: true, duplicate: true, ...extras() });
      }

      const orderingSubId = subscriptionIdForOrdering(event);
      const createdAt = new Date(event.created * 1000);
      let stale = false;
      if (opts.ledger && orderingSubId) {
        stale = await opts.ledger.hasNewerSubscriptionEvent(opts.endpoint, orderingSubId, createdAt);
      }

      let result: WebhookEffectResult | void = undefined;
      if (stale) {
        console.log(`${tag} stale ${event.id} (${event.type}) for ${orderingSubId}; newer state already applied`);
      } else if (opts.process) {
        result = await opts.process(event);
      }

      if (opts.ledger) {
        await opts.ledger.record({
          endpoint: opts.endpoint,
          event,
          subscriptionId: relatedSubscriptionId(event),
          customerId: result?.customerId ?? customerIdOf(event),
          userId: result?.userId ?? null,
          status: stale ? "stale_skipped" : result?.status ?? null,
        });
      }

      return res.json({ received: true, ...(stale ? { stale: true } : {}), ...extras() });
    } catch (err: any) {
      console.error(`${tag} processing failed for ${event.id} (${event.type}); not acknowledged:`, err?.message ?? err);
      return res.status(500).json({ error: "Webhook processing failed", code: "PROCESSING_ERROR" });
    }
  };
}
