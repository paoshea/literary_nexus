import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      // Add deployment version and timestamp for cache-busting
      const deploymentVersion = "2025-06-17-v7-comprehensive-fix";
      const cacheBuster = Date.now();
      const response = await apiRequest("GET", `/api/auth/user?_t=${cacheBuster}&_v=${deploymentVersion}`);
        credentials: "include",
        cache: "no-cache",
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      
      if (response.status === 401) {
        return null;
      }
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const userData = await response.json();
      return userData;
    },
    retry: false,
    staleTime: 0, // Always fresh after deployment
    gcTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: true, // Check auth on window focus
    refetchOnMount: true // Always check auth on mount
  });

  const isAuthenticated = !!user && !error;
  console.log('🔑 useAuth result:', { user: !!user, isLoading, error: !!error, isAuthenticated });

  return {
    user,
    isLoading,
    isAuthenticated,
  };
}
