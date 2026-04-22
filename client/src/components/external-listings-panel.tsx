import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export interface DistributionSubmission {
  id: number;
  bookId: number;
  partner: string;
  status: string;
  externalId: string | null;
  listingUrl: string | null;
  message: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface SubmissionsResponse {
  submissions: DistributionSubmission[];
}

interface Props {
  /** Optional map of bookId -> human-readable title. Falls back to `Book #id`. */
  bookTitleById?: Map<number, string> | Record<number, string>;
  /**
   * Optional filter — when supplied, only submissions for these book ids are
   * shown. Useful when an outer page already knows which subset of the
   * caller's books are relevant (e.g. a single org's catalog).
   */
  bookIdFilter?: Set<number>;
  /** Override the card title / description for the embedding context. */
  title?: string;
  description?: string;
  /** Optional CTA shown in the card header (e.g. "Manage distribution"). */
  headerAction?: React.ReactNode;
  /** Suppress the wrapping card chrome — render contents only. */
  bare?: boolean;
}

const partnerLabel = (partner: string) =>
  partner === "amazon_kdp" ? "Amazon KDP" :
  partner === "draft2digital" ? "Draft2Digital" :
  partner.replace(/_/g, " ");

const formatDate = (s: string | null) =>
  s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

export function ExternalListingsPanel({
  bookTitleById,
  bookIdFilter,
  title = "External listings",
  description = "Status of every push to Amazon KDP and Draft2Digital. Open a listing on the partner site or re-publish to retry a failed attempt.",
  headerAction,
  bare = false,
}: Props) {
  const submissionsQuery = useQuery<SubmissionsResponse>({
    queryKey: ["/api/self-publishing/distribution-channels/submissions"],
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [republishingKey, setRepublishingKey] = useState<string | null>(null);

  const republishMutation = useMutation({
    mutationFn: async ({ partner, bookId }: { partner: string; bookId: number }) =>
      apiRequest("POST", `/api/self-publishing/distribution-channels/${partner}/publish`, { bookId }),
    onMutate: ({ partner, bookId }) => setRepublishingKey(`${partner}-${bookId}`),
    onSuccess: () => {
      toast({ title: "Publish attempted", description: "Submission updated — see latest status below." });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
    },
    onError: (err: any) => {
      toast({
        title: "Publish failed",
        description: err?.message ?? "Partner rejected the submission.",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
    },
    onSettled: () => setRepublishingKey(null),
  });

  const titleLookup = useMemo(() => {
    if (!bookTitleById) return new Map<number, string>();
    if (bookTitleById instanceof Map) return bookTitleById;
    return new Map(Object.entries(bookTitleById).map(([k, v]) => [Number(k), v as string]));
  }, [bookTitleById]);

  const grouped = useMemo(() => {
    const all = submissionsQuery.data?.submissions ?? [];
    const filtered = bookIdFilter && bookIdFilter.size > 0
      ? all.filter((s) => bookIdFilter.has(s.bookId))
      : all;
    // Latest submission per (bookId, partner)
    const latestByKey = new Map<string, DistributionSubmission>();
    for (const s of filtered) {
      const key = `${s.bookId}-${s.partner}`;
      const prev = latestByKey.get(key);
      const tNew = new Date(s.updatedAt ?? s.createdAt ?? 0).getTime();
      const tPrev = prev ? new Date(prev.updatedAt ?? prev.createdAt ?? 0).getTime() : -Infinity;
      if (!prev || tNew >= tPrev) latestByKey.set(key, s);
    }
    // Group by bookId
    const byBook = new Map<number, DistributionSubmission[]>();
    for (const s of latestByKey.values()) {
      const list = byBook.get(s.bookId) ?? [];
      list.push(s);
      byBook.set(s.bookId, list);
    }
    return byBook;
  }, [submissionsQuery.data, bookIdFilter]);

  const body = (() => {
    if (submissionsQuery.isLoading) {
      return <Skeleton className="h-32" />;
    }
    if (submissionsQuery.isError) {
      return (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Couldn't load distribution submissions</AlertTitle>
          <AlertDescription>
            {(submissionsQuery.error as Error)?.message ?? "Please try again."}
          </AlertDescription>
        </Alert>
      );
    }
    if (grouped.size === 0) {
      return (
        <p className="text-sm text-muted-foreground" data-testid="external-listings-empty">
          No books have been pushed to an external retailer yet. Connect Amazon KDP or Draft2Digital from the
          marketplace, then publish a book to see its listing status here.
        </p>
      );
    }
    return (
      <div className="space-y-4">
        {Array.from(grouped.entries()).map(([bookId, rows]) => (
          <div key={bookId} className="rounded-md border p-4 space-y-3" data-testid={`external-book-${bookId}`}>
            <div className="flex items-center justify-between gap-3">
              <Link
                href={`/book/${bookId}`}
                className="font-medium hover:underline"
                data-testid={`external-book-title-${bookId}`}
              >
                {titleLookup.get(bookId) ?? `Book #${bookId}`}
              </Link>
              <span className="text-xs text-muted-foreground">
                {rows.length} retailer{rows.length === 1 ? "" : "s"}
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {rows.map((row) => {
                const key = `${row.partner}-${row.bookId}`;
                const StatusIcon =
                  row.status === "submitted" ? CheckCircle2 :
                  row.status === "failed" ? XCircle : Clock;
                const statusVariant: "default" | "secondary" | "destructive" =
                  row.status === "submitted" ? "default" :
                  row.status === "failed" ? "destructive" : "secondary";
                const isRetrying = republishMutation.isPending && republishingKey === key;
                return (
                  <div
                    key={row.id}
                    className="flex items-start justify-between gap-2 rounded border p-3 text-sm"
                    data-testid={`external-row-${row.id}`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline">{partnerLabel(row.partner)}</Badge>
                        <Badge variant={statusVariant} className="flex items-center gap-1">
                          <StatusIcon className="h-3 w-3" />
                          {row.status}
                        </Badge>
                      </div>
                      {row.externalId && (
                        <div className="text-xs text-muted-foreground">id {row.externalId}</div>
                      )}
                      {row.message && (
                        <div className="text-xs text-muted-foreground truncate" title={row.message}>
                          {row.message}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        Updated {formatDate(row.updatedAt ?? row.createdAt)}
                      </div>
                      {row.listingUrl && (
                        <a
                          href={row.listingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          data-testid={`external-link-${row.id}`}
                        >
                          <ExternalLink className="h-3 w-3" />
                          Open listing
                        </a>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isRetrying}
                      onClick={() => republishMutation.mutate({ partner: row.partner, bookId: row.bookId })}
                      data-testid={`button-republish-${row.id}`}
                      title={row.status === "failed" ? "Retry this submission" : "Re-publish to refresh the listing"}
                    >
                      <RefreshCw className={`h-3 w-3 mr-1 ${isRetrying ? "animate-spin" : ""}`} />
                      {row.status === "failed" ? "Retry" : "Re-publish"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  })();

  if (bare) return body;

  return (
    <Card data-testid="external-listings-card">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {headerAction}
        </div>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  );
}

export default ExternalListingsPanel;
