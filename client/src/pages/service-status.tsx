import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, AlertCircle, XCircle, Activity, Server, Database, Globe, Mail, CreditCard } from "lucide-react";

interface ServiceCheck {
  name: string;
  status: 'operational' | 'degraded' | 'outage';
  responseTimeMs: number;
  error?: string;
}
interface SystemStatus {
  overall: 'operational' | 'degraded' | 'outage';
  uptimeSeconds: number;
  timestamp: string;
  services: ServiceCheck[];
}

function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function statusIcon(status: string, className = "h-5 w-5") {
  if (status === 'operational') return <CheckCircle className={`${className} text-green-600`} />;
  if (status === 'degraded') return <AlertCircle className={`${className} text-yellow-600`} />;
  return <XCircle className={`${className} text-red-600`} />;
}

function statusBadge(status: string) {
  if (status === 'operational') return <Badge className="bg-green-100 text-green-800">Operational</Badge>;
  if (status === 'degraded') return <Badge className="bg-yellow-100 text-yellow-800">Degraded</Badge>;
  return <Badge className="bg-red-100 text-red-800">Outage</Badge>;
}

function serviceIcon(name: string) {
  if (name === "API Gateway") return <Server className="h-5 w-5 text-blue-600" />;
  if (name === "Web Application") return <Globe className="h-5 w-5 text-green-600" />;
  if (name === "Database") return <Database className="h-5 w-5 text-purple-600" />;
  if (name === "Email Service") return <Mail className="h-5 w-5 text-yellow-600" />;
  if (name.startsWith("Stripe")) return <CreditCard className="h-5 w-5 text-indigo-600" />;
  return <Server className="h-5 w-5 text-gray-600" />;
}

export default function ServiceStatusPage() {
  const { data, refetch, isFetching, dataUpdatedAt } = useQuery<SystemStatus>({
    queryKey: ["/api/system/status"],
    refetchInterval: 30_000,
  });

  const overall = data?.overall ?? 'operational';
  const services: ServiceCheck[] = data?.services ?? [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Activity className="h-10 w-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Service Status</h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Real-time status of BookBridge services and infrastructure
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-3">
                {statusIcon(overall, "h-6 w-6")}
                <span>Overall System Status</span>
              </CardTitle>
              <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                {isFetching ? "Refreshing…" : "Refresh"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              {overall === 'operational' ? (
                <div>
                  <p className="text-2xl font-bold text-green-600 mb-2">All Systems Operational</p>
                  <p className="text-gray-600 dark:text-gray-400">All services are running smoothly with no known issues.</p>
                </div>
              ) : overall === 'degraded' ? (
                <div>
                  <p className="text-2xl font-bold text-yellow-600 mb-2">Some Systems Degraded</p>
                  <p className="text-gray-600 dark:text-gray-400">Some services are responding slowly. Check details below.</p>
                </div>
              ) : (
                <div>
                  <p className="text-2xl font-bold text-red-600 mb-2">Service Outage Detected</p>
                  <p className="text-gray-600 dark:text-gray-400">One or more services are unavailable. See details below.</p>
                </div>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                Server uptime: {data ? formatUptime(data.uptimeSeconds) : "—"}
                {" · "}
                Last updated: {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : "—"}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {services.map((service) => (
            <Card key={service.name} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center space-x-2">
                    {serviceIcon(service.name)}
                    <span>{service.name}</span>
                  </CardTitle>
                  {statusIcon(service.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                    {statusBadge(service.status)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Response Time:</span>
                    <span className="text-sm font-medium">{service.responseTimeMs}ms</span>
                  </div>
                  {service.error && (
                    <div className="text-xs text-red-600 dark:text-red-400">
                      {service.error}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Incidents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No Recent Incidents
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Live incident reporting is monitored via the status checks above. No persistent incident log is maintained yet.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
