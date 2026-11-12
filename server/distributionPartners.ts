import { db } from "./db";
import {
  books,
  users,
  distributionPartnerCredentials,
  bookDistributionSubmissions,
  type BookDistributionSubmission,
} from "../shared/schema";
import { and, desc, eq, or, sql } from "drizzle-orm";
import { decryptSecret, isEncryptedSecret } from "./secrets-vault";
import { SelfPublishingService } from "./selfPublishing";
import { storage } from "./storage";
import { promises as fs } from "fs";
import path from "path";

const MANUAL_BUNDLE_DIR = path.join(process.cwd(), "uploads", "distribution-bundles");

async function persistManualBundle(submissionId: number, epub: { filename: string; buffer: Buffer }): Promise<string> {
  const dir = path.join(MANUAL_BUNDLE_DIR, String(submissionId));
  await fs.mkdir(dir, { recursive: true });
  const filePath = path.join(dir, epub.filename);
  await fs.writeFile(filePath, epub.buffer);
  return filePath;
}

export async function readManualBundle(submissionId: number): Promise<{ filename: string; buffer: Buffer } | null> {
  const dir = path.join(MANUAL_BUNDLE_DIR, String(submissionId));
  try {
    const entries = await fs.readdir(dir);
    if (entries.length === 0) return null;
    const filename = entries[0];
    const buffer = await fs.readFile(path.join(dir, filename));
    return { filename, buffer };
  } catch {
    return null;
  }
}

const PARTNER_LABELS: Record<string, string> = {
  amazon_kdp: "Amazon KDP",
  draft2digital: "Draft2Digital",
};

function partnerLabel(p: string): string {
  return PARTNER_LABELS[p] || p;
}

async function notifyAuthorOfPublishResult(args: {
  authorId: string;
  authorEmail: string | null;
  bookId: number;
  bookTitle: string;
  partner: DistributionPartner;
  outcome: "success" | "failure" | "queued";
  message: string;
  listingUrl?: string | null;
  externalId?: string | null;
  submissionId?: number;
  authFailure?: boolean;
}) {
  // Honor per-author preferences: muting and daily digest batching.
  let prefs: any = null;
  try {
    prefs = await storage.getAuthorNotificationSettings(args.authorId);
  } catch (e: any) {
    console.error(`Failed to load notification prefs for ${args.authorId}:`, e?.message ?? e);
  }
  if (prefs) {
    const muted =
      (args.outcome === "success" && prefs.partnerPublishSuccessEnabled === false) ||
      (args.outcome === "failure" && prefs.partnerPublishFailureEnabled === false);
    if (muted) return;
    if (prefs.partnerPublishDigestEnabled) {
      try {
        await storage.enqueuePartnerPublishDigestItem({
          userId: args.authorId,
          partner: args.partner,
          bookId: args.bookId,
          bookTitle: args.bookTitle,
          outcome: args.outcome,
          message: args.message,
          externalId: args.externalId ?? null,
          listingUrl: args.listingUrl ?? null,
          submissionId: args.submissionId ?? null,
          authFailure: !!args.authFailure,
        });
      } catch (e: any) {
        console.error(
          `Failed to enqueue partner publish digest for ${args.authorId}:`,
          e?.message ?? e,
        );
      }
      return;
    }
  }

  const label = partnerLabel(args.partner);
  let title: string;
  let body: string;
  let priority: "normal" | "high" = "normal";
  let type: string;
  if (args.outcome === "success") {
    type = `${args.partner}_publish_success`;
    title = `Re-publish to ${label} succeeded`;
    body = `"${args.bookTitle}" is now live on ${label}${args.externalId ? ` (${args.externalId})` : ""}.`;
  } else if (args.outcome === "queued") {
    type = `${args.partner}_publish_queued`;
    title = `Re-publish to ${label} queued for manual review`;
    body = `"${args.bookTitle}" was received and is waiting for an admin to complete the upload.`;
  } else {
    type = `${args.partner}_publish_failed`;
    title = `Re-publish to ${label} failed`;
    body = `"${args.bookTitle}" could not be re-published: ${args.message}`;
    priority = "high";
  }

  try {
    await storage.createNotification({
      userId: args.authorId,
      type,
      title,
      message: body,
      priority,
      actionUrl: args.listingUrl || "/self-publishing-marketplace",
      metadata: {
        partner: args.partner,
        bookId: args.bookId,
        submissionId: args.submissionId,
        externalId: args.externalId ?? null,
        listingUrl: args.listingUrl ?? null,
      },
    });
  } catch (e: any) {
    console.error(
      `Failed to notify author ${args.authorId} of ${args.partner} ${args.outcome}:`,
      e?.message ?? e,
    );
  }

  if (args.outcome === "failure" && args.authorEmail) {
    try {
      const { emailService } = await import("./email-service");
      await emailService.sendPartnerPublishFailure(args.authorEmail, {
        bookTitle: args.bookTitle,
        partnerLabel: label,
        reason: args.message,
        authFailure: args.authFailure,
      });
    } catch (e: any) {
      console.error(
        `Failed to email author ${args.authorEmail} about ${args.partner} failure:`,
        e?.message ?? e,
      );
    }
  }
}

async function notifyAdminsOfManualReview(args: {
  submissionId: number;
  bookId: number;
  bookTitle: string;
  authorEmail: string | null;
}) {
  const admins = await db
    .select({ id: users.id })
    .from(users)
    .where(or(eq(users.platformRole, "platform_owner"), eq(users.isPlatformAdmin, true)));
  await Promise.all(
    admins.map((a: { id: string }) =>
      storage.createNotification({
        userId: a.id,
        type: "kdp_manual_review",
        title: "Amazon KDP submission needs manual upload",
        message: `"${args.bookTitle}" is queued for manual upload to Amazon KDP. Open the queue to download the bundle and complete the listing.`,
        priority: "high",
        actionUrl: "/admin-distribution-queue",
        metadata: {
          submissionId: args.submissionId,
          bookId: args.bookId,
          authorEmail: args.authorEmail,
        },
      } as any).catch((e) => {
        console.error(`Failed to notify admin ${a.id} about manual review:`, e?.message ?? e);
      }),
    ),
  );
}

// In-memory cache for the public retailer listings shown on book detail pages.
// Reader traffic on popular titles can fan out the same query repeatedly; a
// short TTL keeps the page snappy without holding stale partner state for long.
// Cache is invalidated explicitly whenever a submission row is written so the
// next reader sees the change without waiting for the TTL to expire.
const PUBLIC_LISTINGS_TTL_MS = Number(process.env.PUBLIC_LISTINGS_CACHE_TTL_MS || 60_000);
type PublicListingsEntry = { expiresAt: number; rows: any[] };
const publicListingsCache = new Map<number, PublicListingsEntry>();

export function invalidatePublicListingsForBook(bookId: number | null | undefined): void {
  if (bookId == null) return;
  publicListingsCache.delete(bookId);
}

export function clearPublicListingsCache(): void {
  publicListingsCache.clear();
}

export type DistributionPartner = "amazon_kdp" | "draft2digital";

const SUPPORTED_PARTNERS: DistributionPartner[] = ["amazon_kdp", "draft2digital"];

export function isSupportedPartner(value: string): value is DistributionPartner {
  return (SUPPORTED_PARTNERS as string[]).includes(value);
}

interface PartnerPublishResult {
  externalId?: string;
  listingUrl?: string;
  message: string;
  response: unknown;
}

interface PartnerError extends Error {
  authFailure?: boolean;
  partnerStatus?: number;
  responseBody?: unknown;
}

function makePartnerError(
  message: string,
  opts: { authFailure?: boolean; partnerStatus?: number; responseBody?: unknown } = {},
): PartnerError {
  const err = new Error(message) as PartnerError;
  err.authFailure = opts.authFailure;
  err.partnerStatus = opts.partnerStatus;
  err.responseBody = opts.responseBody;
  return err;
}

async function loadActiveCredentials(userId: string, partner: DistributionPartner): Promise<{
  rowId: number;
  credentials: Record<string, any>;
}> {
  const [row] = await db
    .select()
    .from(distributionPartnerCredentials)
    .where(and(
      eq(distributionPartnerCredentials.userId, userId),
      eq(distributionPartnerCredentials.partner, partner),
      eq(distributionPartnerCredentials.status, "active"),
    ))
    .orderBy(desc(distributionPartnerCredentials.createdAt))
    .limit(1);

  if (!row) {
    throw makePartnerError(`No active ${partner} credentials. Connect the partner first.`);
  }

  let creds: Record<string, any>;
  try {
    creds = isEncryptedSecret(row.credentials)
      ? decryptSecret<Record<string, any>>(row.credentials as any)
      : (row.credentials as Record<string, any>);
  } catch (e: any) {
    throw makePartnerError(`Could not decrypt ${partner} credentials: ${e?.message || e}`);
  }
  return { rowId: row.id, credentials: creds || {} };
}

async function readPartnerResponse(res: Response): Promise<{ json: any; text: string }> {
  const text = await res.text();
  let json: any = null;
  if (text) {
    try { json = JSON.parse(text); } catch { /* keep null */ }
  }
  return { json, text };
}

/**
 * Push a book to Draft2Digital. D2D's submission endpoint accepts a
 * multipart upload of the EPUB plus a JSON metadata blob and returns the
 * created title/listing.
 *
 * The base URL can be overridden with `DRAFT2DIGITAL_API_BASE` so the
 * implementation can be exercised against a sandbox or mock server during
 * tests without touching the real partner.
 */
async function publishToDraft2Digital(args: {
  apiKey: string;
  epub: { filename: string; buffer: Buffer };
  metadata: Record<string, any>;
}): Promise<PartnerPublishResult> {
  const base = (process.env.DRAFT2DIGITAL_API_BASE || "https://api.draft2digital.com").replace(/\/+$/, "");
  const url = `${base}/v1/books`;

  const form = new FormData();
  const blob = new Blob([new Uint8Array(args.epub.buffer)], { type: "application/epub+zip" });
  form.append("epub", blob, args.epub.filename);
  form.append("metadata", JSON.stringify(args.metadata));

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${args.apiKey}`,
        Accept: "application/json",
      },
      body: form,
    });
  } catch (e: any) {
    throw makePartnerError(`Could not reach Draft2Digital (${e?.message || e})`);
  }

  const { json, text } = await readPartnerResponse(res);

  if (!res.ok) {
    const authFailure = res.status === 401 || res.status === 403;
    const apiMsg = (json && (json.message || json.error)) || text?.slice(0, 500) || res.statusText;
    throw makePartnerError(
      `Draft2Digital rejected the upload (${res.status}): ${apiMsg}`,
      { authFailure, partnerStatus: res.status, responseBody: json ?? text },
    );
  }

  const externalId = json?.id || json?.bookId || json?.book_id || json?.uuid || undefined;
  const listingUrl = json?.url || json?.listingUrl || json?.listing_url ||
    (externalId ? `https://draft2digital.com/book/${externalId}` : undefined);

  return {
    externalId: externalId ? String(externalId) : undefined,
    listingUrl,
    message: json?.message || `Submitted to Draft2Digital${externalId ? ` (id ${externalId})` : ""}.`,
    response: json ?? text,
  };
}

/**
 * Push a book to Amazon KDP via an in-house bridge service.
 *
 * KDP has no public REST API for uploading manuscripts — SP-API is for
 * sellers, not publishers, and there is no Amazon-issued OAuth flow for
 * authors. The chosen integration path is therefore a small bridge
 * service (deployed separately) that drives the KDP web flow on the
 * author's behalf. The bridge URL is configured with
 * `AMAZON_KDP_API_BASE`; an optional `AMAZON_KDP_BRIDGE_API_KEY`
 * authenticates BookBridge to that bridge.
 *
 * Per author the bridge needs:
 *   - kdpEmail / kdpPassword: the author's KDP login. Stored encrypted in
 *     `distribution_partner_credentials.credentials` and only sent to the
 *     bridge over HTTPS.
 *   - marketplace: e.g. "US" / "UK" / "DE" (defaults to "US").
 *   - royaltyPlan: 35 or 70 (defaults to 70).
 *
 * When the bridge isn't configured we fall back to queue-for-manual-
 * review (handled in `publishBookToPartner`). This keeps deployments
 * without a bridge honest instead of silently faking a submission.
 */
export function isAmazonKdpBridgeConfigured(): boolean {
  return !!(process.env.AMAZON_KDP_API_BASE || "").trim();
}

const KDP_POLL_INTERVAL_MS = Number(process.env.AMAZON_KDP_POLL_INTERVAL_MS || 3000);
const KDP_POLL_TIMEOUT_MS = Number(process.env.AMAZON_KDP_POLL_TIMEOUT_MS || 60000);
const DEFAULT_DISTRIBUTION_RECOVERY_INTERVAL_MS = 5 * 60 * 1000;
const DEFAULT_DISTRIBUTION_RECOVERY_STALE_TIMEOUT_MS = 15 * 60 * 1000;

function readPositiveDurationEnv(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/**
 * Tracks in-flight partner submissions so authors can cancel a stuck row.
 *
 * - `inFlightControllers` lets `cancelSubmission` abort an outstanding fetch
 *   (upload or status poll) immediately instead of waiting for the bridge
 *   timeout.
 * - `cancelledSubmissions` is a marker the background runner consults at
 *   each step so that, even if the abort happens between fetches, we stop
 *   the workflow before notifying the author or overwriting the row.
 */
interface InFlightController {
  controller: AbortController;
  bridgeBase?: string;
  statusUrl?: string;
}
const inFlightControllers = new Map<number, InFlightController>();
const cancelledSubmissions = new Set<number>();

function registerInFlight(submissionId: number, base?: string): AbortController {
  const controller = new AbortController();
  inFlightControllers.set(submissionId, { controller, bridgeBase: base });
  return controller;
}

function setInFlightStatusUrl(submissionId: number, statusUrl: string): void {
  const entry = inFlightControllers.get(submissionId);
  if (entry) entry.statusUrl = statusUrl;
  // Race: the author cancelled before we knew the bridge's status URL.
  // Now that we have it, fire the best-effort bridge abort so the bridge
  // can release its session instead of carrying the job to completion.
  if (cancelledSubmissions.has(submissionId)) {
    void tellBridgeToAbort(statusUrl).catch((e) => {
      console.warn(`Late KDP bridge abort for submission ${submissionId} failed:`, e?.message ?? e);
    });
  }
}

function clearInFlight(submissionId: number): void {
  inFlightControllers.delete(submissionId);
}

export function isSubmissionCancelled(submissionId: number): boolean {
  return cancelledSubmissions.has(submissionId);
}

async function sleepCancellable(
  ms: number,
  opts: { signal?: AbortSignal; isCancelled?: () => boolean } = {},
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < ms) {
    if (opts.signal?.aborted || opts.isCancelled?.()) return;
    await new Promise((r) => setTimeout(r, Math.min(200, ms - (Date.now() - start))));
  }
}

function pickAsin(json: any): string | undefined {
  return json?.asin || json?.ASIN || json?.result?.asin || undefined;
}

function pickListingUrl(json: any, asin?: string): string | undefined {
  return (
    json?.listingUrl ||
    json?.listing_url ||
    json?.url ||
    json?.result?.listingUrl ||
    (asin ? `https://www.amazon.com/dp/${asin}` : undefined)
  );
}

function assertSafeBridgeBase(base: string): void {
  let parsed: URL;
  try {
    parsed = new URL(base);
  } catch {
    throw makePartnerError(`AMAZON_KDP_API_BASE is not a valid URL: ${base}`);
  }
  const host = parsed.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1" || host === "::1" || host.endsWith(".local");
  if (parsed.protocol !== "https:" && !isLocal) {
    throw makePartnerError(
      "AMAZON_KDP_API_BASE must use HTTPS — refusing to send KDP credentials over plaintext.",
    );
  }
}

function resolveBridgeUrl(maybeRelative: string, base: string): string {
  try {
    return new URL(maybeRelative, base.endsWith("/") ? base : base + "/").toString();
  } catch {
    throw makePartnerError(`Amazon KDP bridge returned an unusable URL: ${maybeRelative}`);
  }
}

function bridgeAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const key = (process.env.AMAZON_KDP_BRIDGE_API_KEY || "").trim();
  if (key) headers["Authorization"] = `Bearer ${key}`;
  return headers;
}

async function pollKdpBridgeForAsin(statusUrl: string, opts: {
  signal?: AbortSignal;
  isCancelled?: () => boolean;
} = {}): Promise<{
  json: any;
  asin?: string;
  listingUrl?: string;
}> {
  const deadline = Date.now() + KDP_POLL_TIMEOUT_MS;
  let lastJson: any = null;
  while (Date.now() < deadline) {
    if (opts.isCancelled?.() || opts.signal?.aborted) {
      throw makePartnerError("Submission cancelled by author.", { responseBody: lastJson });
    }
    let res: Response;
    try {
      res = await fetch(statusUrl, { headers: bridgeAuthHeaders(), signal: opts.signal });
    } catch (e: any) {
      if (opts.signal?.aborted || opts.isCancelled?.()) {
        throw makePartnerError("Submission cancelled by author.", { responseBody: lastJson });
      }
      throw makePartnerError(`Could not reach Amazon KDP bridge while polling (${e?.message || e})`);
    }
    const { json, text } = await readPartnerResponse(res);
    lastJson = json ?? text;
    if (!res.ok) {
      const authFailure = res.status === 401 || res.status === 403;
      const apiMsg = (json && (json.message || json.error)) || text?.slice(0, 500) || res.statusText;
      throw makePartnerError(
        `Amazon KDP bridge returned ${res.status} while polling: ${apiMsg}`,
        { authFailure, partnerStatus: res.status, responseBody: lastJson },
      );
    }
    const status = String(json?.status || json?.state || "").toLowerCase();
    if (status === "failed" || status === "error" || status === "rejected") {
      const apiMsg = json?.message || json?.error || "KDP bridge reported the submission failed";
      throw makePartnerError(`Amazon KDP rejected the submission: ${apiMsg}`, { responseBody: json });
    }
    const asin = pickAsin(json);
    if (asin || status === "succeeded" || status === "completed" || status === "live") {
      return { json, asin, listingUrl: pickListingUrl(json, asin) };
    }
    await sleepCancellable(KDP_POLL_INTERVAL_MS, opts);
  }
  throw makePartnerError(
    "Timed out waiting for the Amazon KDP bridge to assign an ASIN. The submission is still in flight; check the partner submissions panel.",
    { responseBody: lastJson },
  );
}

/**
 * Verify Amazon KDP credentials against the bridge before persisting them.
 *
 * The bridge exposes a lightweight `POST /v1/verify` round-trip that performs
 * a login (and any 2FA challenge) without enqueuing a real submission. This
 * lets the connect dialog reject bad passwords / 2FA-blocked accounts
 * immediately instead of letting authors discover the breakage on their first
 * publish attempt.
 *
 * Returns metadata extracted from the bridge response (display name,
 * marketplace, royalty plan) which the route can stash on the credential row.
 */
export interface AmazonKdpVerificationResult {
  marketplace: string;
  royaltyPlan: number;
  accountDisplayName?: string;
  verifiedAt: string;
  bridge: { base: string };
  raw?: unknown;
}

export async function verifyAmazonKdpCredentials(args: {
  kdpEmail: string;
  kdpPassword: string;
  marketplace?: string;
  royaltyPlan?: number;
}): Promise<AmazonKdpVerificationResult> {
  const base = (process.env.AMAZON_KDP_API_BASE || "").replace(/\/+$/, "");
  if (!base) {
    throw makePartnerError(
      "Amazon KDP bridge is not configured (set AMAZON_KDP_API_BASE).",
    );
  }
  assertSafeBridgeBase(base);

  const kdpEmail = String(args.kdpEmail || "").trim();
  const kdpPassword = String(args.kdpPassword || "");
  if (!kdpEmail || !kdpPassword) {
    throw makePartnerError(
      "Amazon KDP email and password are required.",
      { authFailure: true },
    );
  }
  const marketplace = String(args.marketplace || "US").toUpperCase();
  const royaltyPlan = Number(args.royaltyPlan || 70);

  const url = `${base}/v1/verify`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { ...bridgeAuthHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({
        email: kdpEmail,
        password: kdpPassword,
        marketplace,
        royaltyPlan,
      }),
    });
  } catch (e: any) {
    throw makePartnerError(`Could not reach Amazon KDP bridge (${e?.message || e})`);
  }

  const { json, text } = await readPartnerResponse(res);

  if (!res.ok) {
    const authFailure = res.status === 401 || res.status === 403;
    const apiMsg = (json && (json.message || json.error)) || text?.slice(0, 500) || res.statusText;
    throw makePartnerError(
      `Amazon KDP rejected the login (${res.status}): ${apiMsg}`,
      { authFailure, partnerStatus: res.status, responseBody: json ?? text },
    );
  }

  // Some bridge implementations return `{ ok: false, reason }` with a 200 to
  // signal an interactive failure (2FA challenge, wrong password). Treat any
  // explicit failure flag as auth-class.
  const okFlag = json && (json.ok ?? json.success ?? json.verified);
  if (okFlag === false) {
    const apiMsg =
      json?.message || json?.reason || json?.error ||
      "Amazon KDP could not verify the supplied credentials.";
    throw makePartnerError(apiMsg, { authFailure: true, responseBody: json });
  }

  const accountDisplayName =
    (json && (json.accountDisplayName || json.displayName || json.name || json.account?.displayName)) ||
    undefined;
  const resolvedMarketplace = String(
    (json && (json.marketplace || json.account?.marketplace)) || marketplace,
  ).toUpperCase();
  const resolvedRoyaltyPlan = Number(
    (json && (json.royaltyPlan || json.account?.royaltyPlan)) || royaltyPlan,
  );

  return {
    marketplace: resolvedMarketplace,
    royaltyPlan: resolvedRoyaltyPlan,
    accountDisplayName: accountDisplayName ? String(accountDisplayName) : undefined,
    verifiedAt: new Date().toISOString(),
    bridge: { base },
    raw: json ?? text,
  };
}

async function publishToAmazonKdp(args: {
  credentials: Record<string, any>;
  epub: { filename: string; buffer: Buffer };
  metadata: Record<string, any>;
  onAwaitingAsin?: () => Promise<void> | void;
  signal?: AbortSignal;
  isCancelled?: () => boolean;
  onStatusUrl?: (statusUrl: string) => void;
}): Promise<PartnerPublishResult> {
  const base = (process.env.AMAZON_KDP_API_BASE || "").replace(/\/+$/, "");
  if (!base) {
    // Should never reach here — `publishBookToPartner` short-circuits to
    // manual review when the bridge isn't configured. Throw defensively.
    throw makePartnerError(
      "Amazon KDP bridge is not configured (set AMAZON_KDP_API_BASE).",
    );
  }
  assertSafeBridgeBase(base);

  const creds = args.credentials || {};
  const kdpEmail = String(creds.kdpEmail || creds.email || "").trim();
  const kdpPassword = String(creds.kdpPassword || creds.password || "");
  if (!kdpEmail || !kdpPassword) {
    throw makePartnerError(
      "Saved Amazon KDP credentials are missing kdpEmail / kdpPassword. Reconnect the partner with your KDP login.",
      { authFailure: true },
    );
  }
  const marketplace = String(creds.marketplace || "US").toUpperCase();
  const royaltyPlan = Number(creds.royaltyPlan || 70);

  const url = `${base}/v1/submissions`;
  const form = new FormData();
  const blob = new Blob([new Uint8Array(args.epub.buffer)], { type: "application/epub+zip" });
  form.append("epub", blob, args.epub.filename);
  form.append("metadata", JSON.stringify(args.metadata));
  form.append(
    "kdp",
    JSON.stringify({
      email: kdpEmail,
      password: kdpPassword,
      marketplace,
      royaltyPlan,
    }),
  );

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: bridgeAuthHeaders(),
      body: form,
      signal: args.signal,
    });
  } catch (e: any) {
    if (args.signal?.aborted || args.isCancelled?.()) {
      throw makePartnerError("Submission cancelled by author.");
    }
    throw makePartnerError(`Could not reach Amazon KDP bridge (${e?.message || e})`);
  }

  const { json, text } = await readPartnerResponse(res);

  if (!res.ok) {
    const authFailure = res.status === 401 || res.status === 403;
    const apiMsg = (json && (json.message || json.error)) || text?.slice(0, 500) || res.statusText;
    throw makePartnerError(
      `Amazon KDP rejected the upload (${res.status}): ${apiMsg}`,
      { authFailure, partnerStatus: res.status, responseBody: json ?? text },
    );
  }

  // Two response shapes are supported:
  //   1. Synchronous: { asin, listingUrl, ... }
  //   2. Asynchronous (202): { submissionId, statusUrl } — we poll until
  //      the bridge reports the ASIN or fails.
  let asin = pickAsin(json);
  let listingUrl = pickListingUrl(json, asin);
  let finalResponse: any = json ?? text;

  if (!asin) {
    const submissionId = json?.submissionId || json?.id;
    const rawStatusUrl: string | undefined = json?.statusUrl || json?.status_url ||
      (submissionId ? `${base}/v1/submissions/${submissionId}` : undefined);
    if (!rawStatusUrl) {
      throw makePartnerError(
        "Amazon KDP bridge accepted the upload but returned no ASIN or status URL.",
        { responseBody: json ?? text },
      );
    }
    const statusUrl = resolveBridgeUrl(rawStatusUrl, base);
    if (args.onStatusUrl) {
      try { args.onStatusUrl(statusUrl); } catch { /* best-effort */ }
    }
    if (args.onAwaitingAsin) {
      try { await args.onAwaitingAsin(); } catch { /* progress hook is best-effort */ }
    }
    const polled = await pollKdpBridgeForAsin(statusUrl, {
      signal: args.signal,
      isCancelled: args.isCancelled,
    });
    asin = polled.asin;
    listingUrl = polled.listingUrl;
    finalResponse = polled.json;
  }

  if (!asin) {
    throw makePartnerError(
      "Amazon KDP bridge finished without returning an ASIN.",
      { responseBody: finalResponse },
    );
  }

  return {
    externalId: String(asin),
    listingUrl,
    message: `Published to Amazon KDP (ASIN ${asin}).`,
    response: finalResponse,
  };
}

/**
 * Start a partner submission. Creates a `bookDistributionSubmissions` row in
 * an in-flight state and returns it immediately so the UI can show a live
 * progress entry. The actual upload runs in the background and updates the
 * row through `uploading` → `awaiting_asin` → `submitted`/`failed`.
 *
 * If the user closes the publish dialog they don't lose visibility — the
 * submissions panel keeps polling the row.
 */
export async function startPublishToPartner(args: {
  userId: string;
  bookId: number;
  partner: DistributionPartner;
}): Promise<BookDistributionSubmission> {
  const [book] = await db.select().from(books).where(eq(books.id, args.bookId)).limit(1);
  if (!book) throw makePartnerError("Book not found", { partnerStatus: 404 });
  if (book.authorUserId !== args.userId) {
    throw makePartnerError("You can only publish your own books", { partnerStatus: 403 });
  }

  // Manual-review path stays synchronous — no partner round-trip happens, we
  // just persist the row and notify admins.
  if (args.partner === "amazon_kdp" && !isAmazonKdpBridgeConfigured()) {
    return runManualReviewSubmission(args);
  }

  const [pendingRow] = await db
    .insert(bookDistributionSubmissions)
    .values({
      userId: args.userId,
      bookId: args.bookId,
      partner: args.partner,
      status: "uploading",
      message: `Uploading "${book.title}" to ${partnerLabel(args.partner)}…`,
      response: {},
    })
    .returning();

  invalidatePublicListingsForBook(args.bookId);

  // Fire-and-forget: the route returns the pending row right away. Errors are
  // captured into the row by `runPartnerSubmission`.
  void runPartnerSubmission({
    submissionId: pendingRow.id,
    userId: args.userId,
    bookId: args.bookId,
    partner: args.partner,
  }).catch((e) => {
    console.error(`Background partner submission ${pendingRow.id} crashed:`, e?.message ?? e);
  });

  return pendingRow;
}

/**
 * Back-compat shim used in tests that drive the publish flow synchronously.
 * Prefer `startPublishToPartner` from new code.
 */
export async function publishBookToPartner(args: {
  userId: string;
  bookId: number;
  partner: DistributionPartner;
}): Promise<BookDistributionSubmission> {
  const initial = await startPublishToPartner(args);
  if (initial.status === "manual_review" || initial.status === "submitted" || initial.status === "failed") {
    return initial;
  }
  // Wait for the background runner to settle this row.
  return waitForSubmissionFinalState(initial.id);
}

async function waitForSubmissionFinalState(id: number): Promise<BookDistributionSubmission> {
  const deadline = Date.now() + KDP_POLL_TIMEOUT_MS + 30_000;
  while (Date.now() < deadline) {
    const [row] = await db
      .select()
      .from(bookDistributionSubmissions)
      .where(eq(bookDistributionSubmissions.id, id))
      .limit(1);
    if (row && row.status !== "uploading" && row.status !== "awaiting_asin") {
      return row;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  const [row] = await db
    .select()
    .from(bookDistributionSubmissions)
    .where(eq(bookDistributionSubmissions.id, id))
    .limit(1);
  return row;
}

async function runManualReviewSubmission(args: {
  userId: string;
  bookId: number;
  partner: DistributionPartner;
}): Promise<BookDistributionSubmission> {
  const [book] = await db.select().from(books).where(eq(books.id, args.bookId)).limit(1);
  const [authorRow] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, args.userId))
    .limit(1);
  const authorEmail = authorRow?.email ?? null;
  const epub = await SelfPublishingService.generateEpub(args.bookId, args.userId);
  const metadata = buildMetadata(book!);

  const [pendingRow] = await db
    .insert(bookDistributionSubmissions)
    .values({
      userId: args.userId,
      bookId: args.bookId,
      partner: "amazon_kdp",
      status: "manual_review",
      message:
        "Queued for manual upload to Amazon KDP. An admin will complete the listing and notify you with the ASIN.",
      response: { metadata },
    })
    .returning();

  invalidatePublicListingsForBook(args.bookId);
  try {
    await persistManualBundle(pendingRow.id, epub);
  } catch (e: any) {
    console.error("Failed to persist KDP manual bundle:", e?.message ?? e);
  }
  await notifyAdminsOfManualReview({
    submissionId: pendingRow.id,
    bookId: args.bookId,
    bookTitle: book!.title,
    authorEmail,
  });
  await notifyAuthorOfPublishResult({
    authorId: args.userId,
    authorEmail,
    bookId: args.bookId,
    bookTitle: book!.title,
    partner: "amazon_kdp",
    outcome: "queued",
    message: pendingRow.message ?? "",
    submissionId: pendingRow.id,
  });
  return pendingRow;
}

function buildMetadata(book: any) {
  return {
    title: book.title,
    author: book.author,
    description: book.description || "",
    isbn: book.isbn || undefined,
    genre: book.genre || book.category || undefined,
    tags: book.tags || [],
    price: book.price ? Number(book.price) : undefined,
    language: "en",
  };
}

/**
 * Background runner: builds the EPUB, calls the partner, and updates the
 * pre-created in-flight row with progress and final state. Revokes the
 * credential when the partner returns an auth-class error so the UI shows
 * that the connection is no longer valid.
 */
async function runPartnerSubmission(args: {
  submissionId: number;
  userId: string;
  bookId: number;
  partner: DistributionPartner;
}): Promise<void> {
  const submissionId = args.submissionId;
  const controller = registerInFlight(
    submissionId,
    (process.env.AMAZON_KDP_API_BASE || "").replace(/\/+$/, "") || undefined,
  );
  const isCancelled = () => cancelledSubmissions.has(submissionId);
  try {
  const [book] = await db.select().from(books).where(eq(books.id, args.bookId)).limit(1);
  if (!book) {
    await markSubmissionFailed(submissionId, "Book not found", {}, args.bookId);
    return;
  }
  const [authorRow] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.id, args.userId))
    .limit(1);
  const authorEmail = authorRow?.email ?? null;

  let credentialId: number;
  let credentials: Record<string, any>;
  try {
    const loaded = await loadActiveCredentials(args.userId, args.partner);
    credentialId = loaded.rowId;
    credentials = loaded.credentials;
  } catch (e: any) {
    const err = e as PartnerError;
    await markSubmissionFailed(submissionId, err.message, (err.responseBody as any) ?? {}, args.bookId);
    await notifyAuthorOfPublishResult({
      authorId: args.userId,
      authorEmail,
      bookId: args.bookId,
      bookTitle: book.title,
      partner: args.partner,
      outcome: "failure",
      message: err.message,
      submissionId,
      authFailure: !!err.authFailure,
    });
    return;
  }

  let epub: { filename: string; buffer: Buffer };
  try {
    epub = await SelfPublishingService.generateEpub(args.bookId, args.userId);
  } catch (e: any) {
    const msg = e?.message || String(e);
    await markSubmissionFailed(submissionId, `Could not build EPUB: ${msg}`, {}, args.bookId);
    await notifyAuthorOfPublishResult({
      authorId: args.userId,
      authorEmail,
      bookId: args.bookId,
      bookTitle: book.title,
      partner: args.partner,
      outcome: "failure",
      message: msg,
      submissionId,
    });
    return;
  }
  const metadata = buildMetadata(book);

  let result: PartnerPublishResult;
  try {
    if (args.partner === "draft2digital") {
      const apiKey = credentials.apiKey || credentials.accessToken || credentials.token;
      if (!apiKey) throw makePartnerError("Saved Draft2Digital credentials are missing an apiKey field.");
      result = await publishToDraft2Digital({ apiKey, epub, metadata });
    } else {
      result = await publishToAmazonKdp({
        credentials,
        epub,
        metadata,
        signal: controller.signal,
        isCancelled,
        onStatusUrl: (statusUrl) => {
          setInFlightStatusUrl(submissionId, statusUrl);
          // Persist the bridge status URL on the row so a startup sweeper can
          // resume polling after a server restart instead of leaving the row
          // hanging in `awaiting_asin` forever.
          void persistStatusUrl(submissionId, statusUrl);
        },
        onAwaitingAsin: () => updateSubmissionProgress(submissionId, {
          status: "awaiting_asin",
          message: `Uploaded "${book.title}" to Amazon KDP. Waiting for an ASIN…`,
        }, args.bookId),
      });
    }
  } catch (e: any) {
    const err = e as PartnerError;
    // If the author cancelled, the row was already marked failed by
    // `cancelSubmission` and the author was notified there. Do not
    // overwrite that message or fire a second failure notification.
    if (isCancelled()) return;
    if (err.authFailure) {
      // Flip the saved row to `needs_reconnect` (not `revoked`) so the panel
      // surfaces a Reconnect CTA instead of silently dropping the row. The
      // periodic re-verify worker uses the same status when Amazon rejects
      // the saved login between publishes.
      await db
        .update(distributionPartnerCredentials)
        .set({
          status: "needs_reconnect",
          metadata: sql`COALESCE(${distributionPartnerCredentials.metadata}, '{}'::jsonb) || ${JSON.stringify({
            lastVerifiedAt: new Date().toISOString(),
            lastVerificationOk: false,
            lastVerificationError: err.message,
          })}::jsonb`,
          updatedAt: new Date(),
        })
        .where(eq(distributionPartnerCredentials.id, credentialId));
    }
    await markSubmissionFailed(submissionId, err.message, (err.responseBody as any) ?? {}, args.bookId);
    await notifyAuthorOfPublishResult({
      authorId: args.userId,
      authorEmail,
      bookId: args.bookId,
      bookTitle: book.title,
      partner: args.partner,
      outcome: "failure",
      message: err.message,
      submissionId,
      authFailure: !!err.authFailure,
    });
    return;
  }

  // Race: the partner returned success at the same time the author hit
  // cancel. Honor the cancellation — the row has already been marked
  // failed and we should not flip it back to `submitted`.
  if (isCancelled()) return;

  const [savedRow] = await db
    .update(bookDistributionSubmissions)
    .set({
      status: "submitted",
      externalId: result.externalId,
      listingUrl: result.listingUrl,
      message: result.message,
      response: (result.response as any) ?? {},
      updatedAt: new Date(),
    })
    .where(eq(bookDistributionSubmissions.id, submissionId))
    .returning();

  invalidatePublicListingsForBook(args.bookId);

  await notifyAuthorOfPublishResult({
    authorId: args.userId,
    authorEmail,
    bookId: args.bookId,
    bookTitle: book.title,
    partner: args.partner,
    outcome: "success",
    message: result.message,
    listingUrl: result.listingUrl ?? null,
    externalId: result.externalId ?? null,
    submissionId: savedRow?.id ?? submissionId,
  });
  } finally {
    clearInFlight(submissionId);
    // Keep the cancellation marker around briefly so any straggling
    // poll iteration can observe it, then clean up.
    if (cancelledSubmissions.has(submissionId)) {
      setTimeout(() => cancelledSubmissions.delete(submissionId), 30_000).unref?.();
    }
  }
}

async function updateSubmissionProgress(
  id: number,
  patch: { status: string; message?: string },
  bookId?: number,
): Promise<void> {
  await db
    .update(bookDistributionSubmissions)
    .set({
      status: patch.status,
      ...(patch.message ? { message: patch.message } : {}),
      updatedAt: new Date(),
    })
    .where(eq(bookDistributionSubmissions.id, id));
  invalidatePublicListingsForBook(bookId);
}

async function markSubmissionFailed(
  id: number,
  message: string,
  response: any,
  bookId?: number,
): Promise<void> {
  await db
    .update(bookDistributionSubmissions)
    .set({
      status: "failed",
      message,
      response: response ?? {},
      updatedAt: new Date(),
    })
    .where(eq(bookDistributionSubmissions.id, id));
  invalidatePublicListingsForBook(bookId);
}

/**
 * Best-effort: tell the KDP bridge to abort an in-flight job. Bridges that
 * implement the optional cancellation endpoint expose either
 * `POST {statusUrl}/cancel` or `DELETE {statusUrl}` — we try the POST first
 * and fall back to DELETE. Failures are logged but do not block the
 * caller's response: the local row has already been marked failed and
 * polling has been aborted.
 */
async function tellBridgeToAbort(statusUrl: string): Promise<void> {
  const cancelUrl = statusUrl.endsWith("/") ? `${statusUrl}cancel` : `${statusUrl}/cancel`;
  try {
    const res = await fetch(cancelUrl, { method: "POST", headers: bridgeAuthHeaders() });
    if (res.ok || res.status === 404 || res.status === 204) return;
  } catch (e: any) {
    console.warn(`KDP bridge cancel POST failed (${e?.message || e}); trying DELETE`);
  }
  try {
    await fetch(statusUrl, { method: "DELETE", headers: bridgeAuthHeaders() });
  } catch (e: any) {
    console.warn(`KDP bridge cancel DELETE failed: ${e?.message || e}`);
  }
}

/**
 * Cancel an in-flight partner submission on the author's behalf. Marks the
 * row failed with a clear "cancelled by author" message, aborts any
 * outstanding upload/poll fetch, and asks the bridge to abort if it
 * exposes a cancellation endpoint. Returns the updated row.
 *
 * Throws a `PartnerError` (with `partnerStatus`) for the route layer to
 * map to HTTP 404 / 403 / 409 when the row is missing, owned by another
 * user, or already in a terminal state.
 */
export async function cancelSubmission(args: {
  submissionId: number;
  userId: string;
  cancelledByAdmin?: boolean;
}): Promise<BookDistributionSubmission> {
  const { submissionId, userId, cancelledByAdmin = false } = args;
  const [row] = await db
    .select()
    .from(bookDistributionSubmissions)
    .where(eq(bookDistributionSubmissions.id, submissionId))
    .limit(1);
  if (!row) throw makePartnerError("Submission not found", { partnerStatus: 404 });
  if (!cancelledByAdmin && row.userId !== userId) {
    throw makePartnerError("You can only cancel your own submissions", { partnerStatus: 403 });
  }
  // Admins can also cancel `manual_review` rows sitting in the KDP upload
  // queue; authors only see in-flight rows in their own UI.
  const inFlight =
    row.status === "uploading" ||
    row.status === "awaiting_asin" ||
    row.status === "pending" ||
    (cancelledByAdmin && row.status === "manual_review");
  if (!inFlight) {
    throw makePartnerError(
      `Submission is already ${row.status} and cannot be cancelled.`,
      { partnerStatus: 409 },
    );
  }

  // 1. Mark the cancellation locally before any awaits so the background
  //    runner sees it on its next checkpoint.
  cancelledSubmissions.add(submissionId);
  const entry = inFlightControllers.get(submissionId);
  try { entry?.controller.abort(); } catch { /* abort is best-effort */ }

  // 2. Update the row so the UI reflects the cancellation immediately.
  const cancelMessage = cancelledByAdmin ? "Cancelled by admin." : "Cancelled by author.";
  const cancelMeta: Record<string, unknown> = {
    cancelledAt: new Date().toISOString(),
  };
  if (cancelledByAdmin) {
    cancelMeta.cancelledByAdmin = true;
    cancelMeta.cancelledByAdminId = userId;
  } else {
    cancelMeta.cancelledByAuthor = true;
  }
  const [updated] = await db
    .update(bookDistributionSubmissions)
    .set({
      status: "failed",
      message: cancelMessage,
      response: { ...(row.response as any || {}), ...cancelMeta },
      updatedAt: new Date(),
    })
    .where(eq(bookDistributionSubmissions.id, submissionId))
    .returning();

  invalidatePublicListingsForBook(row.bookId);

  // 3. Best-effort: tell the bridge to abort. Don't await long network
  //    calls — the local state is already correct.
  if (entry?.statusUrl) {
    void tellBridgeToAbort(entry.statusUrl).catch((e) => {
      console.warn(`KDP bridge abort for submission ${submissionId} failed:`, e?.message ?? e);
    });
  }

  // 4. Confirm the cancellation in the author's notification feed. This is
  //    a normal-priority notification (not a failure) so it does not trigger
  //    the partner-failure email path.
  try {
    let bookTitle = `Book #${row.bookId}`;
    try {
      const [book] = await db
        .select({ title: books.title })
        .from(books)
        .where(eq(books.id, row.bookId))
        .limit(1);
      if (book?.title) bookTitle = book.title;
    } catch (e: any) {
      console.warn(
        `Failed to look up book title for cancelled submission ${submissionId}:`,
        e?.message ?? e,
      );
    }
    const label = partnerLabel(row.partner);
    await storage.createNotification({
      userId: row.userId,
      type: `${row.partner}_publish_cancelled`,
      title: cancelledByAdmin
        ? `BookBridge support cancelled your ${label} submission`
        : `You cancelled the ${label} submission`,
      message: cancelledByAdmin
        ? `A BookBridge admin cancelled the ${label} submission for "${bookTitle}". Contact support if you weren't expecting this.`
        : `You cancelled the ${label} submission for "${bookTitle}".`,
      priority: cancelledByAdmin ? "high" : "normal",
      actionUrl: "/self-publishing-marketplace",
      metadata: {
        partner: row.partner,
        bookId: row.bookId,
        submissionId,
        cancelledByAdmin: cancelledByAdmin || undefined,
      },
    } as any);
  } catch (e: any) {
    console.error(
      `Failed to notify author ${row.userId} of cancelled submission ${submissionId}:`,
      e?.message ?? e,
    );
  }

  return updated;
}

/**
 * Stash the bridge's `statusUrl` onto the row's `response` jsonb so the boot
 * sweeper can resume polling after a server restart. Best-effort: if the merge
 * fails we just log — the in-memory tracker still drives the live request.
 */
async function persistStatusUrl(submissionId: number, statusUrl: string): Promise<void> {
  try {
    const [row] = await db
      .select({ response: bookDistributionSubmissions.response })
      .from(bookDistributionSubmissions)
      .where(eq(bookDistributionSubmissions.id, submissionId))
      .limit(1);
    const merged = { ...((row?.response as any) || {}), statusUrl };
    await db
      .update(bookDistributionSubmissions)
      .set({ response: merged, updatedAt: new Date() })
      .where(eq(bookDistributionSubmissions.id, submissionId));
  } catch (e: any) {
    console.warn(
      `Failed to persist KDP statusUrl for submission ${submissionId}:`,
      e?.message ?? e,
    );
  }
}

/**
 * Resume polling an Amazon KDP submission whose status URL is known. Used by
 * recovery sweeps to pick up rows that were left in `awaiting_asin`.
 */
async function resumeAmazonKdpSubmission(
  row: BookDistributionSubmission,
  statusUrl: string,
): Promise<void> {
  const submissionId = row.id;
  const controller = registerInFlight(
    submissionId,
    (process.env.AMAZON_KDP_API_BASE || "").replace(/\/+$/, "") || undefined,
  );
  setInFlightStatusUrl(submissionId, statusUrl);
  const isCancelled = () => cancelledSubmissions.has(submissionId);

  let bookTitle = `Book #${row.bookId}`;
  let authorEmail: string | null = null;
  try {
    const [book] = await db
      .select({ title: books.title })
      .from(books)
      .where(eq(books.id, row.bookId))
      .limit(1);
    if (book?.title) bookTitle = book.title;
    const [author] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, row.userId))
      .limit(1);
    authorEmail = author?.email ?? null;
  } catch (e: any) {
    console.warn(
      `Recovery: failed to load book/author metadata for submission ${submissionId}:`,
      e?.message ?? e,
    );
  }

  try {
    const polled = await pollKdpBridgeForAsin(statusUrl, {
      signal: controller.signal,
      isCancelled,
    });
    if (isCancelled()) return;
    if (!polled.asin) {
      throw makePartnerError(
        "Amazon KDP bridge finished without returning an ASIN.",
        { responseBody: polled.json },
      );
    }
    const message = `Published to Amazon KDP (ASIN ${polled.asin}).`;
    const [savedRow] = await db
      .update(bookDistributionSubmissions)
      .set({
        status: "submitted",
        externalId: String(polled.asin),
        listingUrl: polled.listingUrl,
        message,
        response: (polled.json as any) ?? {},
        updatedAt: new Date(),
      })
      .where(eq(bookDistributionSubmissions.id, submissionId))
      .returning();

    invalidatePublicListingsForBook(row.bookId);

    await notifyAuthorOfPublishResult({
      authorId: row.userId,
      authorEmail,
      bookId: row.bookId,
      bookTitle,
      partner: "amazon_kdp",
      outcome: "success",
      message,
      listingUrl: polled.listingUrl ?? null,
      externalId: String(polled.asin),
      submissionId: savedRow?.id ?? submissionId,
    });
  } catch (e: any) {
    if (isCancelled()) return;
    const err = e as PartnerError;
    await markSubmissionFailed(submissionId, err.message, (err.responseBody as any) ?? {}, row.bookId);
    await notifyAuthorOfPublishResult({
      authorId: row.userId,
      authorEmail,
      bookId: row.bookId,
      bookTitle,
      partner: "amazon_kdp",
      outcome: "failure",
      message: err.message,
      submissionId,
      authFailure: !!err.authFailure,
    });
  } finally {
    clearInFlight(submissionId);
  }
}

/**
 * Mark an orphaned in-flight submission failed and notify the author through
 * the same channels as any other failure. Used when a recovery sweep can't
 * resume a row (no status URL, different partner, or bridge no longer
 * configured).
 */
async function failOrphanedSubmission(
  row: BookDistributionSubmission,
  reason: "server_restart" | "timeout" = "server_restart",
): Promise<void> {
  const message = reason === "timeout"
    ? "This submission has been stuck in progress too long to recover. Please retry the publish."
    : "Server restarted while this submission was in flight. Please retry the publish.";
  try {
    await markSubmissionFailed(row.id, message, {
      ...((row.response as any) || {}),
      ...(reason === "server_restart" ? { serverRestarted: true } : { recoveryTimedOut: true }),
      orphanedAt: new Date().toISOString(),
    }, row.bookId);
  } catch (e: any) {
    console.error(
      `Failed to mark orphaned submission ${row.id} failed:`,
      e?.message ?? e,
    );
    return;
  }

  let bookTitle = `Book #${row.bookId}`;
  let authorEmail: string | null = null;
  try {
    const [book] = await db
      .select({ title: books.title })
      .from(books)
      .where(eq(books.id, row.bookId))
      .limit(1);
    if (book?.title) bookTitle = book.title;
  } catch { /* best-effort */ }
  try {
    const [author] = await db
      .select({ email: users.email })
      .from(users)
      .where(eq(users.id, row.userId))
      .limit(1);
    authorEmail = author?.email ?? null;
  } catch { /* best-effort */ }

  await notifyAuthorOfPublishResult({
    authorId: row.userId,
    authorEmail,
    bookId: row.bookId,
    bookTitle,
    partner: row.partner as DistributionPartner,
    outcome: "failure",
    message,
    submissionId: row.id,
  });
}

/**
 * Reconcile any `book_distribution_submissions` rows that are in an in-flight
 * state (`uploading`, `awaiting_asin`, `pending`). The in-process background
 * runner doesn't survive a restart, and a later periodic sweep also catches
 * rows stranded without a process restart.
 *
 * For Amazon KDP rows that recorded a bridge `statusUrl`, we resume polling
 * the bridge — the bridge is the source of truth for whether the submission
 * eventually got an ASIN. Anything else (uploads that never reached the
 * bridge, partners without a resume hook, missing bridge config) is marked
 * failed with a recovery-specific message and the author is notified.
 *
 * With no options this preserves the boot behavior and examines every
 * in-flight row. Periodic callers can provide `staleAfterMs` to leave newly
 * created rows alone while another process or runner still has time to finish.
 * The in-flight controller map is per-process, so rows already being driven by
 * this process are always skipped.
 */
export async function recoverInFlightSubmissions(): Promise<{
  resumed: number;
  failed: number;
}>;
export async function recoverInFlightSubmissions(options: {
  staleAfterMs?: number;
  reason?: "server_restart" | "timeout";
}): Promise<{
  resumed: number;
  failed: number;
}>;
export async function recoverInFlightSubmissions(options: {
  staleAfterMs?: number;
  reason?: "server_restart" | "timeout";
} = {}): Promise<{
  resumed: number;
  failed: number;
}> {
  let rows: BookDistributionSubmission[];
  try {
    rows = await db
      .select()
      .from(bookDistributionSubmissions)
      .where(
        or(
          eq(bookDistributionSubmissions.status, "uploading"),
          eq(bookDistributionSubmissions.status, "awaiting_asin"),
          eq(bookDistributionSubmissions.status, "pending"),
        ),
      );
  } catch (e: any) {
    console.error(
      "Distribution recovery: failed to query in-flight submissions:",
      e?.message ?? e,
    );
    return { resumed: 0, failed: 0 };
  }

  let resumed = 0;
  let failed = 0;
  for (const row of rows) {
    // Skip rows that this process is already driving (e.g. tests calling the
    // sweeper after starting a submission in the same process).
    if (inFlightControllers.has(row.id)) continue;

    if (options.staleAfterMs !== undefined) {
      const lastActivity = row.updatedAt ?? row.createdAt;
      const lastActivityMs = lastActivity ? new Date(lastActivity).getTime() : Number.NaN;
      if (Number.isFinite(lastActivityMs) && Date.now() - lastActivityMs < options.staleAfterMs) {
        continue;
      }
    }

    const statusUrl = (row.response as any)?.statusUrl as string | undefined;
    const canResume =
      row.partner === "amazon_kdp" &&
      row.status === "awaiting_asin" &&
      !!statusUrl &&
      isAmazonKdpBridgeConfigured();

    if (canResume) {
      void resumeAmazonKdpSubmission(row, statusUrl!).catch((e) => {
        console.error(
          `Distribution recovery: resume failed for submission ${row.id}:`,
          e?.message ?? e,
        );
      });
      resumed++;
    } else {
      try {
        await failOrphanedSubmission(row, options.reason);
      } catch (e: any) {
        console.error(
          `Distribution recovery: failed to orphan submission ${row.id}:`,
          e?.message ?? e,
        );
      }
      failed++;
    }
  }

  if (resumed + failed > 0) {
    const sweepLabel = options.reason === "timeout"
      ? "periodic stale sweep"
      : "server restart sweep";
    console.log(
      `📦 Distribution recovery: ${resumed} resumed, ${failed} marked failed (${sweepLabel}).`,
    );
  }
  return { resumed, failed };
}

let recoveryWorkerStarted = false;
let recoveryWorkerTimer: ReturnType<typeof setInterval> | null = null;
let recoverySweepInProgress = false;

/**
 * Start periodic reconciliation for submissions that have been in flight
 * longer than the configured stale timeout. The boot sweep is still invoked
 * separately by server/index.ts so startup recovery remains immediate.
 *
 * `DISTRIBUTION_RECOVERY_INTERVAL_MS` controls the cadence (default five
 * minutes), while `DISTRIBUTION_RECOVERY_STALE_TIMEOUT_MS` controls how long
 * a row must be unchanged before the periodic sweep handles it (default
 * fifteen minutes). The timer is idempotent and does not keep a process alive
 * during shutdown.
 */
export function startDistributionRecoveryWorker(): void {
  if (recoveryWorkerStarted) return;
  recoveryWorkerStarted = true;

  const intervalMs = readPositiveDurationEnv(
    "DISTRIBUTION_RECOVERY_INTERVAL_MS",
    DEFAULT_DISTRIBUTION_RECOVERY_INTERVAL_MS,
  );
  const staleAfterMs = readPositiveDurationEnv(
    "DISTRIBUTION_RECOVERY_STALE_TIMEOUT_MS",
    DEFAULT_DISTRIBUTION_RECOVERY_STALE_TIMEOUT_MS,
  );

  recoveryWorkerTimer = setInterval(() => {
    if (recoverySweepInProgress) {
      console.warn("Distribution recovery sweep still running; skipping overlapping tick.");
      return;
    }

    recoverySweepInProgress = true;
    void recoverInFlightSubmissions({
      staleAfterMs,
      reason: "timeout",
    })
      .catch((e) =>
        console.warn("Distribution periodic recovery sweep failed:", e?.message ?? e),
      )
      .finally(() => {
        recoverySweepInProgress = false;
      });
  }, intervalMs);
  recoveryWorkerTimer.unref?.();

  console.log(
    `Distribution recovery worker started (every ${intervalMs}ms; stale after ${staleAfterMs}ms).`,
  );
}

export function stopDistributionRecoveryWorker(): void {
  if (recoveryWorkerTimer) {
    clearInterval(recoveryWorkerTimer);
    recoveryWorkerTimer = null;
  }
  recoveryWorkerStarted = false;
}

export async function listSubmissionsForUser(userId: string, opts: { partner?: DistributionPartner; bookId?: number } = {}) {
  const conditions = [eq(bookDistributionSubmissions.userId, userId)];
  if (opts.partner) conditions.push(eq(bookDistributionSubmissions.partner, opts.partner));
  if (opts.bookId) conditions.push(eq(bookDistributionSubmissions.bookId, opts.bookId));
  return db
    .select()
    .from(bookDistributionSubmissions)
    .where(and(...conditions))
    .orderBy(desc(bookDistributionSubmissions.createdAt))
    .limit(100);
}

/**
 * Public-facing variant: returns the latest live retailer listings for a book
 * (only `submitted` rows with a listing URL), so reader-facing pages can show
 * "available on Amazon / D2D" badges without leaking failed/pending attempts.
 */
export async function listPublicListingsForBook(bookId: number) {
  const now = Date.now();
  const cached = publicListingsCache.get(bookId);
  if (cached && cached.expiresAt > now) {
    return cached.rows;
  }
  const rows = await db
    .select({
      id: bookDistributionSubmissions.id,
      bookId: bookDistributionSubmissions.bookId,
      partner: bookDistributionSubmissions.partner,
      status: bookDistributionSubmissions.status,
      externalId: bookDistributionSubmissions.externalId,
      listingUrl: bookDistributionSubmissions.listingUrl,
      message: bookDistributionSubmissions.message,
      createdAt: bookDistributionSubmissions.createdAt,
      updatedAt: bookDistributionSubmissions.updatedAt,
    })
    .from(bookDistributionSubmissions)
    .where(and(
      eq(bookDistributionSubmissions.bookId, bookId),
      eq(bookDistributionSubmissions.status, 'submitted'),
    ))
    .orderBy(desc(bookDistributionSubmissions.updatedAt));
  const latestByPartner = new Map<string, typeof rows[number]>();
  for (const row of rows) {
    if (!row.listingUrl) continue;
    if (!latestByPartner.has(row.partner)) latestByPartner.set(row.partner, row);
  }
  const result = Array.from(latestByPartner.values()).sort((a, b) => a.partner.localeCompare(b.partner));
  publicListingsCache.set(bookId, { expiresAt: now + PUBLIC_LISTINGS_TTL_MS, rows: result });
  return result;
}
