import type { Request, Response } from "express";
import Stripe from "stripe";
import { subscriptionService } from "./subscription-service";
import { getStripeWebhookPayload } from "./stripe-webhook-payload";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error("STRIPE_SECRET_KEY environment variable is required");
}

if (!process.env.STRIPE_WEBHOOK_SECRET) {
  throw new Error("STRIPE_WEBHOOK_SECRET environment variable is required");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export async function handleStripeWebhook(req: Request, res: Response): Promise<void> {
  const sig = req.headers["stripe-signature"] as string;
  let event: Stripe.Event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      getStripeWebhookPayload(req),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    res.status(400).send(`Webhook Error: ${err}`);
    return;
  }

  console.log(`Processing Stripe webhook: ${event.type}`);

  try {
    // Handle different event types
    switch (event.type) {
      case "customer.subscription.created":
        await subscriptionService.handleSubscriptionCreated(
          event.data.object as Stripe.Subscription
        );
        break;

      case "customer.subscription.updated":
        await subscriptionService.handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription
        );
        break;

      case "customer.subscription.deleted":
        await subscriptionService.handleSubscriptionCanceled(
          event.data.object as Stripe.Subscription
        );
        break;

      case "invoice.payment_succeeded":
        const successfulInvoice = event.data.object as any;
        // Safely handle payment_intent which may be null, undefined, or a string
        const successPaymentIntentId = typeof successfulInvoice.payment_intent === 'string' 
          ? successfulInvoice.payment_intent 
          : null;
        if (successPaymentIntentId) {
          const paymentIntent = await stripe.paymentIntents.retrieve(successPaymentIntentId);
          await subscriptionService.handlePaymentSucceeded(paymentIntent);
        }
        break;

      case "invoice.payment_failed":
        const failedInvoice = event.data.object as any;
        // Safely handle payment_intent which may be null, undefined, or a string
        const failedPaymentIntentId = typeof failedInvoice.payment_intent === 'string' 
          ? failedInvoice.payment_intent 
          : null;
        if (failedPaymentIntentId) {
          const paymentIntent = await stripe.paymentIntents.retrieve(failedPaymentIntentId);
          await subscriptionService.handlePaymentFailed(paymentIntent);
        }
        break;

      case "customer.subscription.trial_will_end":
        // Handle trial ending soon (optional notification)
        console.log("Subscription trial ending soon:", event.data.object);
        break;

      case "invoice.upcoming":
        // Handle upcoming invoice (optional notification)
        console.log("Upcoming invoice:", event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.status(500).json({ error: "Webhook processing failed" });
  }
}

export function createWebhookMiddleware() {
  return (req: Request, res: Response, next: any) => {
    if (req.path === "/api/webhooks/stripe") {
      // For webhook endpoints, we need raw body
      req.body = req.body;
    }
    next();
  };
}