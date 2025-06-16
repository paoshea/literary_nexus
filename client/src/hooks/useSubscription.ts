import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { SubscriptionTier } from "@/lib/subscription-utils";

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  isActive: boolean;
  isFoundingMember: boolean;
  lifetimeMembership: boolean;
  nextBillingDate: Date | null;
  cancelAtPeriodEnd: boolean;
}

export function useSubscription() {
  const { data: subscriptionStatus, isLoading, error } = useQuery({
    queryKey: ["/api/subscription-status"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const status = subscriptionStatus as SubscriptionStatus | undefined;

  return {
    subscriptionStatus: status,
    isLoading,
    error,
    tier: status?.tier || 'free' as SubscriptionTier,
    isFoundingMember: status?.isFoundingMember || false,
    lifetimeMembership: status?.lifetimeMembership || false,
    isActive: status?.isActive || false,
  };
}