import { useQuery } from "@tanstack/react-query";

export interface FoundingMemberStats {
  authors: {
    current: number;
    total: number;
    remaining: number;
    available: boolean;
  };
  readers: {
    current: number;
    total: number;
    remaining: number;
    available: boolean;
  };
  combined: {
    current: number;
    total: number;
    remaining: number;
  };
}

export function useFoundingMemberStats() {
  return useQuery<FoundingMemberStats>({
    queryKey: ['/api/founding-members/stats'],
    refetchInterval: 30000, // Refresh every 30 seconds
    staleTime: 15000, // Consider data stale after 15 seconds
  });
}