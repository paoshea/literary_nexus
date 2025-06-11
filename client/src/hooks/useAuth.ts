import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      console.log('🔑 Making auth request...');
      const response = await fetch("/api/auth/user", {
        credentials: "include",
      });
      
      console.log('🔑 Auth response:', response.status, response.statusText);
      
      if (response.status === 401) {
        console.log('🔑 Unauthorized - returning null');
        return null;
      }
      
      if (!response.ok) {
        console.log('🔑 Response not ok:', response.status);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const userData = await response.json();
      console.log('🔑 User data received:', userData);
      return userData;
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes - stable auth state
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false, // Prevent constant refetching
    refetchOnMount: false // Use cached data on mount
  });

  const isAuthenticated = !!user && !error;
  console.log('🔑 useAuth result:', { user: !!user, isLoading, error: !!error, isAuthenticated });

  return {
    user,
    isLoading,
    isAuthenticated,
  };
}
