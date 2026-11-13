import type { Request } from "express";
import type { IncomingMessage, ServerResponse } from "http";

/**
 * Stripe signs the exact bytes it sends. `stripe.webhooks.constructEvent`
 * must therefore receive the raw request body (Buffer or string), not the
 * object produced by `express.json()`.
 *
 * The global JSON parser in server/index.ts runs before every route, so
 * webhook handlers previously received a parsed object and signature
 * verification always failed ("Webhook payload must be provided as a string
 * or a Buffer"). We keep the parsed `req.body` for compatibility and capture
 * the original bytes alongside it for these paths only.
 */
export const STRIPE_WEBHOOK_PATHS: readonly string[] = [
  "/api/stripe-webhook",
  "/api/subscription/webhook",
  "/api/stripe/webhook",
  "/api/organizations/billing/webhook",
  "/api/webhooks/stripe",
];
export const CANONICAL_STRIPE_WEBHOOK = "/api/stripe/webhook";
export const RETIRED_STRIPE_WEBHOOKS = STRIPE_WEBHOOK_PATHS.filter(
  path => path !== CANONICAL_STRIPE_WEBHOOK,
);

type RawBodyRequest = IncomingMessage & { originalUrl?: string; rawBody?: Buffer };

function pathOf(req: RawBodyRequest): string {
  const url = req.originalUrl ?? req.url ?? "";
  const q = url.indexOf("?");
  const p = q >= 0 ? url.slice(0, q) : url;
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

export function isStripeWebhookPath(req: RawBodyRequest): boolean {
  return STRIPE_WEBHOOK_PATHS.includes(pathOf(req));
}

/**
 * `verify` hook for express.json / express.urlencoded: stores a copy of the
 * raw bytes on `req.rawBody` for Stripe webhook paths.
 */
export function captureStripeRawBody(
  req: IncomingMessage,
  _res: ServerResponse,
  buf: Buffer,
): void {
  const r = req as RawBodyRequest;
  if (isStripeWebhookPath(r)) {
    r.rawBody = Buffer.from(buf);
  }
}

export class MissingRawBodyError extends Error {
  constructor() {
    super(
      "Stripe webhook raw body was not captured; ensure captureStripeRawBody runs in the body parser",
    );
  }
}

/** Raw payload for `constructEvent`. Throws if it was not captured. */
export function getStripeWebhookPayload(req: Request): Buffer {
  const raw = (req as Request & { rawBody?: Buffer }).rawBody;
  if (!raw || !Buffer.isBuffer(raw)) throw new MissingRawBodyError();
  return raw;
}
