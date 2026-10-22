import { and, eq, gt, like } from "drizzle-orm";
import { stripeEvents } from "../../shared/schema";
import type { StripeWebhookLedger } from "./webhook-pipeline";

/**
 * Durable webhook ledger backed by the existing `stripe_events` table
 * (unique on stripe_event_id). No schema change is needed.
 *
 * Rows are namespaced per endpoint ("<endpoint>:<evt_id>") because Stripe
 * delivers the same event id to every endpoint subscribed to it, and each
 * endpoint must process it once. Nothing else in the app reads this table.
 */
export function ledgerKey(endpoint: string, eventId: string): string {
  return `${endpoint}:${eventId}`;
}

// `db` is typed `any` in server/db.ts; keep the dependency injectable for tests.
export function createDbWebhookLedger(db: any): StripeWebhookLedger {
  return {
    async hasProcessed(endpoint, eventId) {
      const rows = await db
        .select({ id: stripeEvents.id })
        .from(stripeEvents)
        .where(eq(stripeEvents.stripeEventId, ledgerKey(endpoint, eventId)))
        .limit(1);
      return rows.length > 0;
    },

    async hasNewerSubscriptionEvent(endpoint, subscriptionId, createdAt) {
      const rows = await db
        .select({ id: stripeEvents.id })
        .from(stripeEvents)
        .where(
          and(
            eq(stripeEvents.subscriptionId, subscriptionId),
            like(stripeEvents.stripeEventId, `${endpoint}:%`),
            like(stripeEvents.eventType, "customer.subscription.%"),
            gt(stripeEvents.occurredAt, createdAt),
          ),
        )
        .limit(1);
      return rows.length > 0;
    },

    async record({ endpoint, event, subscriptionId, customerId, userId, status }) {
      await db
        .insert(stripeEvents)
        .values({
          stripeEventId: ledgerKey(endpoint, event.id),
          eventType: event.type,
          customerId,
          userId,
          subscriptionId,
          status,
          payload: event.data.object as any,
          occurredAt: new Date(event.created * 1000),
        })
        .onConflictDoNothing();
    },
  };
}
