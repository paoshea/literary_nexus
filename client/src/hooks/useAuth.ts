import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export function useAuth() {
  // Detect external browser to prevent infinite loop issues
  const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                           !window.location.hostname.includes('replit.dev') &&
                           !window.location.hostname.includes('replit.io');

  const { data, isLoading, error } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      try {
        return await apiRequest<User>("GET", `/api/auth/user`);
      } catch (error: any) {
        if (error.message.includes('Unauthorized') || error.message.includes('401')) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: isExternalBrowser ? 30000 : 0, // 30s cache in external browsers to prevent loops
    gcTime: 5 * 60 * 1000,
    refetchOnWindowFocus: !isExternalBrowser, // Disable refetch on focus in external browsers
    refetchOnMount: true
  });

  return {
    user: data,
    isLoading,
    error,
    isAuthenticated: !!data,
  };
}
