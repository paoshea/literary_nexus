import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Building2, Users, BookOpen, DollarSign, FileText, AlertTriangle, Plus, ExternalLink, RefreshCw, CheckCircle2, XCircle, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PublisherOrg {
  id: number;
  name: string;
  tier: string;
  organizationCode: string;
  subscriptionStatus: string | null;
  authorLimit: number | null;
  submissionLimit: number | null;
  createdAt: string | null;
}

interface AuthorRow {
  relationshipId: number;
  authorId: string;
  contractType: string;
  royaltyRate: string | null;
  status: string | null;
  contractStart: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  profileImageUrl: string | null;
}

interface SubmissionRow {
  id: number;
  title: string;
  author: string | null;
  status: string | null;
  submittedAt: string | null;
  publishedAt: string | null;
  genre: string | null;
  createdAt: string | null;
}

interface DistributionSubmission {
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

interface DashboardResponse {
  success: boolean;
  dashboard?: {
    organization: PublisherOrg | null;
    totalAuthors: number;
    activeSubmissions: number;
    monthlyRevenue: number;
    authors: AuthorRow[];
    recentSubmissions: SubmissionRow[];
  };
  error?: string;
}

interface OrgListResponse {
  success: boolean;
  organizations: PublisherOrg[];
}

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);

const formatDate = (s: string | null) =>
  s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";

const submissionStatusVariant = (status: string | null): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case "published":
      return "default";
    case "submitted":
    case "under_review":
      return "secondary";
    case "rejected":
      return "destructive";
    default:
      return "outline";
  }
};

export default function PublisherOrgDashboard() {
  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);

  const orgsQuery = useQuery<OrgListResponse>({
    queryKey: ["/api/publishing/publisher/organizations"],
  });

  const organizations = orgsQuery.data?.organizations ?? [];

  useEffect(() => {
    if (selectedOrgId == null && organizations.length > 0) {
      setSelectedOrgId(organizations[0].id);
    }
  }, [organizations, selectedOrgId]);

  const dashboardQuery = useQuery<DashboardResponse>({
    queryKey: ["/api/publishing/publisher/organizations", selectedOrgId, "dashboard"],
    enabled: selectedOrgId != null,
  });

  const dashboard = dashboardQuery.data?.dashboard;
  const isLoading = orgsQuery.isLoading || (selectedOrgId != null && dashboardQuery.isLoading);

  const submissionsQuery = useQuery<SubmissionsResponse>({
    queryKey: ["/api/self-publishing/distribution-channels/submissions"],
    enabled: selectedOrgId != null,
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [republishingKey, setRepublishingKey] = useState<string | null>(null);

  const republishMutation = useMutation({
    mutationFn: async ({ partner, bookId }: { partner: string; bookId: number }) => {
      return apiRequest("POST", `/api/self-publishing/distribution-channels/${partner}/publish`, { bookId });
    },
    onMutate: ({ partner, bookId }) => {
      setRepublishingKey(`${partner}-${bookId}`);
    },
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

  const orgSubmissionBookIds = useMemo(
    () => new Set((dashboard?.recentSubmissions ?? []).map((s) => s.id)),
    [dashboard],
  );

  const externalListings = useMemo(() => {
    const all = submissionsQuery.data?.submissions ?? [];
    // Show submissions for books that belong to the currently selected org's submissions list.
    // If the org has no submissions yet, fall back to showing all of the user's submissions
    // so newly-pushed books still surface.
    const filtered = orgSubmissionBookIds.size > 0
      ? all.filter((s) => orgSubmissionBookIds.has(s.bookId))
      : all;
    // Group by bookId then by partner, keeping only the latest submission per (book, partner).
    const latestByKey = new Map<string, DistributionSubmission>();
    for (const s of filtered) {
      const key = `${s.bookId}-${s.partner}`;
      const existing = latestByKey.get(key);
      if (!existing || new Date(s.updatedAt ?? s.createdAt ?? 0) > new Date(existing.updatedAt ?? existing.createdAt ?? 0)) {
        latestByKey.set(key, s);
      }
    }
    const grouped = new Map<number, DistributionSubmission[]>();
    for (const s of latestByKey.values()) {
      const list = grouped.get(s.bookId) ?? [];
      list.push(s);
      grouped.set(s.bookId, list);
    }
    return grouped;
  }, [submissionsQuery.data, orgSubmissionBookIds]);

  const bookTitleById = useMemo(() => {
    const map = new Map<number, string>();
    for (const s of dashboard?.recentSubmissions ?? []) map.set(s.id, s.title);
    return map;
  }, [dashboard]);

  const kpis = useMemo(
    () => [
      { label: "Active Authors", value: dashboard ? dashboard.totalAuthors : 0, icon: Users, hint: "Roster size" },
      { label: "Active Submissions", value: dashboard ? dashboard.activeSubmissions : 0, icon: FileText, hint: "Awaiting review" },
      {
        label: "Monthly Revenue",
        value: dashboard ? formatCurrency(dashboard.monthlyRevenue) : "$0",
        icon: DollarSign,
        hint: "Month to date",
      },
      {
        label: "Total Books",
        value: dashboard?.recentSubmissions ? dashboard.recentSubmissions.length : 0,
        icon: BookOpen,
        hint: "In catalog",
      },
    ],
    [dashboard],
  );

  if (orgsQuery.isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6" data-testid="publisher-org-dashboard-loading">
        <Skeleton className="h-10 w-72" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (orgsQuery.isError) {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Couldn't load your publisher organizations</AlertTitle>
          <AlertDescription>{(orgsQuery.error as Error)?.message ?? "Please try again."}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="container mx-auto p-6" data-testid="publisher-org-dashboard-empty">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              <div>
                <CardTitle>No publisher organizations yet</CardTitle>
                <CardDescription>
                  Create a publisher organization to manage authors, submissions, and revenue from one place.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Link href="/publisher-organizations">
              <Button data-testid="button-create-org">
                <Plus className="h-4 w-4 mr-2" />
                Create publisher organization
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="publisher-org-dashboard">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publisher Dashboard</h1>
          <p className="text-muted-foreground">
            Live view of your publisher organization's roster, submissions, and revenue.
          </p>
        </div>
        <div className="w-full md:w-72">
          <Select
            value={selectedOrgId?.toString() ?? ""}
            onValueChange={(v) => setSelectedOrgId(parseInt(v, 10))}
          >
            <SelectTrigger data-testid="select-org">
              <SelectValue placeholder="Choose organization" />
            </SelectTrigger>
            <SelectContent>
              {organizations.map((org) => (
                <SelectItem key={org.id} value={org.id.toString()}>
                  {org.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {dashboard?.organization && (
        <Card data-testid="org-info-card">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <Building2 className="h-8 w-8 text-primary" />
                <div>
                  <CardTitle>{dashboard.organization.name}</CardTitle>
                  <CardDescription>
                    Code <span className="font-mono">{dashboard.organization.organizationCode}</span> · Tier{" "}
                    {dashboard.organization.tier}
                  </CardDescription>
                </div>
              </div>
              <Badge variant={dashboard.organization.subscriptionStatus === "active" ? "default" : "secondary"}>
                {dashboard.organization.subscriptionStatus ?? "unknown"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3 text-sm">
            <div>
              <div className="text-muted-foreground">Author limit</div>
              <div className="font-medium">{dashboard.organization.authorLimit ?? "—"}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Submission limit</div>
              <div className="font-medium">{dashboard.organization.submissionLimit ?? "—"}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Created</div>
              <div className="font-medium">{formatDate(dashboard.organization.createdAt)}</div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} data-testid={`kpi-${kpi.label.toLowerCase().replace(/\s+/g, "-")}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{kpi.label}</CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-7 w-20" />
              ) : (
                <div className="text-2xl font-bold">{kpi.value}</div>
              )}
              <p className="text-xs text-muted-foreground">{kpi.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {dashboardQuery.isError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Couldn't load dashboard data</AlertTitle>
          <AlertDescription>{(dashboardQuery.error as Error)?.message ?? "Please try again."}</AlertDescription>
        </Alert>
      )}

      <Card data-testid="authors-card">
        <CardHeader>
          <CardTitle>Top Authors</CardTitle>
          <CardDescription>Most recent additions to your roster (up to 10).</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-48" />
          ) : dashboard && dashboard.authors.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Contract</TableHead>
                  <TableHead>Royalty</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Since</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboard.authors.map((a) => {
                  const initials = `${a.firstName?.[0] ?? ""}${a.lastName?.[0] ?? ""}`.toUpperCase() || "?";
                  return (
                    <TableRow key={a.relationshipId} data-testid={`author-row-${a.relationshipId}`}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            {a.profileImageUrl && <AvatarImage src={a.profileImageUrl} alt="" />}
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">
                              {a.firstName || a.lastName ? `${a.firstName ?? ""} ${a.lastName ?? ""}`.trim() : a.email ?? "Unknown"}
                            </div>
                            <div className="text-xs text-muted-foreground">{a.email}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{a.contractType}</Badge>
                      </TableCell>
                      <TableCell>{a.royaltyRate ? `${a.royaltyRate}%` : "—"}</TableCell>
                      <TableCell>
                        <Badge variant={a.status === "active" ? "default" : "secondary"}>{a.status ?? "—"}</Badge>
                      </TableCell>
                      <TableCell>{formatDate(a.contractStart)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground" data-testid="authors-empty">
              No authors signed yet. Invite authors from the publisher organization page to start building your roster.
            </p>
          )}
        </CardContent>
      </Card>

      <Card data-testid="submissions-card">
        <CardHeader>
          <CardTitle>Recent Submissions</CardTitle>
          <CardDescription>Latest books submitted under this publisher.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-48" />
          ) : dashboard && dashboard.recentSubmissions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Genre</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboard.recentSubmissions.map((s) => (
                  <TableRow key={s.id} data-testid={`submission-row-${s.id}`}>
                    <TableCell className="font-medium">
                      <Link href={`/book/${s.id}`} className="hover:underline">
                        {s.title}
                      </Link>
                    </TableCell>
                    <TableCell>{s.author ?? "—"}</TableCell>
                    <TableCell>{s.genre ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={submissionStatusVariant(s.status)}>{s.status ?? "—"}</Badge>
                    </TableCell>
                    <TableCell>{formatDate(s.submittedAt ?? s.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-sm text-muted-foreground" data-testid="submissions-empty">
              No submissions yet. Authors on your roster can submit manuscripts from their dashboard.
            </p>
          )}
        </CardContent>
      </Card>

      <Card data-testid="external-listings-card">
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <div>
              <CardTitle>External Listings</CardTitle>
              <CardDescription>
                Status of every push to Amazon KDP and Draft2Digital. Click a listing to open it on the partner site, or
                re-publish to retry a failed attempt.
              </CardDescription>
            </div>
            <Link href="/self-publishing-marketplace">
              <Button variant="outline" size="sm" data-testid="button-manage-distribution">
                Manage distribution
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {submissionsQuery.isLoading ? (
            <Skeleton className="h-32" />
          ) : submissionsQuery.isError ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Couldn't load distribution submissions</AlertTitle>
              <AlertDescription>
                {(submissionsQuery.error as Error)?.message ?? "Please try again."}
              </AlertDescription>
            </Alert>
          ) : externalListings.size === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="external-listings-empty">
              No books have been pushed to an external retailer yet. Connect Amazon KDP or Draft2Digital from the
              marketplace, then publish a book to see its listing status here.
            </p>
          ) : (
            <div className="space-y-4">
              {Array.from(externalListings.entries()).map(([bookId, rows]) => (
                <div key={bookId} className="rounded-md border p-4 space-y-3" data-testid={`external-book-${bookId}`}>
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/book/${bookId}`}
                      className="font-medium hover:underline"
                      data-testid={`external-book-title-${bookId}`}
                    >
                      {bookTitleById.get(bookId) ?? `Book #${bookId}`}
                    </Link>
                    <span className="text-xs text-muted-foreground">{rows.length} retailer{rows.length === 1 ? "" : "s"}</span>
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
                      return (
                        <div
                          key={row.id}
                          className="flex items-start justify-between gap-2 rounded border p-3 text-sm"
                          data-testid={`external-row-${row.id}`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="capitalize">
                                {row.partner.replace(/_/g, " ")}
                              </Badge>
                              <Badge variant={statusVariant} className="flex items-center gap-1">
                                <StatusIcon className="h-3 w-3" />
                                {row.status}
                              </Badge>
                            </div>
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
                            disabled={republishMutation.isPending && republishingKey === key}
                            onClick={() => republishMutation.mutate({ partner: row.partner, bookId: row.bookId })}
                            data-testid={`button-republish-${row.id}`}
                          >
                            <RefreshCw className={`h-3 w-3 mr-1 ${republishMutation.isPending && republishingKey === key ? "animate-spin" : ""}`} />
                            Re-publish
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
