import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RefreshCw, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface DashboardWidget {
  id: string;
  type: 'bar' | 'line' | 'pie' | 'area' | 'radial' | 'scatter' | 'metric' | 'table';
  title: string;
  dataSource: string;
  configuration: {
    xAxis?: string;
    yAxis?: string;
    groupBy?: string;
    aggregation?: 'sum' | 'avg' | 'count' | 'max' | 'min';
    timeRange?: string;
    filters?: Record<string, any>;
    colors?: string[];
    size?: 'small' | 'medium' | 'large';
  };
  position: { x: number; y: number; width: number; height: number };
}

interface DashboardWidgetRendererProps {
  widget: DashboardWidget;
  data: any[];
  onRefresh?: () => void;
  isRefreshing?: boolean;
  lastUpdated?: Date;
}

const CHART_COLORS = [
  '#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
];

export function DashboardWidgetRenderer({ 
  widget, 
  data, 
  onRefresh, 
  isRefreshing = false, 
  lastUpdated 
}: DashboardWidgetRendererProps) {
  const renderChart = () => {
    if (!data || data.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-muted-foreground">
          No data available
        </div>
      );
    }

    const colors = widget.configuration.colors || CHART_COLORS;

    switch (widget.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill={colors[0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke={colors[0]} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'metric':
        const primaryMetric = data.find(d => d.name === 'Total Users' || d.name === 'Total Revenue' || data[0]);
        const metricValue = primaryMetric?.value || 0;
        const metricName = primaryMetric?.name || 'Metric';
        const growth = primaryMetric?.growth || 0;
        
        return (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-3xl font-bold text-primary">{metricValue.toLocaleString()}</div>
            <div className="text-sm text-muted-foreground mb-2">{metricName}</div>
            {growth !== 0 && (
              <Badge variant={growth > 0 ? "default" : "destructive"}>
                {growth > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                {Math.abs(growth).toFixed(1)}%
              </Badge>
            )}
          </div>
        );

      case 'table':
        return (
          <div className="overflow-auto h-full">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Name</th>
                  <th className="text-right p-2">Value</th>
                  <th className="text-right p-2">Category</th>
                </tr>
              </thead>
              <tbody>
                {data.slice(0, 10).map((row, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2">{row.name}</td>
                    <td className="text-right p-2">{row.value?.toLocaleString()}</td>
                    <td className="text-right p-2">
                      {row.category && (
                        <Badge variant="outline" className="text-xs">
                          {row.category}
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Unsupported widget type: {widget.type}
          </div>
        );
    }
  };

  const getWidgetHeight = () => {
    switch (widget.configuration.size) {
      case 'small': return 'h-64';
      case 'large': return 'h-96';
      default: return 'h-80';
    }
  };

  return (
    <Card className={`${getWidgetHeight()} flex flex-col`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{widget.title}</CardTitle>
            <CardDescription className="text-xs">
              {widget.dataSource.replace('_', ' ').toUpperCase()}
              {lastUpdated && (
                <span className="ml-2">
                  • Updated {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </CardDescription>
          </div>
          {onRefresh && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        {renderChart()}
      </CardContent>
    </Card>
  );
}