import express, { type Express } from "express";
import { captureStripeRawBody } from "./stripe-webhook-payload";

/**
 * Global request body parsers. Kept in one place so tests exercise the exact
 * production configuration (including raw-body capture for Stripe webhooks).
 */
export function installBodyParsers(app: Express): void {
  app.use(
    express.json({
      limit: "10mb",
      type: ["application/json", "text/plain"],
      verify: captureStripeRawBody,
    }),
  );
  app.use(express.urlencoded({ extended: false, limit: "10mb" }));
}
