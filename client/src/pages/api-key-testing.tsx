import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, CheckCircle, XCircle, Key, Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface ApiKeyResult {
  name: string;
  status: 'working' | 'failed' | 'missing';
  preview: string;
  response?: string;
  error?: string;
}

interface TestResults {
  keys: ApiKeyResult[];
  workingKey: string | null;
  errors: string[];
}

export default function ApiKeyTesting() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<TestResults | null>(null);
  const { toast } = useToast();

  const testApiKeys = async () => {
    setTesting(true);
    try {
      const response = await apiRequest('POST', '/api/test-openai-keys', {});
      const data = await response.json();
      setResults(data);
      
      const workingKeys = data.keys.filter((k: ApiKeyResult) => k.status === 'working').length;
      toast({
        title: "API Key Test Complete",
        description: `Found ${workingKeys} working API key${workingKeys !== 1 ? 's' : ''}`,
        variant: workingKeys > 0 ? "default" : "destructive"
      });
    } catch (error) {
      toast({
        title: "Test Failed",
        description: "Failed to test API keys. Admin access required.",
        variant: "destructive"
      });
    } finally {
      setTesting(false);
    }
  };

  const testAllProviders = async () => {
    setTesting(true);
    try {
      const response = await apiRequest('GET', '/api/test-ai-providers');
      const data = await response.json();
      setResults(data);
      
      const workingKeys = data.keys.filter((k: ApiKeyResult) => k.status === 'working').length;
      toast({
        title: "All Providers Test Complete",
        description: `Found ${workingKeys} working provider${workingKeys !== 1 ? 's' : ''} (OpenAI, Anthropic, DeepSeek)`,
        variant: workingKeys > 0 ? "default" : "destructive"
      });
    } catch (error) {
      toast({
        title: "Test Failed",
        description: "Failed to test AI providers. Admin access required.",
        variant: "destructive"
      });
    } finally {
      setTesting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'working':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'missing':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'working':
        return <Badge variant="default" className="bg-green-100 text-green-800">Working</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'missing':
        return <Badge variant="secondary">Missing</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
          <Key className="h-8 w-8 text-blue-500" />
          API Key Testing Center
        </h1>
        <p className="text-muted-foreground">
          Test and validate API keys for AI service providers
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Test Environment API Keys</CardTitle>
          <CardDescription>
            Test all configured API keys to identify working providers and resolve quota issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              onClick={testApiKeys} 
              disabled={testing}
              variant="outline"
            >
              {testing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testing...
                </>
              ) : (
                "Test OpenAI Keys"
              )}
            </Button>
            
            <Button 
              onClick={testAllProviders} 
              disabled={testing}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {testing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Testing...
                </>
              ) : (
                "Test All Providers"
              )}
            </Button>
          </div>

          {results && (
            <div className="space-y-4">
              <Separator />
              
              <div className="grid gap-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Test Results</h3>
                  {results.workingKey && (
                    <Badge variant="default" className="bg-blue-100 text-blue-800">
                      Primary: {results.workingKey}
                    </Badge>
                  )}
                </div>

                {results.keys.map((key, index) => (
                  <Card key={index} className="border-l-4 border-l-gray-200">
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(key.status)}
                          <span className="font-medium">{key.name}</span>
                        </div>
                        {getStatusBadge(key.status)}
                      </div>
                      
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div>Preview: <code className="bg-gray-100 px-1 rounded">{key.preview}</code></div>
                        
                        {key.response && (
                          <div className="text-green-700">
                            Response: "{key.response}..."
                          </div>
                        )}
                        
                        {key.error && (
                          <div className="text-red-700">
                            Error: {key.error}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {results.errors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-red-700">Error Summary</h4>
                  <div className="bg-red-50 p-3 rounded-md">
                    {results.errors.map((error, index) => (
                      <div key={index} className="text-sm text-red-700">
                        {error}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-blue-50 p-4 rounded-md">
                <h4 className="font-medium text-blue-800 mb-2">Recommendations</h4>
                <div className="text-sm text-blue-700 space-y-1">
                  {results.keys.filter(k => k.status === 'working').length === 0 && (
                    <div>• No working API keys found. Please check API key configuration.</div>
                  )}
                  {results.keys.some(k => k.error?.includes('quota')) && (
                    <div>• Some keys have exceeded quota limits. Consider upgrading billing plans.</div>
                  )}
                  {results.keys.filter(k => k.status === 'working').length > 0 && (
                    <div>• Working API keys detected. Fallback system is operational.</div>
                  )}
                  {results.keys.some(k => k.status === 'missing') && (
                    <div>• Some environment variables are not set. Check deployment configuration.</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}