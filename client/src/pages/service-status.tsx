import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle, AlertCircle, XCircle, Clock, Activity, Server, Database, Globe } from "lucide-react";

interface ServiceStatus {
  name: string;
  status: 'operational' | 'degraded' | 'outage' | 'maintenance';
  uptime: string;
  responseTime: string;
  lastUpdated: string;
}

interface IncidentStatus {
  id: string;
  title: string;
  status: 'investigating' | 'identified' | 'monitoring' | 'resolved';
  severity: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  updatedAt: string;
  description: string;
}

const services: ServiceStatus[] = [
  {
    name: "API Gateway",
    status: "operational",
    uptime: "99.98%",
    responseTime: "245ms",
    lastUpdated: "2 minutes ago"
  },
  {
    name: "Web Application",
    status: "operational", 
    uptime: "99.95%",
    responseTime: "180ms",
    lastUpdated: "1 minute ago"
  },
  {
    name: "Database",
    status: "operational",
    uptime: "99.99%",
    responseTime: "12ms",
    lastUpdated: "30 seconds ago"
  },
  {
    name: "File Storage",
    status: "operational",
    uptime: "99.97%",
    responseTime: "320ms",
    lastUpdated: "3 minutes ago"
  },
  {
    name: "Authentication",
    status: "operational",
    uptime: "99.96%",
    responseTime: "95ms",
    lastUpdated: "1 minute ago"
  },
  {
    name: "Email Service",
    status: "operational",
    uptime: "99.94%",
    responseTime: "1.2s",
    lastUpdated: "5 minutes ago"
  }
];

const incidents: IncidentStatus[] = [
  {
    id: "INC-001",
    title: "Scheduled Maintenance - Database Optimization",
    status: "monitoring",
    severity: "low",
    createdAt: "2025-05-29T10:00:00Z",
    updatedAt: "2025-05-29T12:00:00Z",
    description: "We performed scheduled database optimization. All services are now operating normally."
  }
];

export default function ServiceStatus() {
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-600" />;
      case 'outage':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'maintenance':
        return <Clock className="h-5 w-5 text-blue-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return <Badge className="bg-green-100 text-green-800">Operational</Badge>;
      case 'degraded':
        return <Badge className="bg-yellow-100 text-yellow-800">Degraded</Badge>;
      case 'outage':
        return <Badge className="bg-red-100 text-red-800">Outage</Badge>;
      case 'maintenance':
        return <Badge className="bg-blue-100 text-blue-800">Maintenance</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const getIncidentBadge = (severity: string) => {
    switch (severity) {
      case 'low':
        return <Badge className="bg-green-100 text-green-800">Low</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>;
      case 'high':
        return <Badge className="bg-orange-100 text-orange-800">High</Badge>;
      case 'critical':
        return <Badge className="bg-red-100 text-red-800">Critical</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const handleRefresh = () => {
    setLastRefresh(new Date());
  };

  const allOperational = services.every(service => service.status === 'operational');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Activity className="h-10 w-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Service Status</h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Real-time status of BookBridge services and infrastructure
          </p>
        </div>

        {/* Overall Status */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center space-x-3">
                {allOperational ? (
                  <CheckCircle className="h-6 w-6 text-green-600" />
                ) : (
                  <AlertCircle className="h-6 w-6 text-yellow-600" />
                )}
                <span>Overall System Status</span>
              </CardTitle>
              <Button variant="outline" onClick={handleRefresh}>
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              {allOperational ? (
                <div>
                  <p className="text-2xl font-bold text-green-600 mb-2">All Systems Operational</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    All services are running smoothly with no known issues.
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-2xl font-bold text-yellow-600 mb-2">Some Systems Affected</p>
                  <p className="text-gray-600 dark:text-gray-400">
                    We are experiencing issues with some services. Please check individual service status below.
                  </p>
                </div>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Service Status Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {services.map((service, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center space-x-2">
                    {service.name === "API Gateway" && <Server className="h-5 w-5 text-blue-600" />}
                    {service.name === "Web Application" && <Globe className="h-5 w-5 text-green-600" />}
                    {service.name === "Database" && <Database className="h-5 w-5 text-purple-600" />}
                    {service.name === "File Storage" && <Server className="h-5 w-5 text-orange-600" />}
                    {service.name === "Authentication" && <CheckCircle className="h-5 w-5 text-red-600" />}
                    {service.name === "Email Service" && <Globe className="h-5 w-5 text-yellow-600" />}
                    <span>{service.name}</span>
                  </CardTitle>
                  {getStatusIcon(service.status)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                    {getStatusBadge(service.status)}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Uptime:</span>
                    <span className="text-sm font-medium">{service.uptime}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Response Time:</span>
                    <span className="text-sm font-medium">{service.responseTime}</span>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Updated {service.lastUpdated}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Incidents */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Incidents</CardTitle>
          </CardHeader>
          <CardContent>
            {incidents.length > 0 ? (
              <div className="space-y-6">
                {incidents.map((incident) => (
                  <div key={incident.id} className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {incident.title}
                      </h3>
                      <div className="flex space-x-2">
                        {getIncidentBadge(incident.severity)}
                        <Badge variant="outline">{incident.status}</Badge>
                      </div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 mb-3">
                      {incident.description}
                    </p>
                    <div className="flex space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <span>Created: {new Date(incident.createdAt).toLocaleString()}</span>
                      <span>Updated: {new Date(incident.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No Recent Incidents
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  All systems have been running smoothly with no reported incidents in the last 30 days.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscribe to Updates */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Stay Updated</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                Get notified about service updates and maintenance windows.
              </p>
              <div className="space-x-4">
                <Button>Subscribe to Updates</Button>
                <Button variant="outline">RSS Feed</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}