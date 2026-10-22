import type { Request, Response } from "express";
import type Stripe from "stripe";
import { getStripeWebhookPayload, MissingRawBodyError } from "../stripe-webhook-payload";

/**
 * One verification + transactional processing pipeline shared by every
 * Stripe webhook route.
 *
 *   1. Signing secret must be configured and look like a Stripe endpoint
 *      secret (whsec_...). Otherwise 500: fail closed, nothing processed.
 *   2. Stripe-Signature must verify against the exact raw request bytes.
 *      Otherwise 400. Unverified events never go further.
 *   3. Endpoints without a ledger are acknowledge-only (200, no effects).
 *   4. Fast path: if this endpoint already completed the event, 200
 *      "duplicate" without opening a transaction.
 *   5. For events that change subscription-backed entitlements, the
 *      CURRENT subscription is read from Stripe (authoritative state)
 *      BEFORE any transaction or lock is taken. The database clock is read
 *      just before that request; that instant orders snapshots.
 *      A Stripe read failure -> 500, nothing written, Stripe retries.
 *   6. One database transaction:
 *        a. advisory lock per (endpoint, Stripe customer), so all events
 *           touching one customer's entitlements are applied one at a time
 *           (across processes and instances);
 *        b. claim: INSERT the ledger row; if the row already exists the
 *           event is a duplicate (a concurrent duplicate waits on the
 *           unique index until the first commits or rolls back);
 *        c. stale check: if a snapshot fetched later than ours has already
 *           been applied for this subscription, skip effects;
 *        d. apply side effects through the same transaction;
 *        e. store the new snapshot watermark and complete the ledger row.
 *      Any error rolls everything back (claim included) -> 500, so the
 *      retried delivery is processed from scratch.
 *   7. 200.
 */

export type WebhookEffectResult = {
  customerId?: string | null;
  userId?: string | null;
  /** Outcome recorded on the ledger row. */
  status?: string | null;
  /** Per-subscription state persisted with the snapshot watermark. */
  stateData?: Record<string, unknown>;
};

export interface SubscriptionState {
  snapshotAt: Date;
  status: string | null;
  data: Record<string, unknown>;
}

export interface LedgerEntry {
  endpoint: string;
  event: Stripe.Event;
  subscriptionId: string | null;
  customerId: string | null;
}

/** Operations available inside one ledger transaction. */
export interface LedgerTx {
  /** Transaction handle for side-effect writes (drizzle tx in production). */
  db: any;
  /** Transaction-scoped exclusive lock; released on commit/rollback. */
  lock(key: string): Promise<void>;
  /** Insert the ledger row. false = already claimed (duplicate). */
  claim(entry: LedgerEntry): Promise<boolean>;
  complete(
    endpoint: string,
    eventId: string,
    fields: { status: string | null; userId: string | null; customerId: string | null },
  ): Promise<void>;
  getState(domain: string, subscriptionId: string): Promise<SubscriptionState | null>;
  putState(
    domain: string,
    subscriptionId: string,
    state: SubscriptionState & { customerId: string | null },
  ): Promise<void>;
}

export interface StripeWebhookLedger {
  isCompleted(endpoint: string, eventId: string): Promise<boolean>;
  /** Database clock; one clock for every app instance. */
  now(): Promise<Date>;
  transaction<T>(fn: (tx: LedgerTx) => Promise<T>): Promise<T>;
}

export interface SubscriptionEffects {
  /** The subscription whose entitlements this event affects, or null. */
  idFor(event: Stripe.Event): string | null;
  /** Authoritative current state from Stripe (called outside any transaction). */
  fetch(subscriptionId: string, event: Stripe.Event): Promise<Stripe.Subscription>;
  /** Apply that state, inside the transaction and under the customer lock. */
  apply(ctx: {
    tx: LedgerTx;
    event: Stripe.Event | null;
    subscription: Stripe.Subscription;
    state: SubscriptionState | null;
  }): Promise<WebhookEffectResult | void>;
}

export interface StripeWebhookHandlerOptions {
  /** Short stable name: logs, ledger namespace and lock/state domain. */
  endpoint: string;
  stripe: Pick<Stripe, "webhooks">;
  getWebhookSecret: () => string | undefined;
  /** Durable store. Omit for acknowledge-only endpoints (no side effects). */
  ledger?: StripeWebhookLedger;
  subscription?: SubscriptionEffects;
  /** Extra fields merged into the 200 response body. */
  responseExtras?: (event: Stripe.Event) => Record<string, unknown>;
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

export function idOf(ref: unknown): string | null {
  if (typeof ref === "string") return ref;
  if (ref && typeof (ref as any).id === "string") return (ref as any).id;
  return null;
}

/** Subscription an event is about, including invoice events. */
export function relatedSubscriptionId(event: Stripe.Event): string | null {
  const obj = event.data?.object as any;
  if (!obj) return null;
  if (event.type.startsWith("customer.subscription.")) return typeof obj.id === "string" ? obj.id : null;
  return (
    idOf(obj.subscription) ??
    idOf(obj.parent?.subscription_details?.subscription) ??
    null
  );
}

export function customerIdOf(obj: unknown): string | null {
  return idOf((obj as any)?.customer);
}

export function subscriptionLockKey(domain: string, subscription: Pick<Stripe.Subscription, "id" | "customer">): string {
  const customer = customerIdOf(subscription);
  return customer ? `${domain}:customer:${customer}` : `${domain}:subscription:${subscription.id}`;
}

export class SubscriptionUnavailableError extends Error {
  constructor(subscriptionId: string) {
    super(`Stripe subscription ${subscriptionId} could not be retrieved`);
    this.name = "SubscriptionUnavailableError";
  }
}

function isMissingResource(err: any): boolean {
  return err?.code === "resource_missing" || err?.statusCode === 404 || err?.raw?.code === "resource_missing";
}

/**
 * Current subscription from Stripe. Canceled subscriptions remain
 * retrievable. If the object no longer exists at all, a signed
 * customer.subscription.deleted event for that same subscription is terminal
 * and its payload is used as "canceled"; any other missing subscription is
 * an error (Stripe retries; usually a key/account mismatch).
 */
export async function fetchAuthoritativeSubscription(
  stripe: Pick<Stripe, "subscriptions">,
  subscriptionId: string,
  event: Stripe.Event | null,
): Promise<Stripe.Subscription> {
  try {
    return await stripe.subscriptions.retrieve(subscriptionId);
  } catch (err: any) {
    if (isMissingResource(err)) {
      const obj = event?.data?.object as any;
      if (event?.type === "customer.subscription.deleted" && obj?.id === subscriptionId) {
        return { ...obj, status: "canceled" } as Stripe.Subscription;
      }
      throw new SubscriptionUnavailableError(subscriptionId);
    }
    throw err;
  }
}

/**
 * Apply an authoritative snapshot inside an open, locked transaction.
 * Skips (stale) if a snapshot fetched later has already been applied.
 * Shared by webhooks and by checkout paths that just changed a subscription.
 */
export async function applySubscriptionSnapshot(
  tx: LedgerTx,
  args: {
    domain: string;
    subscription: Stripe.Subscription;
    snapshotAt: Date;
    apply: (state: SubscriptionState | null) => Promise<WebhookEffectResult | void>;
  },
): Promise<{ stale: boolean; result: WebhookEffectResult | void }> {
  const { domain, subscription, snapshotAt } = args;
  const state = await tx.getState(domain, subscription.id);
  if (state && state.snapshotAt.getTime() > snapshotAt.getTime()) {
    return { stale: true, result: undefined };
  }
  const result = await args.apply(state);
  await tx.putState(domain, subscription.id, {
    snapshotAt,
    status: subscription.status ?? null,
    customerId: customerIdOf(subscription),
    data: (result && result.stateData) ?? state?.data ?? {},
  });
  return { stale: false, result };
}

export function createStripeWebhookHandler(opts: StripeWebhookHandlerOptions) {
  const tag = `[stripe-webhook:${opts.endpoint}]`;
  if (opts.subscription && !opts.ledger) {
    throw new Error(`${tag} subscription effects require a ledger`);
  }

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
    const ledger = opts.ledger;
    if (!ledger) return res.json({ received: true, ...extras() });

    try {
      if (await ledger.isCompleted(opts.endpoint, event.id)) {
        console.log(`${tag} duplicate ${event.id} (${event.type}) acknowledged without reprocessing`);
        return res.json({ received: true, duplicate: true, ...extras() });
      }

      // Outside any transaction: no lock or connection is held while
      // waiting on Stripe.
      const effects = opts.subscription;
      const subId = effects?.idFor(event) ?? null;
      let snapshot: Stripe.Subscription | null = null;
      let snapshotAt: Date | null = null;
      if (effects && subId) {
        snapshotAt = await ledger.now();
        snapshot = await effects.fetch(subId, event);
      }

      const outcome = await ledger.transaction(async (tx) => {
        if (snapshot) await tx.lock(subscriptionLockKey(opts.endpoint, snapshot));

        const claimed = await tx.claim({
          endpoint: opts.endpoint,
          event,
          subscriptionId: relatedSubscriptionId(event),
          customerId: customerIdOf(event.data?.object),
        });
        if (!claimed) return { duplicate: true, stale: false };

        let status: string | null = "acknowledged";
        let userId: string | null = null;
        let customerId: string | null = customerIdOf(event.data?.object);
        let stale = false;

        if (effects && snapshot && snapshotAt) {
          const snap = snapshot;
          const r = await applySubscriptionSnapshot(tx, {
            domain: opts.endpoint,
            subscription: snap,
            snapshotAt,
            apply: (state) => effects.apply({ tx, event, subscription: snap, state }),
          });
          stale = r.stale;
          status = stale ? "stale_skipped" : (r.result && r.result.status) ?? snap.status ?? null;
          userId = (r.result && r.result.userId) ?? null;
          customerId = (r.result && r.result.customerId) ?? customerIdOf(snap) ?? customerId;
        }

        await tx.complete(opts.endpoint, event.id, { status, userId, customerId });
        return { duplicate: false, stale };
      });

      if (outcome.duplicate) {
        console.log(`${tag} duplicate ${event.id} (${event.type}) claimed concurrently; acknowledged`);
        return res.json({ received: true, duplicate: true, ...extras() });
      }
      if (outcome.stale) {
        console.log(`${tag} ${event.id} (${event.type}): a newer snapshot of ${subId} was already applied`);
      }
      return res.json({ received: true, ...(outcome.stale ? { stale: true } : {}), ...extras() });
    } catch (err: any) {
      console.error(`${tag} processing failed for ${event.id} (${event.type}); rolled back, not acknowledged:`, err?.message ?? err);
      return res.status(500).json({ error: "Webhook processing failed", code: "PROCESSING_ERROR" });
    }
  };
}
