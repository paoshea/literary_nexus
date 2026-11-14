import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export function HeaderNotificationBell() {
  // Matches the key invalidated by the notifications page's read/delete actions.
  const { data, isError } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 15000,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });
  const count = typeof data?.count === "number" && Number.isFinite(data.count)
    ? Math.max(0, Math.floor(data.count))
    : 0;
  const label = count > 0 ? `Notifications, ${count} unread` : "Notifications";

  return (
    <Link href="/notifications" className="header-account-action relative"
      aria-label={label} title={isError ? "Open notifications (unread count unavailable)" : label}>
      <Bell className="h-5 w-5" aria-hidden="true" />
      {count > 0 && (
        <span className="header-unread-badge" aria-hidden="true">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
