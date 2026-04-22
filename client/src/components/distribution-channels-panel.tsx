import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Clock, ExternalLink, Loader2, Plug, RefreshCcw, Rocket, Unplug, UploadCloud, X, XCircle } from "lucide-react";

interface DistributionChannel {
  partner: string;
  name: string;
  description: string;
  enabled: boolean;
  setupRequired: boolean;
  revenueShare: number;
  manualSetup?: boolean;
  needsReconnect?: boolean;
  reconnectReason?: string | null;
  lastVerifiedAt?: string | null;
  accountDisplayName?: string | null;
  verifiedMarketplace?: string | null;
}

type SubmissionStatus =
  | "uploading"
  | "awaiting_asin"
  | "submitted"
  | "failed"
  | "manual_review"
  | "pending";

interface DistributionSubmission {
  id: number;
  bookId: number;
  partner: string;
  status: SubmissionStatus;
  externalId?: string | null;
  listingUrl?: string | null;
  message?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

const IN_FLIGHT_STATUSES: ReadonlySet<SubmissionStatus> = new Set([
  "uploading",
  "awaiting_asin",
  "pending",
]);

interface BookOption {
  id: number;
  title: string;
  status?: string;
}

interface Props {
  books?: BookOption[];
}

const SUPPORTED = new Set(["amazon_kdp", "draft2digital"]);

export function DistributionChannelsPanel({ books: booksProp }: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [connectPartner, setConnectPartner] = useState<string | null>(null);
  const [credInput, setCredInput] = useState("");
  const [kdpEmail, setKdpEmail] = useState("");
  const [kdpPassword, setKdpPassword] = useState("");
  const [kdpMarketplace, setKdpMarketplace] = useState("US");
  const [kdpRoyaltyPlan, setKdpRoyaltyPlan] = useState("70");
  const [advancedJson, setAdvancedJson] = useState(false);
  const [publishPartner, setPublishPartner] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string>("");

  const channelsQuery = useQuery<{ channels: DistributionChannel[] }>({
    queryKey: ["/api/self-publishing/distribution-channels"],
  });

  const submissionsQuery = useQuery<{ submissions: DistributionSubmission[] }>({
    queryKey: ["/api/self-publishing/distribution-channels/submissions"],
    // Poll while any submission is in flight so authors see progress live
    // without having to keep the publish dialog open.
    refetchInterval: (query) => {
      const data = query.state.data as { submissions?: DistributionSubmission[] } | undefined;
      const subs = data?.submissions || [];
      return subs.some((s) => IN_FLIGHT_STATUSES.has(s.status)) ? 3000 : false;
    },
  });

  // Tick once a second so the elapsed-time labels on in-flight rows stay live
  // even when the polled payload hasn't changed.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const subs = submissionsQuery.data?.submissions || [];
    const hasInFlight = subs.some((s) => IN_FLIGHT_STATUSES.has(s.status));
    if (!hasInFlight) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [submissionsQuery.data]);

  const authorBooksQuery = useQuery<{ books: BookOption[] }>({
    queryKey: ["/api/self-publishing/distribution-channels/books"],
    enabled: !booksProp,
  });

  const channels = (channelsQuery.data?.channels || []).filter((c) => SUPPORTED.has(c.partner));
  const submissions = submissionsQuery.data?.submissions || [];
  const books: BookOption[] = booksProp && booksProp.length > 0
    ? booksProp
    : (authorBooksQuery.data?.books || []);

  const connectMutation = useMutation({
    mutationFn: async ({ partner, credentials }: { partner: string; credentials: Record<string, any> }) => {
      const res = await apiRequest(
        "POST",
        `/api/self-publishing/distribution-channels/${partner}/connect`,
        { credentials },
      );
      return res.json();
    },
    onSuccess: (_data, vars) => {
      toast({ title: "Partner connected", description: `${prettyName(vars.partner)} credentials saved.` });
      setConnectPartner(null);
      setCredInput("");
      setKdpEmail("");
      setKdpPassword("");
      setKdpMarketplace("US");
      setKdpRoyaltyPlan("70");
      setAdvancedJson(false);
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
    onError: (err: any) => {
      toast({
        title: "Connection failed",
        description: extractErrorMessage(err) || "Could not save credentials",
        variant: "destructive",
      });
    },
  });

  const reverifyMutation = useMutation({
    mutationFn: async (partner: string) => {
      const res = await apiRequest(
        "POST",
        `/api/self-publishing/distribution-channels/${partner}/reverify`,
      );
      return res.json();
    },
    onSuccess: (data, partner) => {
      const outcome = data?.result?.outcome;
      if (outcome === "ok") {
        toast({
          title: `${prettyName(partner)} login is healthy`,
          description: "Your saved credentials still work — no action needed.",
        });
      } else if (outcome === "needs_reconnect") {
        toast({
          title: `${prettyName(partner)} needs reconnect`,
          description:
            data?.result?.message ||
            "Amazon rejected the saved login. Use the Reconnect button to update it.",
          variant: "destructive",
        });
      } else if (outcome === "transient_error") {
        toast({
          title: "Could not reach Amazon KDP",
          description:
            data?.result?.message ||
            "We could not contact the bridge. Try again in a few minutes.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Re-check skipped",
          description: data?.result?.message || "No action taken.",
        });
      }
      queryClient.invalidateQueries({
        queryKey: ["/api/self-publishing/distribution-channels"],
      });
    },
    onError: (err: any) => {
      toast({
        title: "Re-check failed",
        description: extractErrorMessage(err) || err?.message || "Try again",
        variant: "destructive",
      });
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: async (partner: string) => {
      const res = await apiRequest("DELETE", `/api/self-publishing/distribution-channels/${partner}`);
      return res.json();
    },
    onSuccess: (_data, partner) => {
      toast({ title: "Disconnected", description: `${prettyName(partner)} credentials revoked.` });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
    onError: (err: any) => {
      toast({ title: "Could not disconnect", description: err?.message || "Try again", variant: "destructive" });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async (submissionId: number) => {
      const res = await apiRequest(
        "POST",
        `/api/self-publishing/distribution-channels/submissions/${submissionId}/cancel`,
      );
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Submission cancelled",
        description: "We've stopped polling and marked the row failed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
    },
    onError: (err: any) => {
      toast({
        title: "Could not cancel",
        description: extractErrorMessage(err) || err?.message || "Try again",
        variant: "destructive",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async ({ partner, bookId }: { partner: string; bookId: number }) => {
      const res = await apiRequest(
        "POST",
        `/api/self-publishing/distribution-channels/${partner}/publish`,
        { bookId },
      );
      return res.json();
    },
    onSuccess: (data, vars) => {
      const sub = data?.submission as DistributionSubmission | undefined;
      const queued = sub && IN_FLIGHT_STATUSES.has(sub.status);
      const manual = sub?.status === "manual_review";
      toast({
        title: manual
          ? `Queued for ${prettyName(vars.partner)} review`
          : queued
          ? `Sending to ${prettyName(vars.partner)}…`
          : `Published to ${prettyName(vars.partner)}`,
        description: manual
          ? sub?.message || "An admin will finish the upload and notify you when it's live."
          : queued
          ? "You can close this dialog — we'll keep working in the background and update the submission below."
          : sub?.message || "Submission accepted.",
      });
      setPublishPartner(null);
      setSelectedBookId("");
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
    onError: (err: any) => {
      toast({
        title: "Publish failed",
        description: err?.message || "Partner rejected the upload",
        variant: "destructive",
      });
      // Either way, refresh — even failed attempts are recorded.
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels/submissions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/distribution-channels"] });
    },
  });

  function handleConnectSubmit() {
    if (!connectPartner) return;
    let credentials: Record<string, any> | null = null;
    if (connectPartner === "amazon_kdp" && !advancedJson) {
      const email = kdpEmail.trim();
      if (!email || !kdpPassword) {
        toast({ title: "Missing KDP login", description: "Enter your Amazon KDP email and password.", variant: "destructive" });
        return;
      }
      const royalty = Number(kdpRoyaltyPlan);
      if (royalty !== 35 && royalty !== 70) {
        toast({ title: "Invalid royalty plan", description: "Pick 35% or 70%.", variant: "destructive" });
        return;
      }
      credentials = {
        kdpEmail: email,
        kdpPassword,
        marketplace: kdpMarketplace,
        royaltyPlan: royalty,
      };
    } else {
      const trimmed = credInput.trim();
      if (!trimmed) {
        toast({ title: "Missing credentials", description: "Paste your API key or a JSON credentials object.", variant: "destructive" });
        return;
      }
      if (trimmed.startsWith("{")) {
        try { credentials = JSON.parse(trimmed); } catch {
          toast({ title: "Invalid JSON", description: "Could not parse the credentials JSON.", variant: "destructive" });
          return;
        }
      } else {
        credentials = { apiKey: trimmed };
      }
    }
    connectMutation.mutate({ partner: connectPartner, credentials: credentials! });
  }

  function handlePublishSubmit() {
    if (!publishPartner) return;
    const bookId = Number(selectedBookId);
    if (!bookId) {
      toast({ title: "Pick a book", description: "Choose a published book to send to the partner.", variant: "destructive" });
      return;
    }
    publishMutation.mutate({ partner: publishPartner, bookId });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Reach readers beyond BookBridge</CardTitle>
          <CardDescription>
            Connect Amazon KDP or Draft2Digital, then push your published EPUB to their catalogues without leaving the platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {channelsQuery.isLoading && (
            <div className="md:col-span-2 text-sm text-muted-foreground">Loading partners…</div>
          )}
          {channels.map((c) => {
            const lastVerified = c.lastVerifiedAt
              ? new Date(c.lastVerifiedAt).toLocaleString()
              : null;
            const badgeLabel = c.needsReconnect
              ? "Needs reconnect"
              : c.enabled
              ? "Connected"
              : "Not connected";
            const badgeVariant: "default" | "outline" | "destructive" = c.needsReconnect
              ? "destructive"
              : c.enabled
              ? "default"
              : "outline";
            return (
            <Card
              key={c.partner}
              className={`border-border/60 ${c.needsReconnect ? "border-red-300 dark:border-red-900/60" : ""}`}
              data-testid={`channel-card-${c.partner}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{c.name}</CardTitle>
                    <CardDescription className="mt-1">{c.description}</CardDescription>
                    {c.accountDisplayName || c.verifiedMarketplace ? (
                      <div
                        className="text-xs text-muted-foreground mt-1"
                        data-testid={`channel-account-${c.partner}`}
                      >
                        {c.accountDisplayName ? `Signed in as ${c.accountDisplayName}` : "Signed in"}
                        {c.verifiedMarketplace ? ` · ${c.verifiedMarketplace} marketplace` : ""}
                      </div>
                    ) : null}
                    {lastVerified ? (
                      <div
                        className="text-xs text-muted-foreground mt-1"
                        data-testid={`channel-last-verified-${c.partner}`}
                      >
                        Verified {lastVerified}
                      </div>
                    ) : null}
                  </div>
                  <Badge
                    variant={badgeVariant}
                    data-testid={`channel-status-${c.partner}`}
                  >
                    {badgeLabel}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2 pt-2">
                {c.needsReconnect ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => { setConnectPartner(c.partner); setCredInput(""); }}
                      data-testid={`button-reconnect-${c.partner}`}
                    >
                      <Plug className="w-4 h-4 mr-2" />
                      Reconnect {c.name}
                    </Button>
                    {c.partner === "amazon_kdp" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reverifyMutation.mutate(c.partner)}
                        disabled={reverifyMutation.isPending}
                        data-testid={`button-recheck-${c.partner}`}
                      >
                        <RefreshCcw className="w-4 h-4 mr-2" />
                        Re-check now
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => disconnectMutation.mutate(c.partner)}
                      disabled={disconnectMutation.isPending}
                      data-testid={`button-disconnect-${c.partner}`}
                    >
                      <Unplug className="w-4 h-4 mr-2" />
                      Disconnect
                    </Button>
                  </>
                ) : c.enabled ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => { setPublishPartner(c.partner); setSelectedBookId(""); }}
                      data-testid={`button-publish-${c.partner}`}
                    >
                      <Rocket className="w-4 h-4 mr-2" />
                      Publish to {c.name}
                    </Button>
                    {c.partner === "amazon_kdp" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reverifyMutation.mutate(c.partner)}
                        disabled={reverifyMutation.isPending}
                        data-testid={`button-recheck-${c.partner}`}
                      >
                        <RefreshCcw className="w-4 h-4 mr-2" />
                        Re-check login
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => disconnectMutation.mutate(c.partner)}
                      disabled={disconnectMutation.isPending}
                      data-testid={`button-disconnect-${c.partner}`}
                    >
                      <Unplug className="w-4 h-4 mr-2" />
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => { setConnectPartner(c.partner); setCredInput(""); }}
                    data-testid={`button-connect-${c.partner}`}
                  >
                    <Plug className="w-4 h-4 mr-2" />
                    Connect {c.name}
                  </Button>
                )}
              </CardContent>
            </Card>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent partner submissions</CardTitle>
          <CardDescription>Status of every push to an external partner.</CardDescription>
        </CardHeader>
        <CardContent>
          {submissionsQuery.isLoading ? (
            <div className="text-sm text-muted-foreground">Loading submissions…</div>
          ) : submissions.length === 0 ? (
            <div className="text-sm text-muted-foreground">
              No submissions yet. Connect a partner above and use “Publish to …” to send your first book.
            </div>
          ) : (
            <div className="space-y-3">
              {submissions.map((s) => {
                const inFlight = IN_FLIGHT_STATUSES.has(s.status);
                const meta = describeStatus(s.status);
                const elapsed = inFlight ? formatElapsed(now - new Date(s.createdAt).getTime()) : null;
                return (
                  <div
                    key={s.id}
                    className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 rounded-lg border border-border/60 p-3"
                    data-testid={`submission-row-${s.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <StatusIcon status={s.status} />
                      <div>
                        <div className="text-sm font-medium flex flex-wrap items-center gap-2">
                          <span>{prettyName(s.partner)} · Book #{s.bookId}</span>
                          <Badge
                            variant={meta.variant}
                            className={meta.className}
                            data-testid={`submission-status-${s.id}`}
                          >
                            {meta.label}
                          </Badge>
                          {s.externalId ? (
                            <span className="text-xs text-muted-foreground">id {s.externalId}</span>
                          ) : null}
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>Started {new Date(s.createdAt).toLocaleString()}</span>
                          {elapsed ? (
                            <span
                              className="inline-flex items-center gap-1"
                              data-testid={`submission-elapsed-${s.id}`}
                            >
                              <Clock className="w-3 h-3" /> {elapsed}
                            </span>
                          ) : null}
                        </div>
                        {s.message ? (
                          <div className={`text-sm mt-1 ${s.status === "failed" ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>
                            {s.message}
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {inFlight ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => cancelMutation.mutate(s.id)}
                          disabled={cancelMutation.isPending}
                          data-testid={`button-cancel-${s.id}`}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                      ) : null}
                      {s.status === "failed" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => publishMutation.mutate({ partner: s.partner, bookId: s.bookId })}
                          disabled={publishMutation.isPending}
                          data-testid={`button-retry-${s.id}`}
                        >
                          <RefreshCcw className="w-4 h-4 mr-2" />
                          Retry
                        </Button>
                      ) : null}
                      {s.listingUrl ? (
                        <a
                          href={s.listingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-sm text-primary hover:underline"
                        >
                          View listing <ExternalLink className="w-3.5 h-3.5 ml-1" />
                        </a>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!connectPartner} onOpenChange={(open) => !open && setConnectPartner(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect {connectPartner ? prettyName(connectPartner) : ""}</DialogTitle>
            <DialogDescription>
              {connectPartner === "amazon_kdp"
                ? "BookBridge uses an in-house bridge that drives the Amazon KDP web flow on your behalf. Enter your KDP login and listing preferences — credentials are encrypted at rest and only sent to the bridge over HTTPS."
                : "Paste your Draft2Digital API key (Account → API in your D2D dashboard), or a JSON credentials object. Stored encrypted."}
            </DialogDescription>
          </DialogHeader>
          {connectPartner === "amazon_kdp" && !advancedJson ? (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="kdp-email">KDP email</Label>
                <Input
                  id="kdp-email"
                  type="email"
                  autoComplete="off"
                  value={kdpEmail}
                  onChange={(e) => setKdpEmail(e.target.value)}
                  placeholder="you@example.com"
                  data-testid="input-kdp-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kdp-password">KDP password</Label>
                <Input
                  id="kdp-password"
                  type="password"
                  autoComplete="new-password"
                  value={kdpPassword}
                  onChange={(e) => setKdpPassword(e.target.value)}
                  placeholder="Your Amazon KDP password"
                  data-testid="input-kdp-password"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Marketplace</Label>
                  <Select value={kdpMarketplace} onValueChange={setKdpMarketplace}>
                    <SelectTrigger data-testid="select-kdp-marketplace">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">Amazon.com (US)</SelectItem>
                      <SelectItem value="UK">Amazon.co.uk (UK)</SelectItem>
                      <SelectItem value="DE">Amazon.de (DE)</SelectItem>
                      <SelectItem value="FR">Amazon.fr (FR)</SelectItem>
                      <SelectItem value="CA">Amazon.ca (CA)</SelectItem>
                      <SelectItem value="AU">Amazon.com.au (AU)</SelectItem>
                      <SelectItem value="JP">Amazon.co.jp (JP)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Royalty plan</Label>
                  <Select value={kdpRoyaltyPlan} onValueChange={setKdpRoyaltyPlan}>
                    <SelectTrigger data-testid="select-kdp-royalty">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="70">70% royalty</SelectItem>
                      <SelectItem value="35">35% royalty</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <button
                type="button"
                className="text-xs text-muted-foreground hover:underline"
                onClick={() => setAdvancedJson(true)}
                data-testid="button-advanced-json"
              >
                Use advanced JSON credentials instead
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="creds-input">
                {connectPartner === "amazon_kdp" ? "Advanced credentials JSON" : "API key or JSON"}
              </Label>
              <Textarea
                id="creds-input"
                value={credInput}
                onChange={(e) => setCredInput(e.target.value)}
                placeholder='paste an API key, or {"apiKey":"...","accessToken":"..."}'
                rows={4}
                data-testid="input-credentials"
              />
              {connectPartner === "amazon_kdp" ? (
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:underline"
                  onClick={() => setAdvancedJson(false)}
                  data-testid="button-simple-form"
                >
                  Back to the standard KDP form
                </button>
              ) : null}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConnectPartner(null)}>Cancel</Button>
            <Button
              onClick={handleConnectSubmit}
              disabled={connectMutation.isPending}
              data-testid="button-save-credentials"
            >
              {connectMutation.isPending ? "Saving…" : "Save credentials"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!publishPartner} onOpenChange={(open) => !open && setPublishPartner(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish to {publishPartner ? prettyName(publishPartner) : ""}</DialogTitle>
            <DialogDescription>
              Pick one of your books. We'll generate a fresh EPUB and push it to the partner's catalogue using your saved credentials.
              {publishPartner === "amazon_kdp"
                ? " Amazon KDP can take up to a minute to assign an ASIN — once we've started, you can close this dialog and watch progress in the Recent partner submissions list below."
                : null}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Book</Label>
            <Select value={selectedBookId} onValueChange={setSelectedBookId}>
              <SelectTrigger data-testid="select-publish-book">
                <SelectValue placeholder={books.length === 0 ? "No books available" : "Select a book"} />
              </SelectTrigger>
              <SelectContent>
                {books.map((b) => (
                  <SelectItem key={b.id} value={String(b.id)}>
                    {b.title}{b.status ? ` · ${b.status}` : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPublishPartner(null)}>Cancel</Button>
            <Button
              onClick={handlePublishSubmit}
              disabled={publishMutation.isPending || !selectedBookId}
              data-testid="button-confirm-publish"
            >
              {publishMutation.isPending ? "Publishing…" : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function describeStatus(
  status: SubmissionStatus,
): { label: string; variant: "default" | "secondary" | "outline" | "destructive"; className?: string } {
  switch (status) {
    case "uploading":
      return { label: "Uploading", variant: "secondary", className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200" };
    case "awaiting_asin":
      return { label: "Awaiting ASIN", variant: "secondary", className: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200" };
    case "pending":
      return { label: "Pending", variant: "secondary" };
    case "manual_review":
      return { label: "Manual review", variant: "outline" };
    case "submitted":
      return { label: "Submitted", variant: "default", className: "bg-green-600 text-white hover:bg-green-600" };
    case "failed":
      return { label: "Failed", variant: "destructive" };
    default:
      return { label: status, variant: "outline" };
  }
}

function StatusIcon({ status }: { status: SubmissionStatus }) {
  if (status === "submitted") return <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />;
  if (status === "failed") return <XCircle className="w-5 h-5 text-red-600 mt-0.5" />;
  if (status === "uploading") return <UploadCloud className="w-5 h-5 text-blue-600 mt-0.5 animate-pulse" />;
  if (status === "awaiting_asin") return <Loader2 className="w-5 h-5 text-amber-600 mt-0.5 animate-spin" />;
  if (status === "manual_review") return <Clock className="w-5 h-5 text-muted-foreground mt-0.5" />;
  return <Loader2 className="w-5 h-5 text-muted-foreground mt-0.5 animate-spin" />;
}

function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  if (total < 60) return `${total}s elapsed`;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}m ${s.toString().padStart(2, "0")}s elapsed`;
}

// apiRequest throws errors of the shape `"<status>: <body>"`, where the body
// is the JSON we returned from the server. Pull out the human-readable
// `message` field so toasts don't show "401: {\"message\":\"...\"}".
function extractErrorMessage(err: any): string {
  const raw = err?.message || "";
  const m = /^\d+:\s*([\s\S]*)$/.exec(raw);
  const body = m ? m[1] : raw;
  if (body && body.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(body);
      return parsed?.message || parsed?.error || body;
    } catch {
      return body;
    }
  }
  return body;
}

function prettyName(partner: string) {
  switch (partner) {
    case "amazon_kdp": return "Amazon KDP";
    case "draft2digital": return "Draft2Digital";
    default: return partner;
  }
}
