import { eq, sql } from "drizzle-orm";
import { stripeEvents } from "../../shared/schema";
import type { LedgerTx, StripeWebhookLedger, SubscriptionState } from "./webhook-pipeline";

/**
 * Durable webhook ledger backed by the existing `stripe_events` table
 * (UNIQUE stripe_event_id). No schema change is needed.
 *
 * Row kinds, distinguished by the stripe_event_id prefix:
 *  - "<endpoint>:<evt_id>"         one row per processed event. Stripe sends
 *                                   the same event id to every subscribed
 *                                   endpoint; each endpoint processes it once.
 *  - "state:<domain>:<sub_id>"     one row per subscription: the snapshot
 *                                   watermark (occurred_at = DB time just
 *                                   before the snapshot was fetched from
 *                                   Stripe) plus domain state in payload.
 *                                   event_type = SUBSCRIPTION_STATE_TYPE.
 *
 * Nothing else in the app reads this table.
 */
export const SUBSCRIPTION_STATE_TYPE = "bookbridge.subscription_state";

export function ledgerKey(endpoint: string, eventId: string): string {
  return `${endpoint}:${eventId}`;
}

export function stateKey(domain: string, subscriptionId: string): string {
  return `state:${domain}:${subscriptionId}`;
}

function rowsOf(result: any): any[] {
  return Array.isArray(result) ? result : result?.rows ?? [];
}

function makeTx(tx: any): LedgerTx {
  return {
    db: tx,

    async lock(key) {
      // 64-bit key from the string; released automatically at commit/rollback.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${key}, 0))`);
    },

    async claim({ endpoint, event, subscriptionId, customerId }) {
      const inserted = await tx
        .insert(stripeEvents)
        .values({
          stripeEventId: ledgerKey(endpoint, event.id),
          eventType: event.type,
          customerId,
          subscriptionId,
          status: "processing",
          payload: (event.data?.object ?? {}) as any,
          occurredAt: new Date(event.created * 1000),
        })
        .onConflictDoNothing({ target: stripeEvents.stripeEventId })
        .returning({ id: stripeEvents.id });
      return inserted.length > 0;
    },

    async complete(endpoint, eventId, { status, userId, customerId }) {
      await tx
        .update(stripeEvents)
        .set({ status, userId, customerId })
        .where(eq(stripeEvents.stripeEventId, ledgerKey(endpoint, eventId)));
    },

    async getState(domain, subscriptionId): Promise<SubscriptionState | null> {
      const rows = await tx
        .select({ occurredAt: stripeEvents.occurredAt, status: stripeEvents.status, payload: stripeEvents.payload })
        .from(stripeEvents)
        .where(eq(stripeEvents.stripeEventId, stateKey(domain, subscriptionId)))
        .limit(1);
      if (!rows.length) return null;
      const payload = (rows[0].payload ?? {}) as any;
      return { snapshotAt: rows[0].occurredAt, status: rows[0].status ?? null, data: payload.data ?? {} };
    },

    async putState(domain, subscriptionId, { snapshotAt, status, customerId, data }) {
      const values = {
        stripeEventId: stateKey(domain, subscriptionId),
        eventType: SUBSCRIPTION_STATE_TYPE,
        customerId,
        subscriptionId,
        status,
        payload: { data } as any,
        occurredAt: snapshotAt,
      };
      await tx
        .insert(stripeEvents)
        .values(values)
        .onConflictDoUpdate({
          target: stripeEvents.stripeEventId,
          set: { customerId, status, payload: values.payload, occurredAt: snapshotAt, receivedAt: new Date() },
        });
    },
  };
}

// `db` is typed `any` in server/db.ts; keep the dependency injectable for tests.
export function createDbWebhookLedger(db: any): StripeWebhookLedger {
  return {
    async isCompleted(endpoint, eventId) {
      // Claim and completion commit together, so an existing row is complete.
      const rows = await db
        .select({ id: stripeEvents.id })
        .from(stripeEvents)
        .where(eq(stripeEvents.stripeEventId, ledgerKey(endpoint, eventId)))
        .limit(1);
      return rows.length > 0;
    },

    async now() {
      const result = await db.execute(sql`select (extract(epoch from clock_timestamp()) * 1000)::float8 as ms`);
      const ms = Number(rowsOf(result)[0]?.ms);
      if (!Number.isFinite(ms)) throw new Error("could not read database clock");
      return new Date(Math.floor(ms));
    },

    transaction(fn) {
      return db.transaction((tx: any) => fn(makeTx(tx)));
    },
  };
}
