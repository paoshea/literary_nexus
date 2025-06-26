import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Mail, Send, Users, Target, CheckCircle, AlertTriangle, Settings } from "lucide-react";

const broadcastSchema = z.object({
  subject: z.string().min(1, "Subject is required").max(200, "Subject too long"),
  content: z.string().min(10, "Content must be at least 10 characters").max(5000, "Content too long"),
  recipientType: z.enum(["all", "tier", "founding_members", "platform_owners", "custom"]),
  tierFilter: z.string().optional(),
  customEmails: z.string().optional(),
  includeUnsubscribed: z.boolean().default(false),
  sendTestFirst: z.boolean().default(true),
});

type BroadcastForm = z.infer<typeof broadcastSchema>;

interface UserStats {
  totalUsers: number;
  byTier: Record<string, number>;
  foundingMembers: number;
  platformOwners: number;
}

interface EmailConfig {
  provider: string;
  configured: boolean;
  environment: {
    GMAIL_USER: boolean;
    GMAIL_APP_PASSWORD: boolean;
    SENDGRID_API_KEY: boolean;
  };
  gmailUserLength?: number;
  appPasswordLength?: number;
}

export default function EmailBroadcast() {
  const [previewMode, setPreviewMode] = useState(false);
  const [estimatedRecipients, setEstimatedRecipients] = useState(0);
  const { toast } = useToast();

  const form = useForm<BroadcastForm>({
    resolver: zodResolver(broadcastSchema),
    defaultValues: {
      subject: "",
      content: "",
      recipientType: "all",
      includeUnsubscribed: false,
      sendTestFirst: true,
    },
  });

  // Fetch user statistics for recipient estimation
  const { data: userStats } = useQuery<UserStats>({
    queryKey: ["/api/admin/user-stats"],
  });

  // Fetch email configuration status
  const { data: emailConfig, refetch: refetchEmailConfig } = useQuery<EmailConfig>({
    queryKey: ["/api/admin/email-config-status"],
  });

  const broadcastMutation = useMutation({
    mutationFn: async (data: BroadcastForm) => {
      const response = await fetch("/api/admin/email-broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to send broadcast");
      return response.json();
    },
    onSuccess: (result: any) => {
      toast({
        title: "Broadcast Sent Successfully",
        description: `Email sent to ${result.recipientCount} users`,
      });
      form.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Broadcast Failed",
        description: error.message || "Failed to send broadcast email",
        variant: "destructive",
      });
    },
  });

  const testEmailMutation = useMutation({
    mutationFn: async (data: BroadcastForm) => {
      const response = await fetch("/api/admin/email-broadcast/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to send test email");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Test Email Sent Successfully",
        description: "Check your inbox for the test email",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Test Email Failed",
        description: error.message || "Gmail authentication failed. Please verify your Gmail App Password is correctly configured.",
        variant: "destructive",
      });
    },
  });

  // Calculate estimated recipients based on selection
  const calculateRecipients = (recipientType: string, tierFilter?: string) => {
    if (!userStats) return 0;

    switch (recipientType) {
      case "all":
        return userStats.totalUsers;
      case "tier":
        return tierFilter ? (userStats.byTier[tierFilter] || 0) : 0;
      case "founding_members":
        return userStats.foundingMembers;
      case "platform_owners":
        return userStats.platformOwners;
      case "custom":
        return 0; // Will be calculated from custom emails
      default:
        return 0;
    }
  };

  const watchedRecipientType = form.watch("recipientType");
  const watchedTierFilter = form.watch("tierFilter");

  // Update estimated recipients when selection changes
  useEffect(() => {
    const count = calculateRecipients(watchedRecipientType, watchedTierFilter);
    setEstimatedRecipients(count);
  }, [watchedRecipientType, watchedTierFilter]);

  const onSubmit = (data: BroadcastForm) => {
    if (data.sendTestFirst) {
      testEmailMutation.mutate(data);
    } else {
      broadcastMutation.mutate(data);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 sm:pt-16">
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <Mail className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Email Broadcast</h1>
              <p className="text-gray-600 dark:text-gray-400">Send platform updates to users</p>
            </div>
          </div>

          {/* Email Configuration Status */}
          {emailConfig && emailConfig.provider && (
            <Card className="mb-6 border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-blue-600" />
                  <CardTitle className="text-lg">Email Configuration Status</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Provider:</span>
                      <span className={`px-2 py-1 rounded text-sm ${
                        emailConfig.provider === 'Gmail' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                      }`}>
                        {emailConfig.provider || 'Not configured'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Status:</span>
                      {emailConfig.configured ? (
                        <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                          <CheckCircle className="h-4 w-4" />
                          <span>Configured</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                          <AlertTriangle className="h-4 w-4" />
                          <span>Not configured</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <span className="font-medium">Environment Variables:</span>
                      <div className="mt-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span>GMAIL_USER:</span>
                          {emailConfig.environment?.GMAIL_USER ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <AlertTriangle className="h-3 w-3 text-red-500" />
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span>GMAIL_APP_PASSWORD:</span>
                          {emailConfig.environment?.GMAIL_APP_PASSWORD ? (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          ) : (
                            <AlertTriangle className="h-3 w-3 text-red-500" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {emailConfig.provider === 'Gmail' && emailConfig.environment?.GMAIL_USER && emailConfig.environment?.GMAIL_APP_PASSWORD && (
                  <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-amber-800 dark:text-amber-200 mb-2">
                          Gmail Authentication Issue Detected
                        </p>
                        <p className="text-amber-700 dark:text-amber-300 mb-3">
                          Your Gmail credentials are configured but authentication is failing. This typically means the App Password needs to be regenerated.
                        </p>
                        <div className="space-y-2 text-amber-700 dark:text-amber-300">
                          <p className="font-medium">To fix this:</p>
                          <ol className="list-decimal list-inside space-y-1 ml-2">
                            <li>Go to your Google Account settings</li>
                            <li>Enable 2-factor authentication if not already enabled</li>
                            <li>Go to "Security" → "App passwords"</li>
                            <li>Generate a new 16-character App Password for "Mail"</li>
                            <li>Update your GMAIL_APP_PASSWORD environment variable</li>
                            <li>Restart the application</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Gmail Configuration Status */}
        <Card className="mb-6 border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800">
          <CardHeader>
            <CardTitle className="text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Gmail Configuration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-amber-700 dark:text-amber-300 text-sm mb-3">
              Email broadcasting requires proper Gmail App Password configuration. If test emails fail, please verify:
            </p>
            <ul className="text-sm text-amber-700 dark:text-amber-300 space-y-1 ml-4">
              <li>• Gmail account has 2-factor authentication enabled</li>
              <li>• App Password is generated from Google Account Security settings</li>
              <li>• GMAIL_USER environment variable contains your Gmail address</li>
              <li>• GMAIL_APP_PASSWORD contains the 16-character app password (not your regular password)</li>
            </ul>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  Compose Broadcast
                </CardTitle>
                <CardDescription>
                  Send updates and announcements to your user base
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject Line</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Platform Update: New Features Available" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Content</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Dear BookBridge Community,&#10;&#10;We're excited to announce..."
                              rows={10}
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="recipientType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Recipient Group</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select recipient group" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all">All Users</SelectItem>
                              <SelectItem value="tier">Specific Subscription Tier</SelectItem>
                              <SelectItem value="founding_members">Founding Members Only</SelectItem>
                              <SelectItem value="platform_owners">Platform Owners Only</SelectItem>
                              <SelectItem value="custom">Custom Email List</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {watchedRecipientType === "tier" && (
                      <FormField
                        control={form.control}
                        name="tierFilter"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Subscription Tier</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select tier" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="free">Free Users</SelectItem>
                                <SelectItem value="reader">Reader ($4.99)</SelectItem>
                                <SelectItem value="author">Author ($12.99)</SelectItem>
                                <SelectItem value="self_publisher">Self-Publisher ($24.99)</SelectItem>
                                <SelectItem value="publisher">Publisher ($49.99)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {watchedRecipientType === "custom" && (
                      <FormField
                        control={form.control}
                        name="customEmails"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Custom Email Addresses</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="user1@example.com&#10;user2@example.com&#10;user3@example.com"
                                rows={5}
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <div className="flex items-center space-x-4">
                      <FormField
                        control={form.control}
                        name="sendTestFirst"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Send test email first</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="includeUnsubscribed"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>Include unsubscribed users</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button 
                        type="submit" 
                        disabled={broadcastMutation.isPending || testEmailMutation.isPending}
                        className="flex-1"
                      >
                        {form.watch("sendTestFirst") ? "Send Test Email" : "Send Broadcast"}
                      </Button>
                      
                      {!form.watch("sendTestFirst") && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => form.setValue("sendTestFirst", true)}
                        >
                          Test First
                        </Button>
                      )}
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Stats */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Estimated Recipients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                  {estimatedRecipients.toLocaleString()}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  users will receive this email
                </p>
              </CardContent>
            </Card>

            {userStats && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    User Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Users</span>
                    <span className="font-medium">{userStats.totalUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Founding Members</span>
                    <span className="font-medium">{userStats.foundingMembers}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="text-sm font-medium mb-2">By Subscription Tier:</div>
                    {Object.entries(userStats.byTier).map(([tier, count]) => (
                      <div key={tier} className="flex justify-between text-sm">
                        <span className="capitalize">{tier.replace('_', ' ')}</span>
                        <span>{count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Best Practices
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm space-y-1">
                  <p>• Keep subject lines under 50 characters</p>
                  <p>• Personalize content for your audience</p>
                  <p>• Always send a test email first</p>
                  <p>• Include clear call-to-action</p>
                  <p>• Respect unsubscribe preferences</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}