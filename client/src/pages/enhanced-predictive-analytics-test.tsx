import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Database, Brain, TestTube, CheckCircle } from 'lucide-react';

interface TestResults {
  prediction?: any;
  [key: string]: any; // Allow other dynamic properties
}

export default function EnhancedPredictiveAnalyticsTest() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [testResults, setTestResults] = useState<TestResults | null>(null);

  // Seed data mutation
  const seedDataMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/seed-analytics-data');
    },
    onSuccess: (data) => {
      toast({ 
        title: "Analytics data seeded successfully", 
        description: `Generated comprehensive test data with realistic patterns.` 
      });
      setTestResults(data);
    },
    onError: () => {
      toast({ title: "Seeding failed", description: "Failed to seed analytics data.", variant: "destructive" });
    }
  });

  // Enhanced prediction test
  const testPredictionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest('POST', '/api/predictive-analytics/enhanced', { type: 'revenue', timeframe: '6months' });
    },
    onSuccess: (data) => {
      toast({ 
        title: "ML prediction generated", 
        description: "Enhanced prediction completed with comprehensive analysis." 
      });
      setTestResults(prev => ({ ...prev, prediction: data }));
    },
    onError: () => {
      toast({ title: "Prediction failed", description: "Failed to generate enhanced prediction.", variant: "destructive" });
    }
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <TestTube className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">Authentication Required</h3>
            <p className="text-muted-foreground">Please log in to test enhanced predictive analytics.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Enhanced Predictive Analytics Test</h1>
        <p className="text-muted-foreground">
          Test comprehensive ML-powered forecasting with realistic data
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Database className="w-5 h-5 mr-2 text-blue-600" />
              Data Seeding
            </CardTitle>
            <CardDescription>
              Generate comprehensive test data for analytics
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              • 150+ users across all subscription tiers<br/>
              • 400+ books with realistic publication patterns<br/>
              • 3,200+ chapters with engagement data<br/>
              • 750+ notifications with read rates<br/>
              • 24 months of historical growth data
            </div>
            <Button 
              onClick={() => seedDataMutation.mutate()}
              disabled={seedDataMutation.isPending}
              className="w-full"
            >
              {seedDataMutation.isPending ? 'Seeding Data...' : 'Seed Test Data'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Brain className="w-5 h-5 mr-2 text-purple-600" />
              ML Prediction
            </CardTitle>
            <CardDescription>
              Test AI-powered forecasting algorithms
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              • Ensemble prediction algorithms<br/>
              • Historical validation tracking<br/>
              • Advanced trend analysis<br/>
              • AI-powered business insights<br/>
              • Confidence scoring system
            </div>
            <Button 
              onClick={() => testPredictionMutation.mutate()}
              disabled={testPredictionMutation.isPending}
              className="w-full"
            >
              {testPredictionMutation.isPending ? 'Generating...' : 'Test ML Prediction'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {testResults && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 text-green-600" />
              Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {testResults.success && (
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-semibold text-green-800 dark:text-green-200">
                    Data Seeding Successful
                  </h4>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    {testResults.message}
                  </p>
                  {testResults.revenueProjections && (
                    <p className="text-sm text-green-700 dark:text-green-300 mt-2">
                      Generated {testResults.revenueProjections.length} months of revenue projections
                    </p>
                  )}
                </div>
              )}

              {testResults.prediction && (
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <h4 className="font-semibold text-blue-800 dark:text-blue-200">
                    ML Prediction Generated
                  </h4>
                  <div className="grid gap-2 mt-2 text-sm">
                    <div>
                      <span className="font-medium">Predicted Value:</span> {testResults.prediction.prediction?.value?.toLocaleString() || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Confidence:</span> {Math.round((testResults.prediction.confidence?.overall || 0) * 100)}%
                    </div>
                    <div>
                      <span className="font-medium">Trend:</span> {testResults.prediction.prediction?.seasonality?.trend || 'N/A'}
                    </div>
                    <div>
                      <span className="font-medium">Model Accuracy:</span> {Math.round((testResults.prediction.historicalValidation?.averageAccuracy || 0) * 100)}%
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                  onClick={() => window.open('/enhanced-predictive-analytics', '_blank')}
                  variant="outline"
                  size="sm"
                >
                  Enhanced Analytics
                </Button>
                <Button 
                  onClick={() => window.open('/platform-owner-analytics', '_blank')}
                  variant="outline"
                  size="sm"
                >
                  Platform Analytics
                </Button>
                <Button 
                  onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/platform-owner-analytics/comprehensive'] })}
                  variant="outline"
                  size="sm"
                >
                  Refresh Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}