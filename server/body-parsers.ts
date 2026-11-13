import express, { type Express } from "express";
import { captureStripeRawBody, RETIRED_STRIPE_WEBHOOKS } from "./stripe-webhook-payload";

/**
 * Global request body parsers. Kept in one place so tests exercise the exact
 * production configuration (including raw-body capture for Stripe webhooks).
 */
export function installBodyParsers(app: Express): void {
  // Retired endpoints must not reach old routers or the SPA fallback.
  app.use(RETIRED_STRIPE_WEBHOOKS, (_req, res) => {
    res.status(410).json({ error: "Webhook endpoint retired; use /api/stripe/webhook" });
  });
  app.use(
    express.json({
      limit: "10mb",
      type: ["application/json", "text/plain"],
      verify: captureStripeRawBody,
    }),
  );
  app.use(express.urlencoded({ extended: false, limit: "10mb" }));
}
