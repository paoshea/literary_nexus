import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Settings, Users, TrendingUp, Shield } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FoundingMemberLimits {
  authorsCount: number;
  readersCount: number;
  authorsLimit: number;
  readersLimit: number;
  foundingMembersEnabled: boolean;
  totalCount: number;
  totalLimit: number;
}

export default function PlatformSettings() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [limits, setLimits] = useState<FoundingMemberLimits | null>(null);
  const [authorsLimit, setAuthorsLimit] = useState("");
  const [readersLimit, setReadersLimit] = useState("");
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Check if user is platform admin
  const isPlatformAdmin = user?.isPlatformAdmin;

  useEffect(() => {
    if (isAuthenticated && isPlatformAdmin) {
      fetchLimits();
    }
  }, [isAuthenticated, isPlatformAdmin]);

  const fetchLimits = async () => {
    try {
      setLoading(true);
      const response = await apiRequest('GET', '/api/founding-members/limits');
      const data = await response.json();
      setLimits(data);
      setAuthorsLimit(data.authorsLimit.toString());
      setReadersLimit(data.readersLimit.toString());
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch founding member limits",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateLimit = async (setting: string, value: string) => {
    try {
      setUpdating(true);
      await apiRequest('PUT', `/api/platform-settings/${setting}`, { value });
      toast({
        title: "Success",
        description: "Setting updated successfully",
      });
      await fetchLimits(); // Refresh data
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update setting",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleSaveAuthorsLimit = () => {
    const value = parseInt(authorsLimit);
    if (isNaN(value) || value < 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }
    updateLimit('founding_members_author_limit', authorsLimit);
  };

  const handleSaveReadersLimit = () => {
    const value = parseInt(readersLimit);
    if (isNaN(value) || value < 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }
    updateLimit('founding_members_reader_limit', readersLimit);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || !isPlatformAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Shield className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              Platform administrator privileges required to access this page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Settings className="h-8 w-8" />
            Platform Settings
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage platform-wide settings and configurations
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="grid gap-6">
            {/* Founding Members Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Founding Members Management
                </CardTitle>
                <CardDescription>
                  Configure limits for founding member enrollment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {limits && (
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card className="bg-blue-50 dark:bg-blue-950/20">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                              Founding Authors
                            </p>
                            <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                              {limits.authorsCount} / {limits.authorsLimit}
                            </p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-blue-500" />
                        </div>
                        <div className="mt-2">
                          <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min((limits.authorsCount / limits.authorsLimit) * 100, 100)}%`
                              }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="bg-green-50 dark:bg-green-950/20">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-green-600 dark:text-green-400">
                              Founding Readers
                            </p>
                            <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                              {limits.readersCount} / {limits.readersLimit}
                            </p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-green-500" />
                        </div>
                        <div className="mt-2">
                          <div className="w-full bg-green-200 dark:bg-green-800 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full transition-all duration-300"
                              style={{
                                width: `${Math.min((limits.readersCount / limits.readersLimit) * 100, 100)}%`
                              }}
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="authorsLimit">Founding Authors Limit</Label>
                    <div className="flex gap-2">
                      <Input
                        id="authorsLimit"
                        type="number"
                        value={authorsLimit}
                        onChange={(e) => setAuthorsLimit(e.target.value)}
                        placeholder="Enter authors limit"
                        min="0"
                      />
                      <Button
                        onClick={handleSaveAuthorsLimit}
                        disabled={updating}
                        size="sm"
                      >
                        Save
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Maximum number of founding authors allowed
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="readersLimit">Founding Readers Limit</Label>
                    <div className="flex gap-2">
                      <Input
                        id="readersLimit"
                        type="number"
                        value={readersLimit}
                        onChange={(e) => setReadersLimit(e.target.value)}
                        placeholder="Enter readers limit"
                        min="0"
                      />
                      <Button
                        onClick={handleSaveReadersLimit}
                        disabled={updating}
                        size="sm"
                      >
                        Save
                      </Button>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Maximum number of founding readers allowed
                    </p>
                  </div>
                </div>

                {limits && (
                  <div className="mt-6 p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">Current Status</h4>
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between">
                        <span>Total Founding Members:</span>
                        <span className="font-medium">{limits.totalCount} / {limits.totalLimit}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Founding Members Enabled:</span>
                        <span className={`font-medium ${limits.foundingMembersEnabled ? 'text-green-600' : 'text-red-600'}`}>
                          {limits.foundingMembersEnabled ? 'Yes' : 'No'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}