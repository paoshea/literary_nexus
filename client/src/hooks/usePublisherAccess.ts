import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { hasAccess } from "@/lib/subscription-utils";

interface PublisherOrganizationsResponse {
  success: boolean;
  organizations?: Array<unknown>;
}

export function usePublisherAccess(): boolean {
  const { user, isAuthenticated } = useAuth();
  const tierAccess = hasAccess(user as any, "/publisher/dashboard");

  const orgsQuery = useQuery<PublisherOrganizationsResponse>({
    queryKey: ["/api/publishing/publisher/organizations"],
    enabled: !!isAuthenticated && !tierAccess,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const hasPublisherOrg = (orgsQuery.data?.organizations?.length ?? 0) > 0;

  return tierAccess || hasPublisherOrg;
}
