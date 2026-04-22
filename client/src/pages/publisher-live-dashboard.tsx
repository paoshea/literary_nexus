import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  BookOpen,
  Building2,
  DollarSign,
  Download,
  Inbox,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface PublisherOrganization {
  id: number;
  name: string;
  tier?: string | null;
  ownerId?: string | null;
  monthlyFee?: string | number | null;
  authorLimit?: number | null;
  submissionLimit?: number | null;
  createdAt?: string | null;
}

interface PublisherAuthor {
  relationshipId: number;
  authorId: string;
  contractType: string | null;
  royaltyRate: string | number | null;
  status: string | null;
  contractStart: string | null;
  genres: string[] | null;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  profileImageUrl: string | null;
}

interface PublisherSubmission {
  id: number;
  title: string;
  author: string | null;
  authorUserId: string | null;
  status: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  genre: string | null;
  createdAt: string | null;
}

interface RevenuePoint {
  period: string;
  label: string;
  revenue: number;
}

interface SubmissionPoint {
  period: string;
  label: string;
  submissions: number;
}

interface PublisherDashboardData {
  organization: PublisherOrganization | null;
  totalAuthors: number;
  activeAuthors: number;
  totalBooks: number;
  activeSubmissions: number;
  monthlyRevenue: number;
  authors: PublisherAuthor[];
  recentSubmissions: PublisherSubmission[];
  revenueByMonth?: RevenuePoint[];
  submissionsByWeek?: SubmissionPoint[];
}

interface DashboardResponse {
  success: boolean;
  dashboard?: PublisherDashboardData;
  error?: string;
}

interface OrganizationsResponse {
  success: boolean;
  organizations?: PublisherOrganization[];
  error?: string;
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value || 0);

const formatDate = (value: string | null | undefined) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString();
};

const authorDisplayName = (author: PublisherAuthor) => {
  const name = [author.firstName, author.lastName].filter(Boolean).join(" ").trim();
  return name || author.email || `Author ${author.authorId.slice(0, 6)}`;
};

const statusVariant = (status: string | null | undefined) => {
  switch ((status || "").toLowerCase()) {
    case "active":
    case "published":
    case "approved":
      return "default" as const;
    case "submitted":
    case "under_review":
    case "pending":
      return "secondary" as const;
    case "rejected":
    case "inactive":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
};

function KpiCard({
  label,
  value,
  icon: Icon,
  testId,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
}) {
  return (
    <Card data-testid={testId}>
      <CardContent className="flex items-center gap-4 p-6">
        <div className="rounded-md bg-muted p-3">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold leading-none">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

const REVENUE_RANGES = [
  { value: 3, label: "Last 3 months" },
  { value: 6, label: "Last 6 months" },
  { value: 12, label: "Last 12 months" },
] as const;

const SUBMISSION_RANGES = [
  { value: 4, label: "Last 4 weeks" },
  { value: 8, label: "Last 8 weeks" },
  { value: 13, label: "Last 13 weeks" },
] as const;

const DEFAULT_MONTHS_BACK = 6;
const DEFAULT_WEEKS_BACK = 8;

const trendPrefsStorageKey = (orgId: number) =>
  `publisher-dashboard:trend-prefs:${orgId}`;

const allowedMonths = new Set<number>(REVENUE_RANGES.map((r) => r.value));
const allowedWeeks = new Set<number>(SUBMISSION_RANGES.map((r) => r.value));

const csvEscape = (value: unknown): string => {
  const str = value == null ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

const downloadCsv = (
  filename: string,
  headers: string[],
  rows: (string | number)[][],
) => {
  if (typeof window === "undefined") return;
  const lines = [headers, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\r\n");
  const blob = new Blob([`\ufeff${lines}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

function readTrendPrefs(orgId: number): { monthsBack: number; weeksBack: number } {
  if (typeof window === "undefined") {
    return { monthsBack: DEFAULT_MONTHS_BACK, weeksBack: DEFAULT_WEEKS_BACK };
  }
  try {
    const raw = window.localStorage.getItem(trendPrefsStorageKey(orgId));
    if (!raw) {
      return { monthsBack: DEFAULT_MONTHS_BACK, weeksBack: DEFAULT_WEEKS_BACK };
    }
    const parsed = JSON.parse(raw) as { monthsBack?: unknown; weeksBack?: unknown };
    const months = Number(parsed.monthsBack);
    const weeks = Number(parsed.weeksBack);
    return {
      monthsBack: allowedMonths.has(months) ? months : DEFAULT_MONTHS_BACK,
      weeksBack: allowedWeeks.has(weeks) ? weeks : DEFAULT_WEEKS_BACK,
    };
  } catch {
    return { monthsBack: DEFAULT_MONTHS_BACK, weeksBack: DEFAULT_WEEKS_BACK };
  }
}

export default function PublisherLiveDashboard() {
  const [selectedOrgId, setSelectedOrgId] = useState<number | null>(null);
  const [monthsBack, setMonthsBack] = useState<number>(DEFAULT_MONTHS_BACK);
  const [weeksBack, setWeeksBack] = useState<number>(DEFAULT_WEEKS_BACK);
  const [prefsOrgId, setPrefsOrgId] = useState<number | null>(null);

  const selectOrganization = (orgId: number) => {
    const prefs = readTrendPrefs(orgId);
    setMonthsBack(prefs.monthsBack);
    setWeeksBack(prefs.weeksBack);
    setPrefsOrgId(orgId);
    setSelectedOrgId(orgId);
  };

  const orgsQuery = useQuery<OrganizationsResponse>({
    queryKey: ["/api/publishing/publisher/organizations"],
  });

  const organizations = orgsQuery.data?.organizations ?? [];

  useEffect(() => {
    if (selectedOrgId == null && organizations.length > 0) {
      selectOrganization(organizations[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizations, selectedOrgId]);

  useEffect(() => {
    if (selectedOrgId == null) return;
    if (prefsOrgId !== selectedOrgId) return;
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        trendPrefsStorageKey(selectedOrgId),
        JSON.stringify({ monthsBack, weeksBack }),
      );
    } catch {
      // ignore storage errors (quota, disabled, etc.)
    }
  }, [selectedOrgId, prefsOrgId, monthsBack, weeksBack]);

  const dashboardQuery = useQuery<DashboardResponse>({
    queryKey: [
      "/api/publishing/publisher/organizations",
      selectedOrgId,
      "dashboard",
      monthsBack,
      weeksBack,
    ],
    enabled: selectedOrgId != null,
    queryFn: async () => {
      const params = new URLSearchParams({
        monthsBack: String(monthsBack),
        weeksBack: String(weeksBack),
      });
      const res = await fetch(
        `/api/publishing/publisher/organizations/${selectedOrgId}/dashboard?${params.toString()}`,
        { credentials: "include" },
      );
      if (!res.ok) {
        throw new Error(`${res.status}: ${await res.text()}`);
      }
      return res.json();
    },
  });

  const dashboard = dashboardQuery.data?.dashboard;

  return (
    <div className="container mx-auto space-y-6 p-6" data-testid="publisher-live-dashboard">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Publisher Dashboard</h1>
          <p className="text-muted-foreground">
            Live roster, submissions, and revenue for your publishing organization.
          </p>
        </div>
        {organizations.length > 1 && selectedOrgId != null && (
          <div className="w-full md:w-72">
            <Select
              value={String(selectedOrgId)}
              onValueChange={(v) => selectOrganization(Number(v))}
            >
              <SelectTrigger data-testid="select-organization">
                <SelectValue placeholder="Select organization" />
              </SelectTrigger>
              <SelectContent>
                {organizations.map((org) => (
                  <SelectItem key={org.id} value={String(org.id)}>
                    {org.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {orgsQuery.isLoading && (
        <div className="grid gap-4 md:grid-cols-3" data-testid="loading-organizations">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      )}

      {orgsQuery.isError && (
        <Card data-testid="error-organizations">
          <CardContent className="flex items-center gap-3 p-6 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <span>Could not load your publisher organizations. Please try again later.</span>
          </CardContent>
        </Card>
      )}

      {!orgsQuery.isLoading && !orgsQuery.isError && organizations.length === 0 && (
        <Card data-testid="empty-organizations">
          <CardHeader>
            <CardTitle>No publisher organization yet</CardTitle>
            <CardDescription>
              You need a publisher organization before this dashboard has anything to show.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/publisher-organizations">Create an organization</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {selectedOrgId != null && (
        <>
          {dashboardQuery.isLoading && (
            <div className="space-y-4" data-testid="loading-dashboard">
              <div className="grid gap-4 md:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
              </div>
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          )}

          {dashboardQuery.isError && (
            <Card data-testid="error-dashboard">
              <CardContent className="flex items-center gap-3 p-6 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                <span>Could not load the dashboard for this organization.</span>
              </CardContent>
            </Card>
          )}

          {dashboard && (
            <>
              <Card data-testid="card-organization">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <CardTitle data-testid="text-org-name">
                        {dashboard.organization?.name ?? "Unknown organization"}
                      </CardTitle>
                      <CardDescription>
                        {dashboard.organization?.tier
                          ? `${dashboard.organization.tier.charAt(0).toUpperCase()}${dashboard.organization.tier.slice(1)} tier`
                          : "Publisher organization"}
                        {dashboard.organization?.createdAt
                          ? ` · founded ${formatDate(dashboard.organization.createdAt)}`
                          : ""}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="grid gap-4 text-sm md:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground">Author limit</p>
                    <p className="font-medium" data-testid="text-author-limit">
                      {dashboard.organization?.authorLimit ?? "Unlimited"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Submission limit</p>
                    <p className="font-medium" data-testid="text-submission-limit">
                      {dashboard.organization?.submissionLimit ?? "Unlimited"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Monthly fee</p>
                    <p className="font-medium" data-testid="text-monthly-fee">
                      {dashboard.organization?.monthlyFee != null
                        ? formatCurrency(Number(dashboard.organization.monthlyFee))
                        : "—"}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-4">
                <KpiCard
                  label="Monthly revenue"
                  value={formatCurrency(dashboard.monthlyRevenue)}
                  icon={DollarSign}
                  testId="kpi-monthly-revenue"
                />
                <KpiCard
                  label="Total books"
                  value={String(dashboard.totalBooks)}
                  icon={BookOpen}
                  testId="kpi-total-books"
                />
                <KpiCard
                  label="Active authors"
                  value={String(dashboard.activeAuthors)}
                  icon={Users}
                  testId="kpi-active-authors"
                />
                <KpiCard
                  label="Active submissions"
                  value={String(dashboard.activeSubmissions)}
                  icon={Inbox}
                  testId="kpi-active-submissions"
                />
              </div>

              <div className="grid gap-4 lg:grid-cols-2" data-testid="trend-charts">
                <Card data-testid="card-revenue-trend">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle>Revenue trend</CardTitle>
                        <CardDescription>
                          Monthly succeeded payments to the organization owner over the last {monthsBack} months.
                        </CardDescription>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={(dashboard.revenueByMonth ?? []).length === 0}
                          onClick={() =>
                            downloadCsv(
                              `revenue-trend-${monthsBack}mo.csv`,
                              ["Period", "Label", "Revenue (USD)"],
                              (dashboard.revenueByMonth ?? []).map((p) => [
                                p.period,
                                p.label,
                                p.revenue,
                              ]),
                            )
                          }
                          data-testid="button-export-revenue"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Export CSV
                        </Button>
                        <div className="w-36">
                          <Select
                            value={String(monthsBack)}
                            onValueChange={(v) => setMonthsBack(Number(v))}
                          >
                            <SelectTrigger data-testid="select-revenue-range">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {REVENUE_RANGES.map((r) => (
                                <SelectItem key={r.value} value={String(r.value)}>
                                  {r.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(dashboard.revenueByMonth ?? []).length === 0 ? (
                      <p className="text-sm text-muted-foreground" data-testid="empty-revenue-trend">
                        No revenue recorded yet — once payments come in they'll appear here.
                      </p>
                    ) : (dashboard.revenueByMonth ?? []).every((p) => p.revenue === 0) ? (
                      <p className="text-sm text-muted-foreground" data-testid="empty-revenue-trend">
                        No revenue recorded in the last {monthsBack} months.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={dashboard.revenueByMonth ?? []}>
                          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                          <YAxis
                            tick={{ fontSize: 12 }}
                            tickFormatter={(v) => formatCurrency(Number(v))}
                            width={70}
                          />
                          <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#6366f1"
                            fill="#6366f1"
                            fillOpacity={0.25}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>

                <Card data-testid="card-submissions-trend">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle>Submissions per week</CardTitle>
                        <CardDescription>
                          Manuscripts attached to this publisher over the last {weeksBack} weeks.
                        </CardDescription>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={(dashboard.submissionsByWeek ?? []).length === 0}
                          onClick={() =>
                            downloadCsv(
                              `submissions-trend-${weeksBack}wk.csv`,
                              ["Period", "Label", "Submissions"],
                              (dashboard.submissionsByWeek ?? []).map((p) => [
                                p.period,
                                p.label,
                                p.submissions,
                              ]),
                            )
                          }
                          data-testid="button-export-submissions"
                        >
                          <Download className="mr-2 h-4 w-4" />
                          Export CSV
                        </Button>
                        <div className="w-36">
                          <Select
                            value={String(weeksBack)}
                            onValueChange={(v) => setWeeksBack(Number(v))}
                          >
                            <SelectTrigger data-testid="select-submissions-range">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SUBMISSION_RANGES.map((r) => (
                                <SelectItem key={r.value} value={String(r.value)}>
                                  {r.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {(dashboard.submissionsByWeek ?? []).length === 0 ? (
                      <p className="text-sm text-muted-foreground" data-testid="empty-submissions-trend">
                        No submissions yet — new manuscripts will show up here.
                      </p>
                    ) : (dashboard.submissionsByWeek ?? []).every((p) => p.submissions === 0) ? (
                      <p className="text-sm text-muted-foreground" data-testid="empty-submissions-trend">
                        No submissions in the last {weeksBack} weeks.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={dashboard.submissionsByWeek ?? []}>
                          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} width={40} />
                          <Tooltip />
                          <Bar dataKey="submissions" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="card-authors">
                <CardHeader>
                  <CardTitle>Top authors</CardTitle>
                  <CardDescription>
                    Up to 10 most recent authors signed to this publisher.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {dashboard.authors.length === 0 ? (
                    <p className="text-sm text-muted-foreground" data-testid="empty-authors">
                      No authors are signed to this publisher yet.
                    </p>
                  ) : (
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
                        {dashboard.authors.map((author) => (
                          <TableRow
                            key={author.relationshipId}
                            data-testid={`row-author-${author.relationshipId}`}
                          >
                            <TableCell>
                              <div className="font-medium">{authorDisplayName(author)}</div>
                              {author.email && (
                                <div className="text-xs text-muted-foreground">
                                  {author.email}
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">
                                {author.contractType ?? "—"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {author.royaltyRate != null
                                ? `${Number(author.royaltyRate)}%`
                                : "—"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={statusVariant(author.status)} className="capitalize">
                                {author.status ?? "unknown"}
                              </Badge>
                            </TableCell>
                            <TableCell>{formatDate(author.contractStart)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              <Card data-testid="card-submissions">
                <CardHeader>
                  <CardTitle>Recent submissions</CardTitle>
                  <CardDescription>
                    Latest manuscripts attached to this organization.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {dashboard.recentSubmissions.length === 0 ? (
                    <p className="text-sm text-muted-foreground" data-testid="empty-submissions">
                      No submissions have been received yet.
                    </p>
                  ) : (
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
                        {dashboard.recentSubmissions.map((submission) => (
                          <TableRow
                            key={submission.id}
                            data-testid={`row-submission-${submission.id}`}
                          >
                            <TableCell className="font-medium">{submission.title}</TableCell>
                            <TableCell>{submission.author ?? "—"}</TableCell>
                            <TableCell>{submission.genre ?? "—"}</TableCell>
                            <TableCell>
                              <Badge
                                variant={statusVariant(submission.status)}
                                className="capitalize"
                              >
                                {(submission.status ?? "unknown").replace(/_/g, " ")}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {formatDate(submission.submittedAt ?? submission.createdAt)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  );
}
