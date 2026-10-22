import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { users } from "../../shared/schema";
import {
  applySubscriptionSnapshot,
  createStripeWebhookHandler,
  customerIdOf,
  fetchAuthoritativeSubscription,
  subscriptionLockKey,
  type LedgerTx,
  type StripeWebhookLedger,
  type SubscriptionState,
  type WebhookEffectResult,
} from "./webhook-pipeline";
import { loadPriceConfig, PriceConfigError, resolvePrice, TIER_RANK, type PaidTier, type PriceConfig } from "./price-config";

/**
 * User tier sync from Stripe subscriptions (POST /api/stripe-webhook and
 * checkout paths that change a subscription synchronously).
 *
 * Entitlement rules, applied to Stripe's CURRENT subscription state:
 *
 *  Link     The subscription's customer must belong to exactly one user,
 *           and that user's stripe_subscription_id must equal the
 *           subscription (or be empty with metadata.userId naming the user;
 *           the link is then recorded). Otherwise: no change.
 *  Protect  Lifetime, founding-member and platform-owner users, and any tier
 *           outside free/reader/author/self_publisher/publisher, are never
 *           changed by Stripe.
 *  Grant    status "active": the price must map to exactly one tier through
 *           the STRIPE_PRICE_* configuration, else the event fails (retryable)
 *           and nothing changes. The tier is applied if Stripe already owns
 *           the user's tier (see below) or the purchase is an upgrade over
 *           the current tier. A higher existing tier is never lowered.
 *  Revoke   any other status: only a tier that THIS subscription applied, and
 *           that nobody changed since, is reverted, to the tier the user had
 *           before (baseline), not blindly to "free".
 *
 * "Owned" is tracked per subscription in the ledger state row:
 * { userId, lastAppliedTier, baselineTier }.
 */

export const SUBSCRIPTION_TIER_ENDPOINT = "tier-sync";
const ENTITLED_STATUSES = new Set(["active"]);
const TIER_EVENTS = new Set(["customer.subscription.updated", "customer.subscription.deleted"]);

export interface TierUserRecord {
  id: string;
  subscriptionTier: string | null;
  stripeSubscriptionId: string | null;
  lifetimeMembership: boolean | null;
  isFoundingMember: boolean | null;
  isFoundingAuthor: boolean | null;
  isFoundingReader: boolean | null;
  platformRole: string | null;
}

export interface TierStore {
  /** All users with this Stripe customer id (more than one = ambiguous). */
  findUsersByCustomerId(db: any, customerId: string): Promise<TierUserRecord[]>;
  updateUser(db: any, userId: string, patch: { subscriptionTier?: string; stripeSubscriptionId?: string }): Promise<void>;
}

export interface TierStateData {
  userId: string | null;
  lastAppliedTier: string | null;
  baselineTier: string | null;
}

export type TierDecision =
  | { action: "none"; reason: string; userId: string | null; nextData: TierStateData }
  | {
      action: "set";
      reason: string;
      userId: string;
      tier: string;
      linkSubscription: boolean;
      nextData: TierStateData;
    };

function readState(data: Record<string, unknown> | undefined | null): TierStateData {
  const d = (data ?? {}) as any;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  return { userId: str(d.userId), lastAppliedTier: str(d.lastAppliedTier), baselineTier: str(d.baselineTier) };
}

export function isProtectedUser(user: TierUserRecord): boolean {
  const tier = user.subscriptionTier ?? "free";
  return Boolean(
    user.lifetimeMembership ||
      user.isFoundingMember ||
      user.isFoundingAuthor ||
      user.isFoundingReader ||
      user.platformRole === "platform_owner" ||
      !(tier in TIER_RANK),
  );
}

/** Tier granted by an active subscription. Throws on unknown/ambiguous prices. */
export function tierForSubscription(subscription: Stripe.Subscription, config: PriceConfig): PaidTier {
  const items = subscription.items?.data ?? [];
  if (items.length === 0) {
    throw new PriceConfigError("UNKNOWN_PRICE", `active subscription ${subscription.id} has no price`);
  }
  const tiers = new Set<PaidTier>();
  for (const item of items) {
    const slot = resolvePrice(item.price?.id, config);
    if (!slot) {
      throw new PriceConfigError(
        "UNKNOWN_PRICE",
        `subscription ${subscription.id} uses a price that is not in the STRIPE_PRICE_* mapping`,
      );
    }
    tiers.add(slot.tier);
  }
  if (tiers.size !== 1) {
    throw new PriceConfigError("UNKNOWN_PRICE", `subscription ${subscription.id} maps to more than one tier`);
  }
  return [...tiers][0];
}

/** Pure entitlement decision; see the module comment for the rules. */
export function decideTierChange(args: {
  candidates: TierUserRecord[];
  subscription: Stripe.Subscription;
  stateData: Record<string, unknown> | null | undefined;
  config: PriceConfig;
}): TierDecision {
  const { candidates, subscription, config } = args;
  const prev = readState(args.stateData);
  const none = (reason: string, userId: string | null = null, nextData = prev): TierDecision => ({
    action: "none",
    reason,
    userId,
    nextData,
  });

  if (candidates.length === 0) return none("no_user_for_customer");
  if (candidates.length > 1) return none("customer_matches_multiple_users");
  const user = candidates[0];

  const linkedById = user.stripeSubscriptionId === subscription.id;
  const linkedByMetadata = !user.stripeSubscriptionId && subscription.metadata?.userId === user.id;
  if (!linkedById && !linkedByMetadata) return none("subscription_not_linked_to_user", user.id);
  if (isProtectedUser(user)) return none("protected_entitlement", user.id);

  const current = user.subscriptionTier ?? "free";
  const owned = prev.userId === user.id && prev.lastAppliedTier !== null && current === prev.lastAppliedTier;

  const set = (tier: string, reason: string, nextData: TierStateData): TierDecision => ({
    action: "set",
    reason,
    userId: user.id,
    tier,
    linkSubscription: linkedByMetadata,
    nextData,
  });

  if (ENTITLED_STATUSES.has(subscription.status)) {
    const target = tierForSubscription(subscription, config);
    if (owned) {
      if (current === target) return none("unchanged", user.id);
      return set(target, "plan_changed", { userId: user.id, lastAppliedTier: target, baselineTier: prev.baselineTier });
    }
    if (current === target) return none("already_at_tier", user.id);
    if (TIER_RANK[target] > TIER_RANK[current]) {
      return set(target, "granted", { userId: user.id, lastAppliedTier: target, baselineTier: current });
    }
    return none("higher_existing_entitlement_preserved", user.id);
  }

  if (owned) {
    return set(prev.baselineTier ?? "free", "revoked", { userId: user.id, lastAppliedTier: null, baselineTier: null });
  }
  return none("not_stripe_managed", user.id);
}

/** Apply a subscription snapshot to its user, inside an open transaction. */
export async function applyTierFromSubscription(
  tx: LedgerTx,
  store: TierStore,
  subscription: Stripe.Subscription,
  state: SubscriptionState | null,
  config: PriceConfig,
): Promise<WebhookEffectResult & { decision: TierDecision }> {
  const customerId = customerIdOf(subscription);
  const candidates = customerId ? await store.findUsersByCustomerId(tx.db, customerId) : [];
  const decision = decideTierChange({ candidates, subscription, stateData: state?.data, config });
  if (decision.action === "set") {
    await store.updateUser(tx.db, decision.userId, {
      subscriptionTier: decision.tier,
      ...(decision.linkSubscription ? { stripeSubscriptionId: subscription.id } : {}),
    });
  }
  return {
    decision,
    customerId,
    userId: decision.userId,
    status: decision.reason,
    stateData: decision.nextData as unknown as Record<string, unknown>,
  };
}

export function createDbTierStore(): TierStore {
  return {
    async findUsersByCustomerId(db, customerId) {
      return db
        .select({
          id: users.id,
          subscriptionTier: users.subscriptionTier,
          stripeSubscriptionId: users.stripeSubscriptionId,
          lifetimeMembership: users.lifetimeMembership,
          isFoundingMember: users.isFoundingMember,
          isFoundingAuthor: users.isFoundingAuthor,
          isFoundingReader: users.isFoundingReader,
          platformRole: users.platformRole,
        })
        .from(users)
        .where(eq(users.stripeCustomerId, customerId))
        .limit(2);
    },
    async updateUser(db, userId, patch) {
      await db
        .update(users)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(users.id, userId));
    },
  };
}

export interface SubscriptionTierWebhookDeps {
  stripe: Pick<Stripe, "webhooks" | "subscriptions">;
  getWebhookSecret: () => string | undefined;
  ledger: StripeWebhookLedger;
  store: TierStore;
  getPriceConfig?: () => PriceConfig;
}

export function createSubscriptionTierWebhookHandler(deps: SubscriptionTierWebhookDeps) {
  const getConfig = deps.getPriceConfig ?? (() => loadPriceConfig());
  return createStripeWebhookHandler({
    endpoint: SUBSCRIPTION_TIER_ENDPOINT,
    stripe: deps.stripe,
    getWebhookSecret: deps.getWebhookSecret,
    ledger: deps.ledger,
    subscription: {
      idFor(event) {
        if (!TIER_EVENTS.has(event.type)) return null;
        const id = (event.data?.object as any)?.id;
        return typeof id === "string" ? id : null;
      },
      fetch: (subscriptionId, event) => fetchAuthoritativeSubscription(deps.stripe, subscriptionId, event),
      apply: ({ tx, subscription, state }) =>
        applyTierFromSubscription(tx, deps.store, subscription, state, getConfig()),
    },
  });
}

/**
 * For checkout paths that just created/changed a subscription and want the
 * tier applied immediately. Same rules, lock and watermark as the webhook,
 * so whichever runs second with an older snapshot is a no-op.
 * `snapshotAt` must be ledger.now() read BEFORE the Stripe call that
 * returned `subscription`.
 */
export function createTierSync(deps: { ledger: StripeWebhookLedger; store: TierStore; getPriceConfig?: () => PriceConfig }) {
  const getConfig = deps.getPriceConfig ?? (() => loadPriceConfig());
  return {
    now: () => deps.ledger.now(),
    async applySnapshot(subscription: Stripe.Subscription, snapshotAt: Date) {
      return deps.ledger.transaction(async (tx) => {
        await tx.lock(subscriptionLockKey(SUBSCRIPTION_TIER_ENDPOINT, subscription));
        let decision: TierDecision | null = null;
        const r = await applySubscriptionSnapshot(tx, {
          domain: SUBSCRIPTION_TIER_ENDPOINT,
          subscription,
          snapshotAt,
          apply: async (state) => {
            const res = await applyTierFromSubscription(tx, deps.store, subscription, state, getConfig());
            decision = res.decision;
            return res;
          },
        });
        return { stale: r.stale, decision: decision as TierDecision | null };
      });
    },
  };
}
