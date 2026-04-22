import { useState } from "react";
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
import { CheckCircle2, ExternalLink, Loader2, Plug, Rocket, Unplug, XCircle } from "lucide-react";

interface DistributionChannel {
  partner: string;
  name: string;
  description: string;
  enabled: boolean;
  setupRequired: boolean;
  revenueShare: number;
  manualSetup?: boolean;
}

interface DistributionSubmission {
  id: number;
  bookId: number;
  partner: string;
  status: "pending" | "submitted" | "failed";
  externalId?: string | null;
  listingUrl?: string | null;
  message?: string | null;
  createdAt: string;
}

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
  });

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
      toast({ title: "Connection failed", description: err?.message || "Could not save credentials", variant: "destructive" });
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
      toast({
        title: `Published to ${prettyName(vars.partner)}`,
        description: data?.submission?.message || "Submission accepted.",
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
          {channels.map((c) => (
            <Card key={c.partner} className="border-border/60">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{c.name}</CardTitle>
                    <CardDescription className="mt-1">{c.description}</CardDescription>
                  </div>
                  <Badge variant={c.enabled ? "default" : "outline"}>
                    {c.enabled ? "Connected" : "Not connected"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2 pt-2">
                {c.enabled ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => { setPublishPartner(c.partner); setSelectedBookId(""); }}
                      data-testid={`button-publish-${c.partner}`}
                    >
                      <Rocket className="w-4 h-4 mr-2" />
                      Publish to {c.name}
                    </Button>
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
          ))}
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
              {submissions.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-lg border border-border/60 p-3"
                  data-testid={`submission-row-${s.id}`}
                >
                  <div className="flex items-start gap-3">
                    {s.status === "submitted" ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                    ) : s.status === "failed" ? (
                      <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    ) : (
                      <Loader2 className="w-5 h-5 text-muted-foreground mt-0.5 animate-spin" />
                    )}
                    <div>
                      <div className="text-sm font-medium">
                        {prettyName(s.partner)} · Book #{s.bookId}
                        {s.externalId ? <span className="ml-2 text-xs text-muted-foreground">id {s.externalId}</span> : null}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(s.createdAt).toLocaleString()}
                      </div>
                      {s.message ? (
                        <div className={`text-sm mt-1 ${s.status === "failed" ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`}>
                          {s.message}
                        </div>
                      ) : null}
                    </div>
                  </div>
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
              ))}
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

function prettyName(partner: string) {
  switch (partner) {
    case "amazon_kdp": return "Amazon KDP";
    case "draft2digital": return "Draft2Digital";
    default: return partner;
  }
}
