import type { Request, Response } from "express";
import type Stripe from "stripe";
import { getStripeWebhookPayload } from "../stripe-webhook-payload";

export interface SubscriptionTierWebhookDeps {
  stripe: Pick<Stripe, "webhooks">;
  getWebhookSecret: () => string | undefined;
  storage: {
    getUserByStripeCustomerId(customerId: string): Promise<{ id: string } | undefined | null>;
    updateUserSubscription(userId: string, tier: string): Promise<unknown>;
  };
  getTierFromPriceId(priceId: string): string;
}

/**
 * POST /api/stripe-webhook — keeps a user's tier in sync with their Stripe
 * subscription. Behaviour is unchanged from the original inline handler;
 * the only fix is that the signature is now verified against the raw
 * request bytes instead of the JSON-parsed body.
 *
 * Idempotency: processing sets the tier from the subscription's current
 * state, so a duplicate delivery of the same event converges on the same
 * result.
 */
export function createSubscriptionTierWebhookHandler(deps: SubscriptionTierWebhookDeps) {
  return async (req: Request, res: Response) => {
    const sig = req.headers["stripe-signature"];
    let event: Stripe.Event;

    try {
      event = deps.stripe.webhooks.constructEvent(
        getStripeWebhookPayload(req),
        sig as string,
        deps.getWebhookSecret() as string,
      );
    } catch (err: any) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      switch (event.type) {
        case "customer.subscription.updated":
        case "customer.subscription.deleted": {
          const subscription = event.data.object as Stripe.Subscription;
          const customerId =
            typeof subscription.customer === "string"
              ? subscription.customer
              : subscription.customer.id;

          const user = await deps.storage.getUserByStripeCustomerId(customerId);
          if (user) {
            const newTier =
              subscription.status === "active"
                ? deps.getTierFromPriceId(subscription.items.data[0].price.id)
                : "free";
            await deps.storage.updateUserSubscription(user.id, newTier);
          }
          break;
        }

        case "invoice.payment_succeeded":
          break;

        case "invoice.payment_failed":
          break;
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  };
}
