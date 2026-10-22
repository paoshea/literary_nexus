/**
 * Single source of truth for user-plan Stripe prices.
 *
 * Checkout (tier + cycle -> price) and webhook tier sync (price -> tier)
 * both read this mapping, so a price is only ever sold for the tier it
 * grants. Values come from the STRIPE_PRICE_<TIER>_<CYCLE> variables that
 * checkout already documented, e.g. STRIPE_PRICE_AUTHOR_MONTHLY and
 * STRIPE_PRICE_AUTHOR_YEARLY ("annual" is accepted as an alias of "yearly").
 *
 * Rules:
 *  - No placeholder fallbacks. An unset or malformed variable means that
 *    tier/cycle cannot be sold, and a subscription on an unknown price is
 *    rejected, never mapped to "free".
 *  - A price ID may map to exactly one tier/cycle. If the same ID is
 *    configured for two slots it is ambiguous and excluded from both.
 *  - Validation never throws at startup; unrelated features keep working.
 *    Checkout for an unconfigured slot fails with PriceConfigError.
 */

export const PAID_TIERS = ["reader", "author", "self_publisher", "publisher"] as const;
export type PaidTier = (typeof PAID_TIERS)[number];

export const BILLING_CYCLES = ["monthly", "yearly"] as const;
export type BillingCycle = (typeof BILLING_CYCLES)[number];

/** Ordering used when deciding whether a purchase is an upgrade. */
export const TIER_RANK: Record<string, number> = {
  free: 0,
  reader: 1,
  author: 2,
  self_publisher: 3,
  publisher: 4,
};

export interface PriceSlot {
  tier: PaidTier;
  cycle: BillingCycle;
  envVar: string;
}

export interface PriceConfig {
  /** "<tier>:<cycle>" -> price ID, only for valid, unambiguous slots. */
  bySlot: Map<string, string>;
  /** price ID -> slot, only for valid, unambiguous prices. */
  byPriceId: Map<string, PriceSlot>;
  /** Unset variables (expected until prices are created in Stripe). */
  missing: string[];
  /** Set but unusable variables: malformed or duplicated IDs. */
  errors: string[];
}

export type PriceConfigErrorCode = "UNKNOWN_TIER" | "INVALID_CYCLE" | "PRICE_NOT_CONFIGURED" | "UNKNOWN_PRICE";

export class PriceConfigError extends Error {
  constructor(public code: PriceConfigErrorCode, message: string) {
    super(message);
    this.name = "PriceConfigError";
  }
}

// Real Stripe price IDs are "price_" followed by alphanumerics. Old
// placeholders such as "price_author_monthly" contain underscores and are
// rejected so they can never be mistaken for a configured price.
const PRICE_ID_PATTERN = /^price_[A-Za-z0-9]{8,}$/;

export function priceEnvVar(tier: PaidTier, cycle: BillingCycle): string {
  return `STRIPE_PRICE_${tier.toUpperCase()}_${cycle.toUpperCase()}`;
}

const slotKey = (tier: string, cycle: string) => `${tier}:${cycle}`;

export function isPaidTier(tier: unknown): tier is PaidTier {
  return typeof tier === "string" && (PAID_TIERS as readonly string[]).includes(tier);
}

export function normalizeBillingCycle(cycle: unknown): BillingCycle | null {
  if (cycle === undefined || cycle === null || cycle === "") return "monthly";
  if (cycle === "monthly" || cycle === "month") return "monthly";
  if (cycle === "yearly" || cycle === "annual" || cycle === "year") return "yearly";
  return null;
}

export function loadPriceConfig(env: Record<string, string | undefined> = process.env): PriceConfig {
  const missing: string[] = [];
  const errors: string[] = [];
  const candidates: Array<PriceSlot & { priceId: string }> = [];

  for (const tier of PAID_TIERS) {
    for (const cycle of BILLING_CYCLES) {
      const envVar = priceEnvVar(tier, cycle);
      const raw = env[envVar]?.trim();
      if (!raw) {
        missing.push(envVar);
      } else if (!PRICE_ID_PATTERN.test(raw)) {
        errors.push(`${envVar} is not a Stripe price ID (expected price_<id>)`);
      } else {
        candidates.push({ tier, cycle, envVar, priceId: raw });
      }
    }
  }

  const counts = new Map<string, number>();
  for (const c of candidates) counts.set(c.priceId, (counts.get(c.priceId) ?? 0) + 1);

  const bySlot = new Map<string, string>();
  const byPriceId = new Map<string, PriceSlot>();
  for (const c of candidates) {
    if ((counts.get(c.priceId) ?? 0) > 1) {
      errors.push(`${c.envVar} shares its price ID with another plan; ambiguous, ignored`);
      continue;
    }
    bySlot.set(slotKey(c.tier, c.cycle), c.priceId);
    byPriceId.set(c.priceId, { tier: c.tier, cycle: c.cycle, envVar: c.envVar });
  }

  return { bySlot, byPriceId, missing, errors };
}

/** Checkout: the price to charge for a tier and billing cycle. */
export function getCheckoutPriceId(tier: unknown, cycle: unknown, config: PriceConfig = loadPriceConfig()): string {
  if (!isPaidTier(tier)) throw new PriceConfigError("UNKNOWN_TIER", `Unknown subscription tier: ${String(tier)}`);
  const normalized = normalizeBillingCycle(cycle);
  if (!normalized) throw new PriceConfigError("INVALID_CYCLE", `Unknown billing cycle: ${String(cycle)}`);
  const priceId = config.bySlot.get(slotKey(tier, normalized));
  if (!priceId) {
    throw new PriceConfigError(
      "PRICE_NOT_CONFIGURED",
      `Stripe price for ${tier} (${normalized}) is not configured (${priceEnvVar(tier, normalized)})`,
    );
  }
  return priceId;
}

/** Webhook / reconciliation: the tier a price grants, or null if unknown. */
export function resolvePrice(priceId: unknown, config: PriceConfig = loadPriceConfig()): PriceSlot | null {
  if (typeof priceId !== "string") return null;
  return config.byPriceId.get(priceId) ?? null;
}

/**
 * Guard for checkout paths that take a price from elsewhere (e.g. the plan
 * tables): the price must be one the webhook can map back to a tier.
 */
export function assertCheckoutPrice(priceId: unknown, config: PriceConfig = loadPriceConfig()): PriceSlot {
  const slot = resolvePrice(priceId, config);
  if (!slot) {
    throw new PriceConfigError(
      "UNKNOWN_PRICE",
      "This plan's Stripe price is not in the configured STRIPE_PRICE_* mapping; checkout is disabled for it",
    );
  }
  return slot;
}

/** Startup summary. Names variables only; never prints values. */
export function describePriceConfig(config: PriceConfig = loadPriceConfig()): string {
  const total = PAID_TIERS.length * BILLING_CYCLES.length;
  const parts = [`${config.bySlot.size}/${total} Stripe plan prices configured`];
  if (config.missing.length) parts.push(`unset: ${config.missing.join(", ")}`);
  if (config.errors.length) parts.push(`invalid: ${config.errors.join("; ")}`);
  return parts.join(" | ");
}
