import type Stripe from "stripe";

/**
 * Signed events are durably recorded for reconciliation, not used as a
 * client-controlled tier mapping. No Stripe API calls are made here.
 */
export function stripeAuditRecord(event: Stripe.Event) {
  const object = event.data.object as unknown as Record<string, any>;
  const id = (value: any): string | null =>
    typeof value === "string" ? value : typeof value?.id === "string" ? value.id : null;
  return {
    stripeEventId: event.id,
    eventType: event.type,
    customerId: id(object.customer),
    subscriptionId: event.type.startsWith("customer.subscription.") ? id(object.id) : id(object.subscription),
    status: typeof object.status === "string" ? object.status : null,
    payload: object,
    occurredAt: new Date(event.created * 1000),
  };
}
