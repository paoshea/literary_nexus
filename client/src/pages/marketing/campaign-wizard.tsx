import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  ArrowRight, 
  Send, 
  Calendar,
  Book,
  Mail,
  Megaphone,
  PartyPopper,
  Bell,
  Star,
  FileText,
  Users,
  Check,
  FlaskConical,
  Plus,
  Trash2,
  Lock
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription } from "@/components/ui/alert";

const campaignSchema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  campaignType: z.string().min(1, "Select a campaign type"),
  subject: z.string().min(1, "Subject line is required"),
  previewText: z.string().optional(),
  content: z.string().min(10, "Content must be at least 10 characters"),
  audienceType: z.enum(["all_followers", "tier", "custom"]),
  tierFilter: z.array(z.string()).optional(),
  customEmails: z.string().optional(),
  abTestEnabled: z.boolean().optional(),
});

type CampaignForm = z.infer<typeof campaignSchema>;

interface AbTestVariant {
  id: string;
  name: string;
  subject: string;
  content: string;
  percentage: number;
}

const TIER_AB_TEST_VARIANTS: Record<string, number> = {
  free: 0,
  reader: 0,
  author: 0,
  self_publisher: 2,
  publisher: 5,
  enterprise: 5,
  founders: 5,
  platform_owner: 10, // Unrestricted - highest tier
  admin: 10,
};

const campaignTypes = [
  { value: "book_launch", label: "Book Launch", icon: Book, description: "Announce your new book to readers" },
  { value: "newsletter", label: "Newsletter", icon: Mail, description: "Regular updates for your audience" },
  { value: "promotion", label: "Promotion", icon: Megaphone, description: "Sales, discounts, and special offers" },
  { value: "event", label: "Event", icon: PartyPopper, description: "Virtual events, readings, signings" },
  { value: "chapter_alert", label: "Chapter Alert", icon: Bell, description: "New chapter notifications" },
  { value: "review_request", label: "Review Request", icon: Star, description: "Ask readers for reviews" },
  { value: "custom", label: "Custom", icon: FileText, description: "Custom email campaign" },
];

const steps = [
  { id: 1, title: "Campaign Setup", description: "Name and type" },
  { id: 2, title: "Audience", description: "Select recipients" },
  { id: 3, title: "Content", description: "Write your email" },
  { id: 4, title: "Review", description: "Preview and send" },
];

export default function CampaignWizard() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [abTestEnabled, setAbTestEnabled] = useState(false);
  const [variants, setVariants] = useState<AbTestVariant[]>([]);
  const { toast } = useToast();

  const { data: user } = useQuery<{ subscriptionTier: string }>({
    queryKey: ["/api/auth/user"],
  });

  const userTier = user?.subscriptionTier || "free";
  const maxVariants = TIER_AB_TEST_VARIANTS[userTier] || 0;
  const canUseAbTesting = maxVariants > 0;

  const form = useForm<CampaignForm>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      campaignType: "",
      subject: "",
      previewText: "",
      content: "",
      audienceType: "all_followers",
      tierFilter: [],
      customEmails: "",
      abTestEnabled: false,
    },
  });

  const addVariant = () => {
    if (variants.length >= maxVariants) {
      toast({ 
        title: "Variant limit reached", 
        description: `Your tier allows up to ${maxVariants} variants`, 
        variant: "destructive" 
      });
      return;
    }
    const letter = String.fromCharCode(66 + variants.length);
    const remainingPercentage = 100 - variants.reduce((sum, v) => sum + v.percentage, 50);
    setVariants([...variants, { 
      id: crypto.randomUUID(), 
      name: `Variant ${letter}`, 
      subject: "", 
      content: "",
      percentage: Math.min(50, Math.max(10, remainingPercentage))
    }]);
  };

  const removeVariant = (id: string) => {
    setVariants(variants.filter(v => v.id !== id));
  };

  const updateVariant = (id: string, field: keyof AbTestVariant, value: string | number) => {
    setVariants(variants.map(v => v.id === id ? { ...v, [field]: value } : v));
  };

  const createMutation = useMutation({
    mutationFn: async (data: CampaignForm) => {
      const payload = {
        name: data.name,
        campaignType: data.campaignType,
        subject: data.subject,
        previewText: data.previewText,
        content: data.content,
        htmlContent: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1>${data.subject}</h1>
          ${data.content.split('\n').map(p => `<p>${p}</p>`).join('')}
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;" />
          <p style="font-size: 12px; color: #666;">Sent from BookBridge</p>
        </div>`,
        targetAudience: {
          type: data.audienceType,
          tierFilter: data.tierFilter,
          customEmails: data.customEmails?.split('\n').filter(e => e.trim()),
        },
        settings: {
          trackOpens: true,
          trackClicks: true,
          abTestEnabled: abTestEnabled && variants.length > 0,
        },
      };
      const response = await apiRequest("POST", "/api/marketing/campaigns", payload);
      const campaign = await response.json();
      
      if (abTestEnabled && variants.length > 0 && campaign?.id) {
        for (const variant of variants) {
          await apiRequest("POST", `/api/marketing/campaigns/${campaign.id}/ab-variants`, {
            variantName: variant.name,
            subject: variant.subject || data.subject,
            content: variant.content || data.content,
            recipientPercentage: variant.percentage,
          });
        }
      }
      
      return campaign;
    },
    onSuccess: (campaign: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/campaigns"] });
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/dashboard"] });
      toast({ title: "Campaign created!", description: "Your campaign is ready as a draft." });
      setLocation(`/marketing/campaigns/${campaign.id}`);
    },
    onError: (error: Error) => {
      toast({ title: "Failed to create campaign", description: error.message, variant: "destructive" });
    }
  });

  const sendMutation = useMutation({
    mutationFn: async (campaignId: number) => {
      return apiRequest("POST", `/api/marketing/campaigns/${campaignId}/send`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/marketing/campaigns"] });
      toast({ title: "Campaign sent!", description: `Email sent to ${data.sent} recipients` });
      setLocation("/marketing");
    },
    onError: (error: Error) => {
      toast({ title: "Failed to send campaign", description: error.message, variant: "destructive" });
    }
  });

  const nextStep = async () => {
    if (currentStep === 1) {
      const valid = await form.trigger(["name", "campaignType"]);
      if (!valid) return;
    } else if (currentStep === 2) {
      const valid = await form.trigger(["audienceType"]);
      if (!valid) return;
    } else if (currentStep === 3) {
      const valid = await form.trigger(["subject", "content"]);
      if (!valid) return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 4));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: CampaignForm) => {
    createMutation.mutate(data);
  };

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/marketing")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Campaign</h1>
          <p className="text-muted-foreground">Build an email campaign in 4 simple steps</p>
        </div>
      </div>

      <div className="flex justify-between mb-8">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= step.id 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted text-muted-foreground"
            }`}>
              {currentStep > step.id ? <Check className="h-4 w-4" /> : step.id}
            </div>
            <div className="hidden md:block">
              <p className="font-medium text-sm">{step.title}</p>
              <p className="text-xs text-muted-foreground">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Campaign Setup</CardTitle>
                <CardDescription>Give your campaign a name and select its type</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., December Newsletter" {...field} data-testid="input-campaign-name" />
                      </FormControl>
                      <FormDescription>Internal name to identify this campaign</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="campaignType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="grid grid-cols-1 md:grid-cols-2 gap-4"
                        >
                          {campaignTypes.map((type) => (
                            <div key={type.value}>
                              <RadioGroupItem
                                value={type.value}
                                id={type.value}
                                className="peer sr-only"
                              />
                              <label
                                htmlFor={type.value}
                                className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-muted peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                                data-testid={`radio-type-${type.value}`}
                              >
                                <type.icon className="h-5 w-5" />
                                <div>
                                  <p className="font-medium">{type.label}</p>
                                  <p className="text-sm text-muted-foreground">{type.description}</p>
                                </div>
                              </label>
                            </div>
                          ))}
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Audience</CardTitle>
                <CardDescription>Choose who will receive this campaign</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="audienceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="space-y-4"
                        >
                          <div className="flex items-center space-x-4">
                            <RadioGroupItem value="all_followers" id="all_followers" />
                            <label htmlFor="all_followers" className="flex-1 cursor-pointer" data-testid="radio-audience-all">
                              <div className="flex items-center gap-3">
                                <Users className="h-5 w-5" />
                                <div>
                                  <p className="font-medium">All Readers</p>
                                  <p className="text-sm text-muted-foreground">Send to everyone on the platform</p>
                                </div>
                              </div>
                            </label>
                          </div>

                          <div className="flex items-center space-x-4">
                            <RadioGroupItem value="tier" id="tier" />
                            <label htmlFor="tier" className="flex-1 cursor-pointer" data-testid="radio-audience-tier">
                              <div className="flex items-center gap-3">
                                <Star className="h-5 w-5" />
                                <div>
                                  <p className="font-medium">By Subscription Tier</p>
                                  <p className="text-sm text-muted-foreground">Target specific subscriber tiers</p>
                                </div>
                              </div>
                            </label>
                          </div>

                          <div className="flex items-center space-x-4">
                            <RadioGroupItem value="custom" id="custom" />
                            <label htmlFor="custom" className="flex-1 cursor-pointer" data-testid="radio-audience-custom">
                              <div className="flex items-center gap-3">
                                <Mail className="h-5 w-5" />
                                <div>
                                  <p className="font-medium">Custom List</p>
                                  <p className="text-sm text-muted-foreground">Enter email addresses manually</p>
                                </div>
                              </div>
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch("audienceType") === "tier" && (
                  <FormField
                    control={form.control}
                    name="tierFilter"
                    render={() => (
                      <FormItem>
                        <FormLabel>Select Tiers</FormLabel>
                        <div className="space-y-2">
                          {["free", "reader", "author", "self_publisher", "publisher"].map((tier) => (
                            <FormField
                              key={tier}
                              control={form.control}
                              name="tierFilter"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-3 space-y-0">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(tier)}
                                      onCheckedChange={(checked) => {
                                        const newValue = checked
                                          ? [...(field.value || []), tier]
                                          : (field.value || []).filter((v: string) => v !== tier);
                                        field.onChange(newValue);
                                      }}
                                      data-testid={`checkbox-tier-${tier}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal capitalize">{tier.replace("_", " ")}</FormLabel>
                                </FormItem>
                              )}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {form.watch("audienceType") === "custom" && (
                  <FormField
                    control={form.control}
                    name="customEmails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Addresses</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter one email per line&#10;user1@example.com&#10;user2@example.com" 
                            {...field} 
                            rows={6}
                            data-testid="textarea-custom-emails"
                          />
                        </FormControl>
                        <FormDescription>Enter one email address per line</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Write Your Email</CardTitle>
                <CardDescription>Craft a compelling message for your readers</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject Line</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Exciting News: My New Book is Here!" {...field} data-testid="input-subject" />
                      </FormControl>
                      <FormDescription>Keep it under 50 characters for best results</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="previewText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Preview Text (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Brief preview shown in inbox" {...field} data-testid="input-preview" />
                      </FormControl>
                      <FormDescription>Appears after the subject in email clients</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Content {abTestEnabled && "(Variant A - Control)"}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Write your email content here...

Use {{first_name}} to personalize with the reader's name."
                          {...field} 
                          rows={12}
                          data-testid="textarea-content"
                        />
                      </FormControl>
                      <FormDescription>Plain text. Use {"{{first_name}}"} to personalize.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator className="my-6" />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FlaskConical className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-medium">A/B Testing</p>
                        <p className="text-sm text-muted-foreground">
                          Test different subject lines or content to optimize performance
                        </p>
                      </div>
                    </div>
                    {canUseAbTesting ? (
                      <Switch
                        checked={abTestEnabled}
                        onCheckedChange={setAbTestEnabled}
                        data-testid="toggle-ab-testing"
                      />
                    ) : (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Lock className="h-4 w-4" />
                        <span className="text-sm">Self-Publisher+</span>
                      </div>
                    )}
                  </div>

                  {!canUseAbTesting && (
                    <Alert>
                      <Lock className="h-4 w-4" />
                      <AlertDescription>
                        A/B testing is available for Self-Publisher tier and above. 
                        Upgrade to test different email variations and improve your campaigns.
                      </AlertDescription>
                    </Alert>
                  )}

                  {abTestEnabled && canUseAbTesting && (
                    <div className="space-y-4 mt-4 p-4 border rounded-lg bg-muted/30">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">
                          Test Variants ({variants.length}/{maxVariants} available)
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={addVariant}
                          disabled={variants.length >= maxVariants}
                          data-testid="button-add-variant"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Variant
                        </Button>
                      </div>

                      <div className="p-3 border rounded bg-background">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="default">Variant A (Control)</Badge>
                          <span className="text-sm text-muted-foreground">
                            {100 - variants.reduce((sum, v) => sum + v.percentage, 0)}% of recipients
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Uses the main subject and content above
                        </p>
                      </div>

                      {variants.map((variant, index) => (
                        <div key={variant.id} className="p-4 border rounded bg-background space-y-3">
                          <div className="flex items-center justify-between">
                            <Badge variant="secondary">{variant.name}</Badge>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">
                                {variant.percentage}% of recipients
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeVariant(variant.id)}
                                data-testid={`button-remove-variant-${index}`}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">Variant Subject Line</label>
                            <Input
                              placeholder="Alternative subject line to test"
                              value={variant.subject}
                              onChange={(e) => updateVariant(variant.id, "subject", e.target.value)}
                              data-testid={`input-variant-subject-${index}`}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">Variant Content (optional)</label>
                            <Textarea
                              placeholder="Leave empty to use main content with different subject"
                              value={variant.content}
                              onChange={(e) => updateVariant(variant.id, "content", e.target.value)}
                              rows={4}
                              data-testid={`textarea-variant-content-${index}`}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-medium">
                              Recipient Percentage: {variant.percentage}%
                            </label>
                            <Slider
                              value={[variant.percentage]}
                              onValueChange={([val]) => updateVariant(variant.id, "percentage", val)}
                              min={10}
                              max={50}
                              step={5}
                              data-testid={`slider-variant-percentage-${index}`}
                            />
                          </div>
                        </div>
                      ))}

                      {variants.length > 0 && (
                        <Alert>
                          <FlaskConical className="h-4 w-4" />
                          <AlertDescription>
                            The winning variant will be determined by open rate after 24 hours. 
                            You can manually select a winner from the campaign analytics.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Review Campaign</CardTitle>
                <CardDescription>Review your campaign before sending</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="flex justify-between p-4 bg-muted rounded-lg">
                    <span className="text-muted-foreground">Campaign Name</span>
                    <span className="font-medium">{form.watch("name")}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-muted rounded-lg">
                    <span className="text-muted-foreground">Type</span>
                    <Badge variant="outline">{form.watch("campaignType")?.replace("_", " ")}</Badge>
                  </div>
                  <div className="flex justify-between p-4 bg-muted rounded-lg">
                    <span className="text-muted-foreground">Audience</span>
                    <span className="font-medium capitalize">{form.watch("audienceType")?.replace("_", " ")}</span>
                  </div>
                  <div className="flex justify-between p-4 bg-muted rounded-lg">
                    <span className="text-muted-foreground">A/B Testing</span>
                    <span className="font-medium">
                      {abTestEnabled && variants.length > 0 ? (
                        <Badge className="bg-primary">
                          <FlaskConical className="h-3 w-3 mr-1" />
                          {variants.length + 1} Variants
                        </Badge>
                      ) : (
                        "Disabled"
                      )}
                    </span>
                  </div>
                  <Separator />
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-sm text-muted-foreground">Subject</p>
                      {abTestEnabled && variants.length > 0 && (
                        <Badge variant="outline" className="text-xs">Variant A</Badge>
                      )}
                    </div>
                    <p className="font-medium">{form.watch("subject")}</p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-sm text-muted-foreground">Content Preview</p>
                      {abTestEnabled && variants.length > 0 && (
                        <Badge variant="outline" className="text-xs">Variant A</Badge>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{form.watch("content")}</p>
                  </div>

                  {abTestEnabled && variants.length > 0 && (
                    <>
                      <Separator />
                      <div className="flex items-center gap-2">
                        <FlaskConical className="h-4 w-4 text-primary" />
                        <p className="font-medium">A/B Test Variants</p>
                      </div>
                      {variants.map((variant, index) => (
                        <div key={variant.id} className="p-4 border rounded-lg bg-muted/30">
                          <div className="flex items-center justify-between mb-3">
                            <Badge variant="secondary">{variant.name}</Badge>
                            <span className="text-sm text-muted-foreground">{variant.percentage}% of recipients</span>
                          </div>
                          <div className="space-y-2">
                            <div>
                              <p className="text-xs text-muted-foreground">Subject</p>
                              <p className="font-medium">{variant.subject || form.watch("subject")}</p>
                            </div>
                            {variant.content && (
                              <div>
                                <p className="text-xs text-muted-foreground">Content</p>
                                <p className="text-sm whitespace-pre-wrap">{variant.content}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between mt-6">
            <Button 
              type="button" 
              variant="outline" 
              onClick={prevStep} 
              disabled={currentStep === 1}
              data-testid="button-prev-step"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < 4 ? (
              <Button type="button" onClick={nextStep} data-testid="button-next-step">
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  variant="outline"
                  disabled={createMutation.isPending}
                  data-testid="button-save-draft"
                >
                  Save as Draft
                </Button>
                <Button 
                  type="button"
                  onClick={async () => {
                    const valid = await form.trigger();
                    if (valid) {
                      const result = await createMutation.mutateAsync(form.getValues());
                      if (result?.id) {
                        sendMutation.mutate(result.id);
                      }
                    }
                  }}
                  disabled={createMutation.isPending || sendMutation.isPending}
                  data-testid="button-send-now"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send Now
                </Button>
              </div>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
