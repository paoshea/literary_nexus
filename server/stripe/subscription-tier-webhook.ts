import type Stripe from "stripe";
import { createStripeWebhookHandler, type StripeWebhookLedger } from "./webhook-pipeline";

export interface SubscriptionTierWebhookDeps {
  stripe: Pick<Stripe, "webhooks">;
  getWebhookSecret: () => string | undefined;
  ledger: StripeWebhookLedger;
  storage: {
    getUserByStripeCustomerId(customerId: string): Promise<{ id: string } | undefined | null>;
    updateUserSubscription(userId: string, tier: string): Promise<unknown>;
  };
  getTierFromPriceId(priceId: string): string;
}

export const SUBSCRIPTION_TIER_ENDPOINT = "tier-sync";

/**
 * POST /api/stripe-webhook — keeps a user's tier in sync with their Stripe
 * subscription. The tier mapping is unchanged from the original inline
 * handler (active → tier for the first price, anything else → free).
 *
 * Hardening (via the shared pipeline): raw-body signature verification,
 * fail-closed secret check, durable per-event idempotency, out-of-order
 * protection per subscription, and failures are never acknowledged.
 * Event types other than customer.subscription.updated/deleted are
 * recorded and acknowledged without changing entitlements.
 */
export function createSubscriptionTierWebhookHandler(deps: SubscriptionTierWebhookDeps) {
  return createStripeWebhookHandler({
    endpoint: SUBSCRIPTION_TIER_ENDPOINT,
    stripe: deps.stripe,
    getWebhookSecret: deps.getWebhookSecret,
    ledger: deps.ledger,
    async process(event) {
      if (event.type !== "customer.subscription.updated" && event.type !== "customer.subscription.deleted") {
        return;
      }
      const subscription = event.data.object as Stripe.Subscription;
      const customerId =
        typeof subscription.customer === "string" ? subscription.customer : subscription.customer?.id;
      if (!customerId) return { status: subscription.status };

      const user = await deps.storage.getUserByStripeCustomerId(customerId);
      if (!user) return { customerId, status: subscription.status };

      let newTier = "free";
      if (subscription.status === "active") {
        const priceId = subscription.items?.data?.[0]?.price?.id;
        // Never guess an entitlement; fail so Stripe retries and it surfaces in logs.
        if (!priceId) throw new Error(`active subscription ${subscription.id} has no price`);
        newTier = deps.getTierFromPriceId(priceId);
      }
      await deps.storage.updateUserSubscription(user.id, newTier);
      return { customerId, userId: user.id, status: subscription.status };
    },
  });
}
