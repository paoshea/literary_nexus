import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      const response = await fetch("/api/auth/user", {
        credentials: "include",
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
    staleTime: 1 * 60 * 1000, // 1 minute - refresh more frequently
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
