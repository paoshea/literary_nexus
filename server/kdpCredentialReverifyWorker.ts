import { db } from "./db";
import { distributionPartnerCredentials } from "../shared/schema";
import { and, desc, eq, inArray } from "drizzle-orm";
import { decryptSecret, isEncryptedSecret } from "./secrets-vault";
import {
  isAmazonKdpBridgeConfigured,
  verifyAmazonKdpCredentials,
} from "./distributionPartners";
import { storage } from "./storage";

const DEFAULT_INTERVAL_MS = Number(
  process.env.KDP_CREDENTIAL_REVERIFY_INTERVAL_MS || 24 * 60 * 60 * 1000,
);

export type KdpCredentialReverifyOutcome =
  | "ok"
  | "needs_reconnect"
  | "transient_error"
  | "skipped";

export interface KdpCredentialReverifyResult {
  rowId: number;
  userId: string;
  outcome: KdpCredentialReverifyOutcome;
  status: string;
  message?: string;
  accountDisplayName?: string | null;
  lastVerifiedAt?: string;
  authFailure?: boolean;
}

export interface ReverifyBatchSummary {
  checked: number;
  ok: number;
  needsReconnect: number;
  transientErrors: number;
  skipped: number;
  results: KdpCredentialReverifyResult[];
}

interface CredentialRow {
  id: number;
  userId: string;
  status: string;
  credentials: any;
  metadata: any;
}

function decryptCreds(row: CredentialRow): Record<string, any> {
  const raw = isEncryptedSecret(row.credentials)
    ? decryptSecret<Record<string, any>>(row.credentials as any)
    : (row.credentials as Record<string, any>);
  return raw || {};
}

async function notifyAuthorNeedsReconnect(args: {
  userId: string;
  reason: string;
  accountDisplayName?: string | null;
}): Promise<void> {
  try {
    await storage.createNotification({
      userId: args.userId,
      type: "kdp_credentials_needs_reconnect",
      title: "Reconnect your Amazon KDP account",
      message:
        `${args.accountDisplayName ? `${args.accountDisplayName}: ` : ""}` +
        `Your saved Amazon KDP login is no longer working (${args.reason}). ` +
        `Reconnect before your next publish so we don't lose the upload.`,
      priority: "high",
      actionUrl: "/self-publishing-marketplace",
      metadata: {
        partner: "amazon_kdp",
        reason: args.reason,
      },
    });
  } catch (e: any) {
    console.error(
      `Failed to notify ${args.userId} about KDP reconnect need:`,
      e?.message ?? e,
    );
  }
}

/**
 * Re-run `verifyAmazonKdpCredentials` for a single saved row and persist the
 * result onto the row (status + metadata). Returns a structured outcome the
 * caller can surface to the UI.
 */
async function reverifyOneRow(
  row: CredentialRow,
): Promise<KdpCredentialReverifyResult> {
  const previousStatus = row.status;
  let creds: Record<string, any>;
  try {
    creds = decryptCreds(row);
  } catch (e: any) {
    const reason = `Could not decrypt saved credentials: ${e?.message || e}`;
    await db
      .update(distributionPartnerCredentials)
      .set({
        status: "needs_reconnect",
        metadata: {
          ...(row.metadata || {}),
          lastVerifiedAt: new Date().toISOString(),
          lastVerificationOk: false,
          lastVerificationError: reason,
        },
        updatedAt: new Date(),
      })
      .where(eq(distributionPartnerCredentials.id, row.id));
    if (previousStatus !== "needs_reconnect") {
      await notifyAuthorNeedsReconnect({
        userId: row.userId,
        reason,
        accountDisplayName: row.metadata?.accountDisplayName ?? null,
      });
    }
    return {
      rowId: row.id,
      userId: row.userId,
      outcome: "needs_reconnect",
      status: "needs_reconnect",
      message: reason,
      authFailure: true,
    };
  }

  const kdpEmail = String(creds.kdpEmail || creds.email || "").trim();
  const kdpPassword = String(creds.kdpPassword || creds.password || "");
  if (!kdpEmail || !kdpPassword) {
    const reason =
      "Saved credentials are missing a KDP email/password. Reconnect with your full Amazon KDP login.";
    await db
      .update(distributionPartnerCredentials)
      .set({
        status: "needs_reconnect",
        metadata: {
          ...(row.metadata || {}),
          lastVerifiedAt: new Date().toISOString(),
          lastVerificationOk: false,
          lastVerificationError: reason,
        },
        updatedAt: new Date(),
      })
      .where(eq(distributionPartnerCredentials.id, row.id));
    if (previousStatus !== "needs_reconnect") {
      await notifyAuthorNeedsReconnect({
        userId: row.userId,
        reason,
        accountDisplayName: row.metadata?.accountDisplayName ?? null,
      });
    }
    return {
      rowId: row.id,
      userId: row.userId,
      outcome: "needs_reconnect",
      status: "needs_reconnect",
      message: reason,
      authFailure: true,
    };
  }

  try {
    const verified = await verifyAmazonKdpCredentials({
      kdpEmail,
      kdpPassword,
      marketplace: creds.marketplace,
      royaltyPlan: creds.royaltyPlan,
    });
    await db
      .update(distributionPartnerCredentials)
      .set({
        status: "active",
        metadata: {
          ...(row.metadata || {}),
          verified: true,
          verifiedAt: verified.verifiedAt,
          marketplace: verified.marketplace,
          royaltyPlan: verified.royaltyPlan,
          accountDisplayName: verified.accountDisplayName ?? row.metadata?.accountDisplayName ?? null,
          lastVerifiedAt: verified.verifiedAt,
          lastVerificationOk: true,
          lastVerificationError: null,
        },
        updatedAt: new Date(),
      })
      .where(eq(distributionPartnerCredentials.id, row.id));
    return {
      rowId: row.id,
      userId: row.userId,
      outcome: "ok",
      status: "active",
      accountDisplayName: verified.accountDisplayName ?? null,
      lastVerifiedAt: verified.verifiedAt,
    };
  } catch (e: any) {
    const reason: string = e?.message || "Amazon KDP rejected the saved credentials.";
    const authFailure = !!e?.authFailure;
    if (authFailure) {
      await db
        .update(distributionPartnerCredentials)
        .set({
          status: "needs_reconnect",
          metadata: {
            ...(row.metadata || {}),
            lastVerifiedAt: new Date().toISOString(),
            lastVerificationOk: false,
            lastVerificationError: reason,
          },
          updatedAt: new Date(),
        })
        .where(eq(distributionPartnerCredentials.id, row.id));
      if (previousStatus !== "needs_reconnect") {
        await notifyAuthorNeedsReconnect({
          userId: row.userId,
          reason,
          accountDisplayName: row.metadata?.accountDisplayName ?? null,
        });
      }
      return {
        rowId: row.id,
        userId: row.userId,
        outcome: "needs_reconnect",
        status: "needs_reconnect",
        message: reason,
        authFailure: true,
      };
    }

    // Transient (bridge unreachable, 5xx). Don't flip status — record the
    // error so the panel can show "last check failed" without forcing a
    // reconnect that wouldn't help.
    await db
      .update(distributionPartnerCredentials)
      .set({
        metadata: {
          ...(row.metadata || {}),
          lastVerifiedAt: new Date().toISOString(),
          lastVerificationOk: false,
          lastVerificationError: reason,
        },
        updatedAt: new Date(),
      })
      .where(eq(distributionPartnerCredentials.id, row.id));
    return {
      rowId: row.id,
      userId: row.userId,
      outcome: "transient_error",
      status: previousStatus,
      message: reason,
    };
  }
}

async function loadRows(opts: { rowId?: number; userId?: string } = {}): Promise<CredentialRow[]> {
  const conditions: any[] = [eq(distributionPartnerCredentials.partner, "amazon_kdp")];
  if (opts.rowId) {
    conditions.push(eq(distributionPartnerCredentials.id, opts.rowId));
  } else {
    conditions.push(
      inArray(distributionPartnerCredentials.status, ["active", "needs_reconnect"]),
    );
    if (opts.userId) {
      conditions.push(eq(distributionPartnerCredentials.userId, opts.userId));
    }
  }
  const rows = await db
    .select({
      id: distributionPartnerCredentials.id,
      userId: distributionPartnerCredentials.userId,
      status: distributionPartnerCredentials.status,
      credentials: distributionPartnerCredentials.credentials,
      metadata: distributionPartnerCredentials.metadata,
    })
    .from(distributionPartnerCredentials)
    .where(and(...conditions))
    // Newest first so the on-demand fallback ("re-check the most recent") is
    // deterministic when more than one eligible row exists for the same user.
    .orderBy(desc(distributionPartnerCredentials.createdAt));
  return rows as CredentialRow[];
}

/**
 * Re-verify every active (and previously-needs-reconnect) Amazon KDP credential
 * row against the bridge. Used by the nightly scheduler so authors learn about
 * Amazon-side breakage (forced password reset, expired session, new 2FA
 * challenge) before their next publish attempt.
 */
export async function reverifyAllAmazonKdpCredentials(): Promise<ReverifyBatchSummary> {
  const summary: ReverifyBatchSummary = {
    checked: 0,
    ok: 0,
    needsReconnect: 0,
    transientErrors: 0,
    skipped: 0,
    results: [],
  };
  if (!isAmazonKdpBridgeConfigured()) {
    return summary;
  }
  const rows = await loadRows();
  for (const row of rows) {
    summary.checked++;
    try {
      const result = await reverifyOneRow(row);
      summary.results.push(result);
      if (result.outcome === "ok") summary.ok++;
      else if (result.outcome === "needs_reconnect") summary.needsReconnect++;
      else if (result.outcome === "transient_error") summary.transientErrors++;
      else summary.skipped++;
    } catch (e: any) {
      summary.transientErrors++;
      summary.results.push({
        rowId: row.id,
        userId: row.userId,
        outcome: "transient_error",
        status: row.status,
        message: e?.message || String(e),
      });
      console.error(
        `KDP credential re-verify failed for row ${row.id}:`,
        e?.message ?? e,
      );
    }
  }
  if (summary.checked > 0) {
    console.log(
      `🔐 KDP credential re-verify: ${summary.ok} ok, ${summary.needsReconnect} need reconnect, ${summary.transientErrors} transient errors (of ${summary.checked} checked).`,
    );
  }
  return summary;
}

/**
 * Re-verify the current active Amazon KDP credential row for a single user. Used
 * by the on-demand "Re-check now" button in the distribution channels panel.
 * Returns null when the user has no saved KDP row.
 */
export async function reverifyAmazonKdpCredentialForUser(
  userId: string,
): Promise<KdpCredentialReverifyResult | null> {
  const rows = await loadRows({ userId });
  if (rows.length === 0) return null;
  // Prefer an `active` row when both exist; otherwise re-check the most recent.
  const target = rows.find((r) => r.status === "active") || rows[0];
  if (!isAmazonKdpBridgeConfigured()) {
    return {
      rowId: target.id,
      userId: target.userId,
      outcome: "skipped",
      status: target.status,
      message: "Amazon KDP bridge is not configured; skipping verification.",
    };
  }
  return reverifyOneRow(target);
}

let started = false;
let timer: ReturnType<typeof setInterval> | null = null;
/**
 * Start the daily re-verify scheduler. Idempotent. The first sweep runs after
 * a short startup delay so it doesn't compete with boot work; subsequent
 * sweeps fire on `KDP_CREDENTIAL_REVERIFY_INTERVAL_MS` (default 24h).
 */
export function startKdpCredentialReverifyWorker(): void {
  if (started) return;
  started = true;
  if (!isAmazonKdpBridgeConfigured()) {
    console.log(
      "KDP credential re-verify worker not started: AMAZON_KDP_API_BASE is not configured.",
    );
    return;
  }
  const startupDelayMs = Number(
    process.env.KDP_CREDENTIAL_REVERIFY_STARTUP_DELAY_MS || 60_000,
  );
  setTimeout(() => {
    void reverifyAllAmazonKdpCredentials().catch((e) =>
      console.error("KDP credential re-verify sweep failed:", e?.message ?? e),
    );
  }, startupDelayMs).unref?.();
  timer = setInterval(() => {
    void reverifyAllAmazonKdpCredentials().catch((e) =>
      console.error("KDP credential re-verify sweep failed:", e?.message ?? e),
    );
  }, DEFAULT_INTERVAL_MS);
  timer.unref?.();
  console.log(
    `KDP credential re-verify worker started (every ${DEFAULT_INTERVAL_MS}ms).`,
  );
}

export function stopKdpCredentialReverifyWorker(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  started = false;
}
