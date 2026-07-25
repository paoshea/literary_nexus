import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { AlertTriangle, Ban, CheckCircle2, Download, Inbox, ShieldAlert, XCircle } from "lucide-react";

interface QueueRow {
  id: number;
  bookId: number;
  partner: string;
  status: string;
  message: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  bookTitle: string | null;
  bookAuthor: string | null;
  authorEmail: string | null;
  authorFirst: string | null;
  authorLast: string | null;
}

interface QueueResponse {
  submissions: QueueRow[];
}

const formatDate = (s: string | null) =>
  s ? new Date(s).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "—";

export default function AdminDistributionQueue() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [completing, setCompleting] = useState<QueueRow | null>(null);
  const [failing, setFailing] = useState<QueueRow | null>(null);
  const [cancelling, setCancelling] = useState<QueueRow | null>(null);
  const [externalId, setExternalId] = useState("");
  const [listingUrl, setListingUrl] = useState("");
  const [reason, setReason] = useState("");

  const isAdmin = !!user && (((user as any).isPlatformAdmin) || ((user as any).platformRole === "platform_owner"));

  const queueQuery = useQuery<QueueResponse>({
    queryKey: ["/api/admin/distribution/queue"],
    enabled: isAdmin,
  });

  const completeMutation = useMutation({
    mutationFn: async ({ id, externalId, listingUrl }: { id: number; externalId: string; listingUrl: string }) =>
      apiRequest("POST", `/api/admin/distribution/submissions/${id}/complete`, { externalId, listingUrl }),
    onSuccess: () => {
      toast({ title: "Marked as live", description: "Author notified." });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/distribution/queue"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
      setCompleting(null);
      setExternalId("");
      setListingUrl("");
    },
    onError: (e: any) =>
      toast({ title: "Could not complete", description: e?.message ?? "Try again.", variant: "destructive" }),
  });

  const failMutation = useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason: string }) =>
      apiRequest("POST", `/api/admin/distribution/submissions/${id}/fail`, { reason }),
    onSuccess: () => {
      toast({ title: "Marked as failed", description: "Author notified." });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/distribution/queue"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
      setFailing(null);
      setReason("");
    },
    onError: (e: any) =>
      toast({ title: "Could not update", description: e?.message ?? "Try again.", variant: "destructive" }),
  });

  const cancelMutation = useMutation({
    mutationFn: async ({ id }: { id: number }) =>
      apiRequest("POST", `/api/admin/distribution/submissions/${id}/cancel`, {}),
    onSuccess: () => {
      toast({ title: "Submission cancelled", description: "Author notified." });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/distribution/queue"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
      setCancelling(null);
    },
    onError: (e: any) =>
      toast({ title: "Could not cancel", description: e?.message ?? "Try again.", variant: "destructive" }),
  });

  if (!isAdmin) {
    return (
      <div className="container mx-auto p-6" data-testid="admin-distribution-queue-forbidden">
        <Alert variant="destructive">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Admin access required</AlertTitle>
          <AlertDescription>
            You need a platform admin role to view the Amazon KDP manual upload queue.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const submissions = queueQuery.data?.submissions ?? [];

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="admin-distribution-queue">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Inbox className="h-7 w-7" />
          Amazon KDP — Manual Upload Queue
        </h1>
        <p className="text-muted-foreground">
          Authors who push to Amazon KDP land here. Download the EPUB bundle, upload it at{" "}
          <a className="underline" href="https://kdp.amazon.com" target="_blank" rel="noreferrer">
            kdp.amazon.com
          </a>
          , then mark the submission live with the resulting ASIN. The author is notified automatically.
        </p>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Why a manual queue?</AlertTitle>
        <AlertDescription>
          Amazon KDP has no public upload API. We're pursuing SP-API access in parallel; until that's approved every push
          is queued here and completed by a human so we never violate Amazon's terms or pretend to publish.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Pending submissions</CardTitle>
          <CardDescription>
            {queueQuery.isLoading ? "Loading…" : `${submissions.length} waiting for upload`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {queueQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          ) : queueQuery.isError ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Couldn't load the queue</AlertTitle>
              <AlertDescription>{(queueQuery.error as Error)?.message ?? "Please try again."}</AlertDescription>
            </Alert>
          ) : submissions.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="queue-empty">
              Queue is empty — every Amazon KDP submission so far has been handled. Nice work.
            </p>
          ) : (
            <div className="space-y-3">
              {submissions.map((row) => {
                const authorName = [row.authorFirst, row.authorLast].filter(Boolean).join(" ").trim() || row.authorEmail || "Unknown";
                return (
                  <div
                    key={row.id}
                    className="rounded-md border p-4 space-y-3 bg-card"
                    data-testid={`queue-row-${row.id}`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="font-semibold">{row.bookTitle ?? `Book #${row.bookId}`}</div>
                        <div className="text-sm text-muted-foreground">
                          by {row.bookAuthor ?? authorName} · queued {formatDate(row.createdAt)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Author contact: {row.authorEmail ?? "—"}
                        </div>
                        {row.message && <div className="text-xs text-muted-foreground">{row.message}</div>}
                      </div>
                      <Badge variant="secondary" className="capitalize">
                        {row.status.replace(/_/g, " ")}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`/api/admin/distribution/submissions/${row.id}/bundle`}
                        download
                        data-testid={`button-download-${row.id}`}
                      >
                        <Button variant="outline" size="sm">
                          <Download className="h-4 w-4 mr-1" />
                          Download EPUB
                        </Button>
                      </a>
                      <Button
                        size="sm"
                        onClick={() => {
                          setCompleting(row);
                          setExternalId("");
                          setListingUrl("");
                        }}
                        data-testid={`button-complete-${row.id}`}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Mark as live
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setFailing(row);
                          setReason("");
                        }}
                        data-testid={`button-fail-${row.id}`}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCancelling(row)}
                        data-testid={`button-cancel-${row.id}`}
                      >
                        <Ban className="h-4 w-4 mr-1" />
                        Cancel for author
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!completing} onOpenChange={(open) => !open && setCompleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark Amazon KDP listing as live</DialogTitle>
            <DialogDescription>
              Paste the ASIN Amazon assigned. The listing URL is generated automatically (or override it below). The
              author will be notified by in-app notification.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="asin">Amazon ASIN</Label>
              <Input
                id="asin"
                value={externalId}
                onChange={(e) => setExternalId(e.target.value)}
                placeholder="B0XXXXXXXX"
                data-testid="input-asin"
              />
            </div>
            <div>
              <Label htmlFor="listing-url">Listing URL (optional)</Label>
              <Input
                id="listing-url"
                value={listingUrl}
                onChange={(e) => setListingUrl(e.target.value)}
                placeholder="https://www.amazon.com/dp/..."
                data-testid="input-listing-url"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCompleting(null)}>
              Cancel
            </Button>
            <Button
              disabled={completeMutation.isPending || (!externalId.trim() && !listingUrl.trim())}
              onClick={() =>
                completing &&
                completeMutation.mutate({ id: completing.id, externalId: externalId.trim(), listingUrl: listingUrl.trim() })
              }
              data-testid="button-confirm-complete"
            >
              {completeMutation.isPending ? "Saving…" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelling} onOpenChange={(open) => !open && setCancelling(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this submission on the author's behalf?</DialogTitle>
            <DialogDescription>
              The row will be marked failed with "Cancelled by admin." and the author will get a high-priority
              notification telling them BookBridge support cancelled it. Use this when a manual upload can't proceed or
              the KDP bridge is stuck and the author can't cancel it themselves.
            </DialogDescription>
          </DialogHeader>
          {cancelling && (
            <div className="text-sm text-muted-foreground">
              <div><span className="font-medium text-foreground">{cancelling.bookTitle ?? `Book #${cancelling.bookId}`}</span></div>
              <div>Status: {cancelling.status.replace(/_/g, " ")}</div>
              <div>Author: {cancelling.authorEmail ?? "—"}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCancelling(null)}>
              Keep submission
            </Button>
            <Button
              variant="destructive"
              disabled={cancelMutation.isPending}
              onClick={() => cancelling && cancelMutation.mutate({ id: cancelling.id })}
              data-testid="button-confirm-cancel"
            >
              {cancelMutation.isPending ? "Cancelling…" : "Cancel submission"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!failing} onOpenChange={(open) => !open && setFailing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this submission</DialogTitle>
            <DialogDescription>
              The author will see this reason on their dashboard so they know what to fix before re-submitting.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Cover image is below KDP's minimum 1600x2400 requirement."
            data-testid="input-reason"
          />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setFailing(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={failMutation.isPending}
              onClick={() => failing && failMutation.mutate({ id: failing.id, reason: reason.trim() })}
              data-testid="button-confirm-fail"
            >
              {failMutation.isPending ? "Saving…" : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
