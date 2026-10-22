import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { organizations } from "../../shared/schema";
import {
  createStripeWebhookHandler,
  customerIdOf,
  fetchAuthoritativeSubscription,
  relatedSubscriptionId,
  type StripeWebhookLedger,
  type WebhookEffectResult,
} from "./webhook-pipeline";

/**
 * Organization billing sync (POST /api/organizations/billing/webhook).
 *
 * Previous behaviour, preserved: an organization's subscription_status
 * follows its Stripe subscription; when the subscription is canceled the
 * organization drops to the "starter" tier.
 *
 * Hardening: the status now comes from Stripe's current subscription (not
 * the event payload, and not inferred from invoice events), and the
 * organization must be positively linked: metadata.organizationId names an
 * existing organization whose stripe_subscription_id IS this subscription.
 */

export const ORG_BILLING_ENDPOINT = "org-billing";
const ORG_EVENTS = new Set([
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.payment_succeeded",
  "invoice.payment_failed",
]);

export interface OrgRecord {
  id: number;
  stripeSubscriptionId: string | null;
  subscriptionStatus: string | null;
  subscriptionTier: string | null;
}

export interface OrgStore {
  findOrganization(db: any, id: number): Promise<OrgRecord | null>;
  updateOrganization(db: any, id: number, patch: { subscriptionStatus?: string; subscriptionTier?: string }): Promise<void>;
}

export function createDbOrgStore(): OrgStore {
  return {
    async findOrganization(db, id) {
      const rows = await db
        .select({
          id: organizations.id,
          stripeSubscriptionId: organizations.stripeSubscriptionId,
          subscriptionStatus: organizations.subscriptionStatus,
          subscriptionTier: organizations.subscriptionTier,
        })
        .from(organizations)
        .where(eq(organizations.id, id))
        .limit(1);
      return rows[0] ?? null;
    },
    async updateOrganization(db, id, patch) {
      await db
        .update(organizations)
        .set({ ...patch, updatedAt: new Date() })
        .where(eq(organizations.id, id));
    },
  };
}

export async function applyOrgBilling(db: any, store: OrgStore, subscription: Stripe.Subscription): Promise<WebhookEffectResult> {
  const customerId = customerIdOf(subscription);
  const orgId = Number.parseInt(String(subscription.metadata?.organizationId ?? ""), 10);
  if (!Number.isInteger(orgId) || orgId <= 0) return { customerId, status: "no_organization_metadata" };

  const org = await store.findOrganization(db, orgId);
  if (!org) return { customerId, status: "organization_not_found" };
  if (org.stripeSubscriptionId !== subscription.id) return { customerId, status: "subscription_not_linked_to_organization" };

  const patch: { subscriptionStatus: string; subscriptionTier?: string } = { subscriptionStatus: subscription.status };
  if (subscription.status === "canceled") patch.subscriptionTier = "starter";
  if (org.subscriptionStatus === patch.subscriptionStatus && (!patch.subscriptionTier || org.subscriptionTier === patch.subscriptionTier)) {
    return { customerId, status: "unchanged" };
  }
  await store.updateOrganization(db, orgId, patch);
  return { customerId, status: `org_${subscription.status}` };
}

export function createOrgBillingWebhookHandler(deps: {
  stripe: Pick<Stripe, "webhooks" | "subscriptions">;
  getWebhookSecret: () => string | undefined;
  ledger: StripeWebhookLedger;
  store: OrgStore;
}) {
  return createStripeWebhookHandler({
    endpoint: ORG_BILLING_ENDPOINT,
    stripe: deps.stripe,
    getWebhookSecret: deps.getWebhookSecret,
    ledger: deps.ledger,
    subscription: {
      idFor: (event) => (ORG_EVENTS.has(event.type) ? relatedSubscriptionId(event) : null),
      fetch: (subscriptionId, event) => fetchAuthoritativeSubscription(deps.stripe, subscriptionId, event),
      apply: ({ tx, subscription }) => applyOrgBilling(tx.db, deps.store, subscription),
    },
    responseExtras: (event) => ({ eventId: event.id, eventType: event.type }),
  });
}
