import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CheckCircle2, Clock, ExternalLink, XCircle } from "lucide-react";
import type { DistributionSubmission } from "@/components/external-listings-panel";

interface SubmissionsResponse {
  submissions: DistributionSubmission[];
}

const partnerShortLabel = (partner: string) =>
  partner === "amazon_kdp"
    ? "Amazon"
    : partner === "draft2digital"
    ? "D2D"
    : partner.replace(/_/g, " ");

const partnerFullLabel = (partner: string) =>
  partner === "amazon_kdp"
    ? "Amazon KDP"
    : partner === "draft2digital"
    ? "Draft2Digital"
    : partner.replace(/_/g, " ");

const formatDate = (s: string | null) =>
  s
    ? new Date(s).toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

function useLatestSubmissionsByBook(options?: { publicBookId?: number }) {
  const isPublic = typeof options?.publicBookId === "number";
  const submissionsQuery = useQuery<SubmissionsResponse>({
    queryKey: isPublic
      ? [`/api/public/books/${options!.publicBookId}/listings`]
      : ["/api/self-publishing/distribution-channels/submissions"],
  });

  const byBook = useMemo(() => {
    const all = submissionsQuery.data?.submissions ?? [];
    const latestByKey = new Map<string, DistributionSubmission>();
    for (const s of all) {
      const key = `${s.bookId}-${s.partner}`;
      const prev = latestByKey.get(key);
      const tNew = new Date(s.updatedAt ?? s.createdAt ?? 0).getTime();
      const tPrev = prev ? new Date(prev.updatedAt ?? prev.createdAt ?? 0).getTime() : -Infinity;
      if (!prev || tNew >= tPrev) latestByKey.set(key, s);
    }
    const result = new Map<number, DistributionSubmission[]>();
    for (const s of latestByKey.values()) {
      const list = result.get(s.bookId) ?? [];
      list.push(s);
      list.sort((a, b) => a.partner.localeCompare(b.partner));
      result.set(s.bookId, list);
    }
    return result;
  }, [submissionsQuery.data]);

  return { byBook, isLoading: submissionsQuery.isLoading };
}

interface BookListingBadgesProps {
  bookId: number;
  className?: string;
  /** Optional empty state text. When omitted, renders nothing if no submissions. */
  emptyText?: string;
  /**
   * When true, fetch from the public read-only endpoint that only exposes
   * live retailer listings (status `submitted` with a listing URL). Use this
   * on reader-facing pages where the viewer is not the book's owner.
   */
  publicMode?: boolean;
}

export function BookListingBadges({ bookId, className, emptyText, publicMode }: BookListingBadgesProps) {
  const { byBook } = useLatestSubmissionsByBook(publicMode ? { publicBookId: bookId } : undefined);
  const rows = byBook.get(bookId);

  if (!rows || rows.length === 0) {
    if (!emptyText) return null;
    return (
      <span
        className={`text-xs text-muted-foreground ${className ?? ""}`}
        data-testid={`listing-badges-empty-${bookId}`}
      >
        {emptyText}
      </span>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-1 ${className ?? ""}`}
      data-testid={`listing-badges-${bookId}`}
    >
      {rows.map((row) => {
        const StatusIcon =
          row.status === "submitted"
            ? CheckCircle2
            : row.status === "failed"
            ? XCircle
            : Clock;
        const variant: "default" | "secondary" | "destructive" =
          row.status === "submitted"
            ? "default"
            : row.status === "failed"
            ? "destructive"
            : "secondary";
        return (
          <Popover key={row.id}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                aria-label={`${partnerFullLabel(row.partner)} listing status: ${row.status}`}
                data-testid={`listing-badge-${row.bookId}-${row.partner}`}
              >
                <Badge
                  variant={variant}
                  className="flex items-center gap-1 px-2 py-0 text-[10px] cursor-pointer"
                >
                  <StatusIcon className="h-3 w-3" />
                  {partnerShortLabel(row.partner)}
                </Badge>
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-64 text-sm space-y-2"
              data-testid={`listing-badge-popover-${row.bookId}-${row.partner}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{partnerFullLabel(row.partner)}</span>
                <Badge variant={variant} className="flex items-center gap-1">
                  <StatusIcon className="h-3 w-3" />
                  {row.status}
                </Badge>
              </div>
              {row.message && (
                <p className="text-xs text-muted-foreground" title={row.message}>
                  {row.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Last update: {formatDate(row.updatedAt ?? row.createdAt)}
              </p>
              {row.listingUrl ? (
                <a
                  href={row.listingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline break-all"
                  data-testid={`listing-badge-link-${row.bookId}-${row.partner}`}
                >
                  <ExternalLink className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{row.listingUrl}</span>
                </a>
              ) : (
                <p className="text-xs text-muted-foreground">No listing URL yet.</p>
              )}
            </PopoverContent>
          </Popover>
        );
      })}
    </div>
  );
}

export default BookListingBadges;
