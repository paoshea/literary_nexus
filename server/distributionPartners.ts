import { db } from "./db";
import {
  books,
  users,
  distributionPartnerCredentials,
  bookDistributionSubmissions,
  type BookDistributionSubmission,
} from "../shared/schema";
import { and, desc, eq, or } from "drizzle-orm";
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

async function pollKdpBridgeForAsin(statusUrl: string): Promise<{
  json: any;
  asin?: string;
  listingUrl?: string;
}> {
  const deadline = Date.now() + KDP_POLL_TIMEOUT_MS;
  let lastJson: any = null;
  while (Date.now() < deadline) {
    let res: Response;
    try {
      res = await fetch(statusUrl, { headers: bridgeAuthHeaders() });
    } catch (e: any) {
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
    await new Promise((r) => setTimeout(r, KDP_POLL_INTERVAL_MS));
  }
  throw makePartnerError(
    "Timed out waiting for the Amazon KDP bridge to assign an ASIN. The submission is still in flight; check the partner submissions panel.",
    { responseBody: lastJson },
  );
}

async function publishToAmazonKdp(args: {
  credentials: Record<string, any>;
  epub: { filename: string; buffer: Buffer };
  metadata: Record<string, any>;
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
    });
  } catch (e: any) {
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
    const polled = await pollKdpBridgeForAsin(statusUrl);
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
 * Publish a single book to a partner. Persists a `bookDistributionSubmissions`
 * row for every attempt (success or failure), and revokes the credential
 * when the partner returns an auth-class error so the UI shows that the
 * connection is no longer valid.
 */
export async function publishBookToPartner(args: {
  userId: string;
  bookId: number;
  partner: DistributionPartner;
}): Promise<BookDistributionSubmission> {
  const [book] = await db.select().from(books).where(eq(books.id, args.bookId)).limit(1);
  if (!book) throw makePartnerError("Book not found", { partnerStatus: 404 });
  if (book.authorUserId !== args.userId) {
    throw makePartnerError("You can only publish your own books", { partnerStatus: 403 });
  }

  const epub = await SelfPublishingService.generateEpub(args.bookId, args.userId);
  const metadata = {
    title: book.title,
    author: book.author,
    description: book.description || "",
    isbn: book.isbn || undefined,
    genre: book.genre || book.category || undefined,
    tags: book.tags || [],
    price: book.price ? Number(book.price) : undefined,
    language: "en",
  };

  // Amazon KDP without an authorised bridge: queue for manual review by an
  // admin instead of failing. Honest, fast, and uses real data — admins
  // download the bundle, upload at kdp.amazon.com, and complete the
  // submission with the resulting ASIN.
  if (args.partner === "amazon_kdp" && !isAmazonKdpBridgeConfigured()) {
    const [author] = await db.select({ email: users.email }).from(users).where(eq(users.id, args.userId)).limit(1);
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
    try {
      await persistManualBundle(pendingRow.id, epub);
    } catch (e: any) {
      console.error("Failed to persist KDP manual bundle:", e?.message ?? e);
    }
    await notifyAdminsOfManualReview({
      submissionId: pendingRow.id,
      bookId: args.bookId,
      bookTitle: book.title,
      authorEmail: author?.email ?? null,
    });
    return pendingRow;
  }

  const { rowId: credentialId, credentials } = await loadActiveCredentials(args.userId, args.partner);

  let result: PartnerPublishResult;
  try {
    if (args.partner === "draft2digital") {
      const apiKey = credentials.apiKey || credentials.accessToken || credentials.token;
      if (!apiKey) throw makePartnerError("Saved Draft2Digital credentials are missing an apiKey field.");
      result = await publishToDraft2Digital({ apiKey, epub, metadata });
    } else {
      result = await publishToAmazonKdp({ credentials, epub, metadata });
    }
  } catch (e: any) {
    const err = e as PartnerError;
    if (err.authFailure) {
      // Mark the credential row revoked so the UI prompts a re-connect.
      await db
        .update(distributionPartnerCredentials)
        .set({ status: "revoked", updatedAt: new Date() })
        .where(eq(distributionPartnerCredentials.id, credentialId));
    }
    const [failedRow] = await db
      .insert(bookDistributionSubmissions)
      .values({
        userId: args.userId,
        bookId: args.bookId,
        partner: args.partner,
        status: "failed",
        message: err.message,
        response: (err.responseBody as any) ?? {},
      })
      .returning();
    throw Object.assign(err, { submission: failedRow });
  }

  const [savedRow] = await db
    .insert(bookDistributionSubmissions)
    .values({
      userId: args.userId,
      bookId: args.bookId,
      partner: args.partner,
      status: "submitted",
      externalId: result.externalId,
      listingUrl: result.listingUrl,
      message: result.message,
      response: (result.response as any) ?? {},
    })
    .returning();

  return savedRow;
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
