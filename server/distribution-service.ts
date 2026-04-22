/**
 * Distribution Service — pushes a generated EPUB to a third-party retail/aggregator
 * partner and records every attempt in `book_distributions`.
 *
 * Reality check on the two partners we currently support:
 *   - Draft2Digital: has a documented JSON API at https://draft2digital.com/api/v2/
 *     (multi-retailer aggregator). We POST the EPUB + metadata as multipart/form-data
 *     and record the returned book id / dashboard URL.
 *   - Amazon KDP: does NOT expose a public upload API. Authors must use the KDP
 *     dashboard at https://kdp.amazon.com. For this partner we package the EPUB +
 *     a Kindle-friendly metadata.json into a zip the user can hand-upload, and we
 *     log the attempt with status `manual_export` so it appears in distribution
 *     history alongside D2D pushes.
 */

import JSZip from "jszip";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import {
  bookDistributions,
  distributionPartnerCredentials,
  books,
  type Book,
} from "../shared/schema";
import { decryptSecret } from "./secrets-vault";
import { SelfPublishingService } from "./selfPublishing";

export type Partner = "amazon_kdp" | "draft2digital";

export const SUPPORTED_PARTNERS: Partner[] = ["amazon_kdp", "draft2digital"];

const D2D_API_BASE =
  process.env.DRAFT2DIGITAL_API_BASE || "https://draft2digital.com/api/v2";

interface PublishOutcome {
  status: "succeeded" | "failed" | "manual_export";
  externalId?: string;
  externalUrl?: string;
  errorMessage?: string;
  responsePayload?: unknown;
}

function buildMetadata(book: Book) {
  return {
    title: book.title,
    author: (book as any).authorName || "",
    description: book.description || "",
    isbn: (book as any).isbn || undefined,
    language: (book as any).language || "en",
    categories: (book as any).categories || [],
    keywords: (book as any).tags || [],
    price: (book as any).price || undefined,
  };
}

async function getActiveCredentials(userId: string, partner: Partner) {
  const [row] = await db
    .select()
    .from(distributionPartnerCredentials)
    .where(
      and(
        eq(distributionPartnerCredentials.userId, userId),
        eq(distributionPartnerCredentials.partner, partner),
        eq(distributionPartnerCredentials.status, "active"),
      ),
    )
    .limit(1);
  if (!row) return null;
  try {
    return decryptSecret<Record<string, any>>(row.credentials as any);
  } catch (e: any) {
    throw new Error(
      `Stored credentials for ${partner} could not be decrypted: ${e?.message || e}`,
    );
  }
}

async function publishToDraft2Digital(
  book: Book,
  epub: { buffer: Buffer; filename: string },
  creds: Record<string, any>,
): Promise<PublishOutcome> {
  const apiKey = creds.apiKey || creds.api_key || creds.token;
  if (!apiKey) {
    return {
      status: "failed",
      errorMessage:
        "Draft2Digital credentials are missing an `apiKey` field. Reconnect the partner with your D2D API key.",
    };
  }
  const metadata = buildMetadata(book);
  const form = new FormData();
  form.append("title", metadata.title);
  form.append("author", metadata.author);
  if (metadata.description) form.append("description", metadata.description);
  if (metadata.isbn) form.append("isbn", metadata.isbn);
  form.append("language", metadata.language);
  if (Array.isArray(metadata.categories)) {
    for (const c of metadata.categories) form.append("categories[]", String(c));
  }
  if (Array.isArray(metadata.keywords)) {
    for (const k of metadata.keywords) form.append("keywords[]", String(k));
  }
  if (metadata.price != null) form.append("price", String(metadata.price));
  form.append(
    "epub",
    new Blob([epub.buffer], { type: "application/epub+zip" }),
    epub.filename,
  );

  let resp: Response;
  try {
    resp = await fetch(`${D2D_API_BASE}/books`, {
      method: "POST",
      headers: { "X-API-KEY": apiKey, Accept: "application/json" },
      body: form,
    });
  } catch (e: any) {
    return {
      status: "failed",
      errorMessage: `Network error calling Draft2Digital: ${e?.message || e}`,
    };
  }

  let body: any = null;
  const text = await resp.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { raw: text };
  }

  if (!resp.ok) {
    const msg =
      (body && (body.message || body.error || body.detail)) ||
      `Draft2Digital returned HTTP ${resp.status}`;
    return {
      status: "failed",
      errorMessage: String(msg),
      responsePayload: { httpStatus: resp.status, body },
    };
  }

  const externalId = body?.id || body?.book_id || body?.bookId;
  const externalUrl =
    body?.dashboard_url ||
    body?.url ||
    (externalId
      ? `https://draft2digital.com/book/${externalId}`
      : undefined);
  return {
    status: "succeeded",
    externalId: externalId ? String(externalId) : undefined,
    externalUrl,
    responsePayload: body,
  };
}

async function publishToAmazonKDP(): Promise<PublishOutcome> {
  // KDP has no self-service public upload API. Surface this clearly.
  return {
    status: "failed",
    errorMessage:
      "Amazon KDP does not offer a public upload API for individual authors. Use GET /api/books/:bookId/distribution/kdp-bundle to download an EPUB + metadata.json bundle and upload it manually at https://kdp.amazon.com.",
  };
}

export async function publishBookToPartner(opts: {
  userId: string;
  bookId: number;
  partner: Partner;
}): Promise<{
  attemptId: number;
  outcome: PublishOutcome;
}> {
  const { userId, bookId, partner } = opts;

  // Insert pending row first so the attempt is logged even if generation fails.
  const [pending] = await db
    .insert(bookDistributions)
    .values({
      userId,
      bookId,
      partner,
      status: "pending",
      requestPayload: { partner, bookId },
    })
    .returning({ id: bookDistributions.id });

  const finalize = async (outcome: PublishOutcome) => {
    await db
      .update(bookDistributions)
      .set({
        status: outcome.status,
        externalId: outcome.externalId ?? null,
        externalUrl: outcome.externalUrl ?? null,
        errorMessage: outcome.errorMessage ?? null,
        responsePayload: (outcome.responsePayload ?? {}) as any,
        updatedAt: new Date(),
      })
      .where(eq(bookDistributions.id, pending.id));
    return { attemptId: pending.id, outcome };
  };

  // Fetch book
  const [book] = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
  if (!book) {
    return finalize({
      status: "failed",
      errorMessage: `Book ${bookId} not found`,
    });
  }

  // Fetch credentials (KDP path skips this — there is no API anyway).
  let creds: Record<string, any> | null = null;
  if (partner !== "amazon_kdp") {
    try {
      creds = await getActiveCredentials(userId, partner);
    } catch (e: any) {
      return finalize({ status: "failed", errorMessage: e.message });
    }
    if (!creds) {
      return finalize({
        status: "failed",
        errorMessage: `No active credentials for ${partner}. Connect the partner first.`,
      });
    }
  }

  // Generate the EPUB.
  let epub: { buffer: Buffer; filename: string };
  try {
    epub = await SelfPublishingService.generateEpub(bookId, userId);
  } catch (e: any) {
    return finalize({
      status: "failed",
      errorMessage: `Failed to generate EPUB: ${e?.message || e}`,
    });
  }

  // Dispatch to the partner adapter.
  try {
    if (partner === "draft2digital") {
      const outcome = await publishToDraft2Digital(book, epub, creds!);
      return finalize(outcome);
    }
    if (partner === "amazon_kdp") {
      const outcome = await publishToAmazonKDP();
      return finalize(outcome);
    }
    return finalize({
      status: "failed",
      errorMessage: `Unsupported partner: ${partner}`,
    });
  } catch (e: any) {
    return finalize({
      status: "failed",
      errorMessage: `Adapter error: ${e?.message || e}`,
    });
  }
}

/**
 * Build a manual-upload bundle for Amazon KDP: a ZIP containing the EPUB and a
 * metadata.json describing title/author/description/keywords/etc. The user
 * uploads this bundle by hand at https://kdp.amazon.com.
 *
 * Returns a Node Readable stream the route can pipe directly to the response,
 * along with the suggested filename. Also logs a `manual_export` attempt so it
 * shows up in distribution history.
 */
export async function buildKdpManualBundle(opts: {
  userId: string;
  bookId: number;
}): Promise<{ filename: string; stream: NodeJS.ReadableStream; attemptId: number }> {
  const { userId, bookId } = opts;

  const [book] = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
  if (!book) throw new Error(`Book ${bookId} not found`);

  const epub = await SelfPublishingService.generateEpub(bookId, userId);
  const metadata = buildMetadata(book);

  const [attempt] = await db
    .insert(bookDistributions)
    .values({
      userId,
      bookId,
      partner: "amazon_kdp",
      status: "manual_export",
      requestPayload: { partner: "amazon_kdp", mode: "manual_bundle" },
      responsePayload: { metadata },
    })
    .returning({ id: bookDistributions.id });

  const zip = new JSZip();
  zip.file(epub.filename, epub.buffer);
  zip.file("metadata.json", JSON.stringify(metadata, null, 2));
  zip.file(
    "README.txt",
    [
      "Amazon KDP Upload Instructions",
      "==============================",
      "",
      "Amazon KDP does not provide a public upload API, so this bundle must be",
      "uploaded by hand:",
      "",
      "1. Sign in to https://kdp.amazon.com",
      "2. Click Create > eBook",
      "3. Copy the title, author, description, and keywords from metadata.json",
      `4. Upload the EPUB file: ${epub.filename}`,
      "5. Set pricing/territory and publish",
      "",
      "Once Amazon assigns an ASIN you can record it on BookBridge so this attempt",
      "shows the resulting listing URL.",
      "",
    ].join("\n"),
  );
  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  const safeTitle = (book.title || `book-${bookId}`)
    .replace(/[^A-Za-z0-9_\-]+/g, "_")
    .slice(0, 64);
  return {
    filename: `${safeTitle}_kdp_bundle.zip`,
    buffer,
    attemptId: attempt.id,
  };
}

export async function listDistributions(opts: {
  userId: string;
  bookId?: number;
}) {
  const conditions = [eq(bookDistributions.userId, opts.userId)];
  if (opts.bookId != null) {
    conditions.push(eq(bookDistributions.bookId, opts.bookId));
  }
  return db
    .select()
    .from(bookDistributions)
    .where(and(...conditions))
    .orderBy(bookDistributions.createdAt);
}
