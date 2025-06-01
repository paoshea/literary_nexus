import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Settings, Key, Bot, Globe, User, Shield } from "lucide-react";

export default function SettingsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [openaiKey, setOpenaiKey] = useState("");
  const [anthropicKey, setAnthropicKey] = useState("");
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showAnthropicKey, setShowAnthropicKey] = useState(false);

  // Get current API providers status
  const { data: providers } = useQuery({
    queryKey: ["/api/ai/providers"],
  });

  // Save API keys mutation
  const saveKeysMutation = useMutation({
    mutationFn: async (keys: { openaiKey?: string; anthropicKey?: string }) => {
      const response = await apiRequest("POST", "/api/ai/configure", keys);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "API Keys Saved",
        description: "Your AI provider configuration has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/providers"] });
      setOpenaiKey("");
      setAnthropicKey("");
    },
    onError: (error: Error) => {
      toast({
        title: "Configuration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSaveKeys = () => {
    if (!openaiKey && !anthropicKey) {
      toast({
        title: "No Keys Provided",
        description: "Please enter at least one API key to configure.",
        variant: "destructive",
      });
      return;
    }

    const keys: { openaiKey?: string; anthropicKey?: string } = {};
    if (openaiKey) keys.openaiKey = openaiKey;
    if (anthropicKey) keys.anthropicKey = anthropicKey;

    saveKeysMutation.mutate(keys);
  };

  const maskKey = (key: string) => {
    if (!key || key.length < 8) return key;
    return key.substring(0, 4) + "••••••••" + key.substring(key.length - 4);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2 flex items-center gap-3">
          <Settings className="h-8 w-8" />
          Settings
        </h1>
        <p className="text-neutral-600">
          Manage your account preferences and AI provider configurations
        </p>
      </div>

      <Tabs defaultValue="ai" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="ai" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            AI Providers
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Account
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Privacy
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            General
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai" className="space-y-6">
          {/* Current Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5" />
                AI Provider Status
              </CardTitle>
              <CardDescription>
                Current status of your configured AI providers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {providers?.map((provider: any) => (
                  <div key={provider.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-semibold">{provider.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {provider.models?.length || 0} models available
                      </p>
                    </div>
                    <Badge variant={provider.isConfigured ? "default" : "secondary"}>
                      {provider.isConfigured ? "Configured" : "Not Configured"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* API Key Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Configure API Keys
              </CardTitle>
              <CardDescription>
                Add your AI provider API keys to enable AI features. Your keys are stored securely and encrypted.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* OpenAI Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">OpenAI</h4>
                  <Badge variant={providers?.find((p: any) => p.name === 'OpenAI')?.isConfigured ? "default" : "outline"}>
                    {providers?.find((p: any) => p.name === 'OpenAI')?.isConfigured ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="openai-key">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="openai-key"
                      type={showOpenaiKey ? "text" : "password"}
                      placeholder="sk-..."
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    >
                      {showOpenaiKey ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key from{" "}
                    <a 
                      href="https://platform.openai.com/api-keys" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      OpenAI Dashboard
                    </a>
                  </p>
                </div>
              </div>

              {/* Anthropic Configuration */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-semibold">Anthropic (Claude)</h4>
                  <Badge variant={providers?.find((p: any) => p.name === 'Anthropic')?.isConfigured ? "default" : "outline"}>
                    {providers?.find((p: any) => p.name === 'Anthropic')?.isConfigured ? "Configured" : "Not Configured"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="anthropic-key">API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      id="anthropic-key"
                      type={showAnthropicKey ? "text" : "password"}
                      placeholder="sk-ant-..."
                      value={anthropicKey}
                      onChange={(e) => setAnthropicKey(e.target.value)}
                      className="flex-1"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAnthropicKey(!showAnthropicKey)}
                    >
                      {showAnthropicKey ? "Hide" : "Show"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Get your API key from{" "}
                    <a 
                      href="https://console.anthropic.com/account/keys" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      Anthropic Console
                    </a>
                  </p>
                </div>
              </div>

              <Button 
                onClick={handleSaveKeys}
                disabled={saveKeysMutation.isPending || (!openaiKey && !anthropicKey)}
                className="w-full"
              >
                {saveKeysMutation.isPending ? "Saving..." : "Save API Keys"}
              </Button>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-semibold text-blue-900 mb-2">Important Notes:</h5>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• API keys are stored securely and encrypted</li>
                  <li>• You only pay for what you use directly to the AI providers</li>
                  <li>• Keys are used only for your AI requests within this platform</li>
                  <li>• You can update or remove keys at any time</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Manage your account details and preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Account settings coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Privacy & Security</CardTitle>
              <CardDescription>Control your privacy settings and data usage</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Privacy settings coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>General Preferences</CardTitle>
              <CardDescription>Configure general application settings</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">General settings coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}