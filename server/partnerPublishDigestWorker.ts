import { db } from "./db";
import { users } from "../shared/schema";
import { eq } from "drizzle-orm";
import { storage } from "./storage";
import { partsInZone, isValidTimezone } from "./partnerPublishDigestTimezone";

export { partsInZone, isValidTimezone } from "./partnerPublishDigestTimezone";

const PARTNER_LABELS: Record<string, string> = {
  amazon_kdp: "Amazon KDP",
  draft2digital: "Draft2Digital",
};
const partnerLabel = (p: string) => PARTNER_LABELS[p] || p;

const CHECK_INTERVAL_MS = Number(
  process.env.PARTNER_PUBLISH_DIGEST_INTERVAL_MS || 60_000,
);

const lastFlushedKey = new Map<string, string>();

async function flushUserDigest(userId: string): Promise<void> {
  const settings = await storage.getAuthorNotificationSettings(userId);
  if (!settings || !settings.partnerPublishDigestEnabled) {
    // User turned digest off; drain quietly so items don't pile up.
    await storage.takePartnerPublishDigestItems(userId);
    return;
  }
  const items = await storage.takePartnerPublishDigestItems(userId);
  if (items.length === 0) return;

  const [author] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const email = author?.email ?? null;

  type Item = (typeof items)[number];
  const success = items.filter((i: Item) => i.outcome === "success").length;
  const failure = items.filter((i: Item) => i.outcome === "failure").length;
  const queued = items.filter((i: Item) => i.outcome === "queued").length;
  const summary =
    `${success} succeeded, ${failure} failed${queued ? `, ${queued} queued` : ""}`;

  try {
    await storage.createNotification({
      userId,
      type: "partner_publish_digest",
      title: `Re-publish digest: ${summary}`,
      message:
        items
          .slice(0, 5)
          .map((i: Item) => `${i.bookTitle} → ${partnerLabel(i.partner)} (${i.outcome})`)
          .join("; ") + (items.length > 5 ? `; +${items.length - 5} more` : ""),
      priority: failure > 0 ? "high" : "normal",
      actionUrl: "/self-publishing-marketplace",
      metadata: {
        digest: true,
        count: items.length,
        success,
        failure,
        queued,
        items: items.map((i: Item) => ({
          partner: i.partner,
          bookId: i.bookId,
          bookTitle: i.bookTitle,
          outcome: i.outcome,
          listingUrl: i.listingUrl,
          externalId: i.externalId,
          submissionId: i.submissionId,
        })),
      },
    });
  } catch (e: any) {
    console.error(
      `Failed to create digest notification for ${userId}:`,
      e?.message ?? e,
    );
  }

  if (email) {
    try {
      const { emailService } = await import("./email-service");
      await emailService.sendPartnerPublishDigest(
        email,
        items.map((i: Item) => ({
          bookTitle: i.bookTitle,
          partnerLabel: partnerLabel(i.partner),
          outcome: i.outcome as any,
          message: i.message,
          listingUrl: i.listingUrl,
          externalId: i.externalId,
          authFailure: i.authFailure,
        })),
      );
    } catch (e: any) {
      console.error(
        `Failed to email partner publish digest to ${email}:`,
        e?.message ?? e,
      );
    }
  }
}

async function tick(): Promise<void> {
  try {
    const userIds = await storage.listPartnerPublishDigestUsers();
    if (userIds.length === 0) return;
    const now = new Date();

    // Pull settings for all queued users in one batch where possible.
    const settingsByUser = new Map<string, any>();
    for (const uid of userIds) {
      try {
        const s = await storage.getAuthorNotificationSettings(uid);
        if (s) settingsByUser.set(uid, s);
      } catch (e: any) {
        console.error(`digest worker: load settings ${uid}:`, e?.message ?? e);
      }
    }

    for (const uid of userIds) {
      const s = settingsByUser.get(uid);
      // No settings or digest disabled → drain anyway so we don't keep stale items.
      if (!s || !s.partnerPublishDigestEnabled) {
        await flushUserDigest(uid);
        continue;
      }
      const target = s.partnerPublishDigestTime || "18:00";
      const rawZone = s.partnerPublishDigestTimezone || "UTC";
      const zone = isValidTimezone(rawZone) ? rawZone : "UTC";
      const { hhmm: targetTime, day: today } = partsInZone(now, zone);
      if (target !== targetTime) continue;
      // Key by user+zone+local-day so a zone change doesn't accidentally skip a flush.
      const key = `${zone}|${today}`;
      const last = lastFlushedKey.get(uid);
      if (last === key) continue;
      lastFlushedKey.set(uid, key);
      await flushUserDigest(uid);
    }
  } catch (e: any) {
    console.error("Partner publish digest worker tick failed:", e?.message ?? e);
  }
}

let started = false;
export function startPartnerPublishDigestWorker(): void {
  if (started) return;
  started = true;
  // Fire on a 1-minute cadence (configurable via env for tests).
  setInterval(() => {
    void tick();
  }, CHECK_INTERVAL_MS).unref?.();
  console.log(
    `Partner publish digest worker started (every ${CHECK_INTERVAL_MS}ms).`,
  );
}

// Exported for manual flush (e.g. UI "send digest now" or tests).
export async function flushPartnerPublishDigestForUser(
  userId: string,
): Promise<void> {
  await flushUserDigest(userId);
}

// Pull a single queued item out of the digest and deliver it immediately as
// a per-item notification (mirrors the non-digest path in distributionPartners).
// Returns true if an item was promoted, false if no matching item was queued.
export async function promotePartnerPublishDigestItem(
  userId: string,
  id: number,
): Promise<boolean> {
  const item = await storage.takePartnerPublishDigestItem(userId, id);
  if (!item) return false;

  const label = partnerLabel(item.partner);
  let title: string;
  let body: string;
  let priority: "normal" | "high" = "normal";
  let type: string;
  if (item.outcome === "success") {
    type = `${item.partner}_publish_success`;
    title = `Re-publish to ${label} succeeded`;
    body = `"${item.bookTitle}" is now live on ${label}${item.externalId ? ` (${item.externalId})` : ""}.`;
  } else if (item.outcome === "queued") {
    type = `${item.partner}_publish_queued`;
    title = `Re-publish to ${label} queued for manual review`;
    body = `"${item.bookTitle}" was received and is waiting for an admin to complete the upload.`;
  } else {
    type = `${item.partner}_publish_failed`;
    title = `Re-publish to ${label} failed`;
    body = `"${item.bookTitle}" could not be re-published: ${item.message}`;
    priority = "high";
  }

  try {
    await storage.createNotification({
      userId,
      type,
      title,
      message: body,
      priority,
      actionUrl: item.listingUrl || "/self-publishing-marketplace",
      metadata: {
        partner: item.partner,
        bookId: item.bookId,
        submissionId: item.submissionId,
        externalId: item.externalId,
        listingUrl: item.listingUrl,
        promotedFromDigest: true,
      },
    });
  } catch (e: any) {
    console.error(
      `Failed to promote digest item ${id} for ${userId}:`,
      e?.message ?? e,
    );
  }

  if (item.outcome === "failure") {
    const [author] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (author?.email) {
      try {
        const { emailService } = await import("./email-service");
        await emailService.sendPartnerPublishFailure(author.email, {
          bookTitle: item.bookTitle,
          partnerLabel: label,
          reason: item.message,
          authFailure: !!item.authFailure,
        });
      } catch (e: any) {
        console.error(
          `Failed to email promoted failure notice to ${author.email}:`,
          e?.message ?? e,
        );
      }
    }
  }

  return true;
}
