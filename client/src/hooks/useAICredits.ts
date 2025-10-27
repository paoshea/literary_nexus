import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DailyStatsResponse {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  isUnlimited: boolean;
  resetTime: string;
}

interface CreditCheckResponse {
  hasCredits: boolean;
  remaining: number;
  limit: number;
  resetTime: string;
  isUnlimited: boolean;
  message?: string;
}

interface ConsumeCreditsParams {
  featureType: string;
  queryType: string;
  metadata?: {
    bookId?: number;
    inputTokens?: number;
    outputTokens?: number;
    cost?: number;
    responseTime?: number;
  };
}

interface ConsumeCreditsResponse {
  success: boolean;
  remaining: number;
  message?: string;
}

export function useAICredits() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: dailyStats, isLoading: statsLoading } = useQuery<DailyStatsResponse>({
    queryKey: ['/api/ai-credits/daily-stats'],
    refetchInterval: 60000
  });

  const { data: creditCheck, isLoading: checkLoading } = useQuery<CreditCheckResponse>({
    queryKey: ['/api/ai-credits/check'],
    refetchInterval: 30000
  });

  const consumeCredits = useMutation({
    mutationFn: async (params: ConsumeCreditsParams) => {
      const response = await apiRequest('POST', '/api/ai-credits/consume', params);
      return await response.json() as ConsumeCreditsResponse;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-credits/daily-stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-credits/check'] });
    },
    onError: (error: any) => {
      if (error.remaining === 0) {
        toast({
          title: "No AI credits remaining",
          description: "Your daily AI credits have been used. They'll reset at midnight UTC. Upgrade for unlimited credits!",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Error using AI feature",
          description: error.message || "Something went wrong",
          variant: "destructive"
        });
      }
    }
  });

  const checkAndConsume = async (
    featureType: string,
    queryType: string,
    metadata?: ConsumeCreditsParams['metadata']
  ): Promise<boolean> => {
    if (creditCheck?.isUnlimited) {
      await consumeCredits.mutateAsync({ featureType, queryType, metadata });
      return true;
    }

    if (!creditCheck?.hasCredits) {
      toast({
        title: "No AI credits available",
        description: creditCheck?.message || "You've used all your daily AI credits. Upgrade for unlimited access!",
        variant: "destructive"
      });
      return false;
    }

    try {
      await consumeCredits.mutateAsync({ featureType, queryType, metadata });
      return true;
    } catch (error) {
      return false;
    }
  };

  return {
    dailyStats,
    creditCheck,
    isLoading: statsLoading || checkLoading,
    hasCredits: creditCheck?.hasCredits ?? false,
    isUnlimited: creditCheck?.isUnlimited ?? false,
    remaining: creditCheck?.remaining ?? 0,
    consumeCredits: consumeCredits.mutateAsync,
    checkAndConsume,
    isConsuming: consumeCredits.isPending
  };
}
