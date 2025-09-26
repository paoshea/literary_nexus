import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useParams, Link, useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Users, 
  Plus, 
  Settings, 
  Mail, 
  Clock, 
  DollarSign, 
  UserPlus, 
  BookOpen, 
  Edit3, 
  Calendar,
  Palette,
  Eye,
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertCircle,
  Crown,
  ChevronRight,
  Home,
  ArrowLeft,
  TrendingUp,
  BarChart3,
  ExternalLink,
  FileText,
  Star,
  Activity,
  Target
} from "lucide-react";

// ---------- Types ----------
type DeadlinePolicy = "strict" | "flexible" | "none";
type RevenueShareModel = "equal" | "word_count_based" | "custom";
type AuthorCrediting = "chapter_based" | "co_author" | "contributor";
type EditingRights = "own_chapter_only" | "all_chapters" | "with_approval";
type InvitationStatus = "pending" | "accepted" | "declined" | "completed";
type ContributorRole = "chapter_author" | "co_author" | "editor";
type CompensationType = "none" | "fixed_amount" | "revenue_share";

interface CollaborationSettings {
  isCollaborationEnabled: boolean;
  allowChapterInvitations: boolean;
  requireApprovalForEdits: boolean;
  maxCollaborators: number;
  invitationMessage?: string;
  collaborationGuidelines?: string;
  deadlinePolicy: DeadlinePolicy;
  qualityStandards?: string;
  revenueShareModel: RevenueShareModel;
  authorCrediting: AuthorCrediting;
  editingRights: EditingRights;
}

interface ChapterInvitation {
  id: number | string;
  invitedEmail: string;
  chapterTitle: string;
  chapterNumber: number;
  chapterDescription?: string;
  chapterColor: string;
  wordCountTarget?: number;
  deadline?: string;
  contributorRole: ContributorRole;
  compensationType: CompensationType;
  compensationAmount?: number;
  revenueSharePercentage?: number;
  status: InvitationStatus;
  createdAt?: string;
  updatedAt?: string;
}

interface BookChapter {
  id: number | string;
  title: string;
  number: number;
  status?: string;
}

// ---------- Form schemas ----------
const collaborationSettingsSchema = z.object({
  isCollaborationEnabled: z.boolean(),
  allowChapterInvitations: z.boolean(),
  requireApprovalForEdits: z.boolean(),
  maxCollaborators: z.number().min(1).max(50),
  invitationMessage: z.string().optional(),
  collaborationGuidelines: z.string().optional(),
  deadlinePolicy: z.enum(["strict", "flexible", "none"]),
  qualityStandards: z.string().optional(),
  revenueShareModel: z.enum(["equal", "word_count_based", "custom"]),
  authorCrediting: z.enum(["chapter_based", "co_author", "contributor"]),
  editingRights: z.enum(["own_chapter_only", "all_chapters", "with_approval"]),
});

const chapterInvitationSchema = z.object({
  invitedEmail: z.string().email("Please enter a valid email address"),
  chapterTitle: z.string().min(1, "Chapter title is required"),
  chapterNumber: z.number().min(1, "Chapter number must be at least 1"),
  chapterDescription: z.string().optional(),
  chapterColor: z.string().default("#6366f1"),
  wordCountTarget: z.number().optional(),
  deadline: z.string().optional(),
  contributorRole: z.enum(["chapter_author", "co_author", "editor"]),
  compensationType: z.enum(["none", "fixed_amount", "revenue_share"]),
  compensationAmount: z.number().optional(),
  revenueSharePercentage: z.number().min(0).max(100).optional(),
});

const PREDEFINED_COLORS = [
  { name: 'Indigo', value: '#6366f1', bg: 'bg-indigo-500' },
  { name: 'Blue', value: '#3b82f6', bg: 'bg-blue-500' },
  { name: 'Emerald', value: '#10b981', bg: 'bg-emerald-500' },
  { name: 'Amber', value: '#f59e0b', bg: 'bg-amber-500' },
  { name: 'Rose', value: '#f43f5e', bg: 'bg-rose-500' },
  { name: 'Purple', value: '#8b5cf6', bg: 'bg-purple-500' },
  { name: 'Orange', value: '#f97316', bg: 'bg-orange-500' },
  { name: 'Teal', value: '#14b8a6', bg: 'bg-teal-500' },
];

export default function BookCollaboration() {
  const params = useParams();
  const bookId = parseInt(params.bookId || "1");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);

  // Fetch book collaboration settings
  const { data: collaborationSettings, isLoading: settingsLoading } = useQuery<CollaborationSettings>({
    queryKey: ['/api/books', bookId, 'collaboration-settings'],
  });

  // Fetch chapter invitations
  const { data: invitations, isLoading: invitationsLoading } = useQuery<ChapterInvitation[]>({
    queryKey: ['/api/books', bookId, 'chapter-invitations'],
  });

  // Fetch book chapters
  const { data: chapters } = useQuery<BookChapter[]>({
    queryKey: ['/api/books', bookId, 'chapters'],
  });

  // Fetch book details
  const { data: bookDetails } = useQuery({
    queryKey: ['/api/books', bookId],
  });

  // Fetch collaboration analytics
  const { data: collaborationStats } = useQuery({
    queryKey: ['/api/books', bookId, 'collaboration-analytics'],
  });

  // Fetch related books by same author
  const { data: relatedBooks } = useQuery({
    queryKey: ['/api/books', 'related', bookId],
  });

  // Fetch recent activity
  const { data: recentActivity } = useQuery({
    queryKey: ['/api/books', bookId, 'recent-activity'],
  });

  // Settings form
  const settingsForm = useForm<z.infer<typeof collaborationSettingsSchema>>({
    resolver: zodResolver(collaborationSettingsSchema),
    defaultValues: {
      isCollaborationEnabled: collaborationSettings?.isCollaborationEnabled ?? false,
      allowChapterInvitations: collaborationSettings?.allowChapterInvitations ?? true,
      requireApprovalForEdits: collaborationSettings?.requireApprovalForEdits ?? false,
      maxCollaborators: collaborationSettings?.maxCollaborators ?? 10,
      deadlinePolicy: (collaborationSettings?.deadlinePolicy ?? "flexible") as DeadlinePolicy,
      revenueShareModel: (collaborationSettings?.revenueShareModel ?? "equal") as RevenueShareModel,
      authorCrediting: (collaborationSettings?.authorCrediting ?? "chapter_based") as AuthorCrediting,
      editingRights: (collaborationSettings?.editingRights ?? "own_chapter_only") as EditingRights,
      invitationMessage: collaborationSettings?.invitationMessage ?? "",
      collaborationGuidelines: collaborationSettings?.collaborationGuidelines ?? "",
      qualityStandards: collaborationSettings?.qualityStandards ?? "",
    },
  });

  // Keep form in sync when settings load/change
  useEffect(() => {
    if (collaborationSettings) {
      settingsForm.reset({
        isCollaborationEnabled: collaborationSettings.isCollaborationEnabled,
        allowChapterInvitations: collaborationSettings.allowChapterInvitations,
        requireApprovalForEdits: collaborationSettings.requireApprovalForEdits,
        maxCollaborators: collaborationSettings.maxCollaborators,
        deadlinePolicy: collaborationSettings.deadlinePolicy,
        revenueShareModel: collaborationSettings.revenueShareModel,
        authorCrediting: collaborationSettings.authorCrediting,
        editingRights: collaborationSettings.editingRights,
        invitationMessage: collaborationSettings.invitationMessage ?? "",
        collaborationGuidelines: collaborationSettings.collaborationGuidelines ?? "",
        qualityStandards: collaborationSettings.qualityStandards ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collaborationSettings]);

  // Invitation form
  const invitationForm = useForm<z.infer<typeof chapterInvitationSchema>>({
    resolver: zodResolver(chapterInvitationSchema),
    defaultValues: {
      chapterColor: "#6366f1",
      contributorRole: "chapter_author",
      compensationType: "none",
    },
  });

  // Update collaboration settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: z.infer<typeof collaborationSettingsSchema>) => {
      return apiRequest("PUT", `/api/books/${bookId}/collaboration-settings`, data);
    },
    onSuccess: () => {
      toast({
        title: "Settings Updated",
        description: "Collaboration settings have been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/books', bookId, 'collaboration-settings'] });
      setSettingsDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Send chapter invitation mutation
  const inviteAuthorMutation = useMutation({
    mutationFn: async (data: z.infer<typeof chapterInvitationSchema>) => {
      return apiRequest("POST", `/api/books/${bookId}/chapter-invitations`, data);
    },
    onSuccess: () => {
      toast({
        title: "Invitation Sent",
        description: "Chapter invitation has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/books', bookId, 'chapter-invitations'] });
      setInviteDialogOpen(false);
      invitationForm.reset();
    },
    onError: (error: Error) => {
      toast({
        title: "Invitation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSettingsSubmit = (data: z.infer<typeof collaborationSettingsSchema>) => {
    updateSettingsMutation.mutate(data);
  };

  const handleInvitationSubmit = (data: z.infer<typeof chapterInvitationSchema>) => {
    inviteAuthorMutation.mutate(data);
  };

  const getStatusBadge = (status: InvitationStatus) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'accepted':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'declined':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: InvitationStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'accepted':
        return <CheckCircle className="h-4 w-4" />;
      case 'declined':
        return <XCircle className="h-4 w-4" />;
      case 'completed':
        return <Crown className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (settingsLoading || invitationsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Navigation Breadcrumbs */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-1 h-8 px-2">
            <Home className="h-4 w-4" />
            Dashboard
          </Button>
        </Link>
        <ChevronRight className="h-4 w-4" />
        <Link href="/books">
          <Button variant="ghost" size="sm" className="gap-1 h-8 px-2">
            <BookOpen className="h-4 w-4" />
            Books
          </Button>
        </Link>
        <ChevronRight className="h-4 w-4" />
        {bookDetails && (bookDetails as any)?.title && (
          <>
            <Link href={`/books/${bookId}`}>
              <Button variant="ghost" size="sm" className="gap-1 h-8 px-2">
                {(bookDetails as any).title}
              </Button>
            </Link>
            <ChevronRight className="h-4 w-4" />
          </>
        )}
        <span className="font-medium text-foreground">Collaboration</span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {(bookDetails as any)?.title ? `${(bookDetails as any).title} - Collaboration` : 'Book Collaboration'}
          </h1>
          <p className="text-muted-foreground">
            Manage multi-author collaboration and chapter assignments
          </p>
        </div>
        <div className="flex gap-3">
          <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Collaboration Settings</DialogTitle>
                <DialogDescription>
                  Configure how authors can collaborate on your book
                </DialogDescription>
              </DialogHeader>
              <Form {...settingsForm}>
                <form onSubmit={settingsForm.handleSubmit(handleSettingsSubmit)} className="space-y-6">
                  <Tabs defaultValue="general" className="w-full">
                    <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1">
                      <TabsTrigger value="general" className="text-sm sm:text-base px-3 py-2">
                        General
                      </TabsTrigger>
                      <TabsTrigger value="permissions" className="text-sm sm:text-base px-3 py-2">
                        <span className="hidden sm:inline">Permissions</span>
                        <span className="sm:hidden">Perms</span>
                      </TabsTrigger>
                      <TabsTrigger value="compensation" className="text-sm sm:text-base px-3 py-2">
                        <span className="hidden sm:inline">Compensation</span>
                        <span className="sm:hidden">Pay</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="general" className="space-y-4">
                      <FormField
                        control={settingsForm.control}
                        name="isCollaborationEnabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Enable Collaboration</FormLabel>
                              <FormDescription>
                                Allow other authors to contribute to your book
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="allowChapterInvitations"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Chapter Invitations</FormLabel>
                              <FormDescription>
                                Allow inviting authors to write specific chapters
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="maxCollaborators"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Maximum Collaborators</FormLabel>
                            <FormControl>
                              <Input type="number" min={1} max={50} {...field} onChange={e => field.onChange(parseInt(e.target.value))} />
                            </FormControl>
                            <FormDescription>
                              Maximum number of authors who can collaborate
                            </FormDescription>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="deadlinePolicy"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Deadline Policy</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select deadline policy" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="strict">Strict - Deadlines must be met</SelectItem>
                                <SelectItem value="flexible">Flexible - Deadlines are guidelines</SelectItem>
                                <SelectItem value="none">None - No deadlines</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </TabsContent>

                    <TabsContent value="permissions" className="space-y-4">
                      <FormField
                        control={settingsForm.control}
                        name="requireApprovalForEdits"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Require Edit Approval</FormLabel>
                              <FormDescription>
                                All edits must be approved before publishing
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="editingRights"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Editing Rights</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select editing rights" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="own_chapter_only">Own Chapter Only</SelectItem>
                                <SelectItem value="all_chapters">All Chapters</SelectItem>
                                <SelectItem value="with_approval">With Approval</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="authorCrediting"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Author Crediting</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select crediting method" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="chapter_based">Chapter-Based Credits</SelectItem>
                                <SelectItem value="co_author">Co-Author Status</SelectItem>
                                <SelectItem value="contributor">Contributor Status</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />
                    </TabsContent>

                    <TabsContent value="compensation" className="space-y-4">
                      <FormField
                        control={settingsForm.control}
                        name="revenueShareModel"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Revenue Share Model</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select revenue model" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="equal">Equal Share</SelectItem>
                                <SelectItem value="word_count_based">Word Count Based</SelectItem>
                                <SelectItem value="custom">Custom Percentages</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="invitationMessage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Default Invitation Message</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Customize the message sent to invited authors..." 
                                {...field} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={settingsForm.control}
                        name="collaborationGuidelines"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Collaboration Guidelines</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Share guidelines for collaborators..." 
                                {...field} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setSettingsDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={updateSettingsMutation.isPending}>
                      {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!collaborationSettings?.isCollaborationEnabled}>
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Author
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Invite Author to Chapter</DialogTitle>
                <DialogDescription>
                  Send an invitation for an author to contribute a specific chapter
                </DialogDescription>
              </DialogHeader>
              <Form {...invitationForm}>
                <form onSubmit={invitationForm.handleSubmit(handleInvitationSubmit)} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={invitationForm.control}
                      name="invitedEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Author Email</FormLabel>
                          <FormControl>
                            <Input placeholder="author@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={invitationForm.control}
                      name="contributorRole"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="chapter_author">Chapter Author</SelectItem>
                              <SelectItem value="co_author">Co-Author</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={invitationForm.control}
                      name="chapterNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chapter Number</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min={1} 
                              {...field} 
                              onChange={e => field.onChange(parseInt(e.target.value))} 
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={invitationForm.control}
                      name="chapterTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Chapter Title</FormLabel>
                          <FormControl>
                            <Input placeholder="Chapter title..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={invitationForm.control}
                    name="chapterDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapter Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what this chapter should cover..." 
                            {...field} 
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={invitationForm.control}
                      name="wordCountTarget"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Word Count (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min={0} 
                              {...field} 
                              onChange={e => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)} 
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={invitationForm.control}
                      name="deadline"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Deadline (Optional)</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={invitationForm.control}
                    name="chapterColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapter Color</FormLabel>
                        <div className="flex flex-wrap gap-2">
                          {PREDEFINED_COLORS.map((color) => (
                            <button
                              key={color.value}
                              type="button"
                              className={`w-8 h-8 rounded-full border-2 transition-all ${
                                field.value === color.value ? 'border-gray-900 scale-110' : 'border-gray-300'
                              } ${color.bg}`}
                              onClick={() => field.onChange(color.value)}
                            />
                          ))}
                        </div>
                      </FormItem>
                    )}
                  />

                  <div className="border rounded-lg p-4 space-y-4">
                    <h4 className="font-medium">Compensation (Optional)</h4>
                    <FormField
                      control={invitationForm.control}
                      name="compensationType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Compensation</SelectItem>
                              <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                              <SelectItem value="revenue_share">Revenue Share</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    {invitationForm.watch("compensationType") === "fixed_amount" && (
                      <FormField
                        control={invitationForm.control}
                        name="compensationAmount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount ($)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={0} 
                                step="0.01" 
                                {...field} 
                                onChange={e => field.onChange(parseFloat(e.target.value))} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}

                    {invitationForm.watch("compensationType") === "revenue_share" && (
                      <FormField
                        control={invitationForm.control}
                        name="revenueSharePercentage"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Revenue Share (%)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={0} 
                                max={100} 
                                {...field} 
                                onChange={e => field.onChange(parseFloat(e.target.value))} 
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setInviteDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={inviteAuthorMutation.isPending}>
                      {inviteAuthorMutation.isPending ? "Sending..." : "Send Invitation"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Enhanced Collaboration Analytics with Drill-down */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Collaboration Status */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Collaboration Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors cursor-pointer" onClick={() => setSettingsDialogOpen(true)}>
                <div>
                  <div className="text-lg font-bold text-primary">
                    {collaborationSettings?.isCollaborationEnabled ? 'Enabled' : 'Disabled'}
                  </div>
                  <div className="text-sm text-muted-foreground">Status</div>
                </div>
                <Settings className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-950/50 transition-colors cursor-pointer" onClick={() => window.scrollTo({ top: 900, behavior: 'smooth' })}>
                  <div className="text-xl font-bold text-blue-600">{invitations?.length || 0}</div>
                  <div className="text-xs text-muted-foreground">Invitations</div>
                </div>
                <div className="text-center p-3 bg-green-50 dark:bg-green-950/30 rounded-lg hover:bg-green-100 dark:hover:bg-green-950/50 transition-colors cursor-pointer" onClick={() => window.scrollTo({ top: 900, behavior: 'smooth' })}>
                  <div className="text-xl font-bold text-green-600">
                    {invitations?.filter((inv: ChapterInvitation) => inv.status === 'accepted').length || 0}
                  </div>
                  <div className="text-xs text-muted-foreground">Active</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Book Progress Analytics */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Progress Analytics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors cursor-pointer" onClick={() => setLocation(`/books/${bookId}/chapters`)}>
                <div>
                  <div className="text-lg font-bold">{chapters?.length || 0}</div>
                  <div className="text-sm text-muted-foreground">Total Chapters</div>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completion Rate</span>
                  <span className="font-medium">{(collaborationStats as any)?.completionRate || 0}%</span>
                </div>
                <Progress value={(collaborationStats as any)?.completionRate || 0} className="h-2" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-2 bg-amber-50 dark:bg-amber-950/30 rounded hover:bg-amber-100 dark:hover:bg-amber-950/50 transition-colors cursor-pointer">
                  <div className="text-lg font-bold text-amber-600">{(collaborationStats as any)?.pendingChapters || 0}</div>
                  <div className="text-xs text-muted-foreground">Pending</div>
                </div>
                <div className="text-center p-2 bg-purple-50 dark:bg-purple-950/30 rounded hover:bg-purple-100 dark:hover:bg-purple-950/50 transition-colors cursor-pointer">
                  <div className="text-lg font-bold text-purple-600">{(collaborationStats as any)?.avgWordsPerChapter || 0}</div>
                  <div className="text-xs text-muted-foreground">Avg Words</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Related Books Navigation */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Related Books
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {relatedBooks && Array.isArray(relatedBooks) && relatedBooks.length > 0 ? (
                relatedBooks.slice(0, 3).map((book: any) => (
                  <div key={book.id} className="p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/book-collaboration/${book.id}`)}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-sm truncate">{book.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {book.collaboratorCount || 0} collaborators
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-4">
                  <FileText className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <div className="text-sm text-muted-foreground">No related books</div>
                </div>
              )}
              <Button variant="outline" size="sm" className="w-full" onClick={() => setLocation('/books')}>
                <BookOpen className="h-4 w-4 mr-2" />
                View All Books
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics with Drill-down */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Collaboration Performance
          </CardTitle>
          <CardDescription>
            Click on metrics to drill down into detailed analytics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/analytics/collaboration/${bookId}`)}>
              <div className="flex items-center gap-2 mb-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">Quality Score</span>
              </div>
              <div className="text-2xl font-bold">{(collaborationStats as any)?.qualityScore || 0}/100</div>
              <div className="text-xs text-muted-foreground">Based on reviews & feedback</div>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/analytics/timeline/${bookId}`)}>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">Avg Response Time</span>
              </div>
              <div className="text-2xl font-bold">{(collaborationStats as any)?.avgResponseTime || 0}h</div>
              <div className="text-xs text-muted-foreground">For invitations & feedback</div>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/analytics/revenue/${bookId}`)}>
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Revenue Split</span>
              </div>
              <div className="text-2xl font-bold">${(collaborationStats as any)?.totalRevenue || 0}</div>
              <div className="text-xs text-muted-foreground">Total collaborative earnings</div>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/analytics/engagement/${bookId}`)}>
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium">Engagement Rate</span>
              </div>
              <div className="text-2xl font-bold">{(collaborationStats as any)?.engagementRate || 0}%</div>
              <div className="text-xs text-muted-foreground">Active participation level</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>
            Live collaboration updates and milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity && Array.isArray(recentActivity) && recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.slice(0, 5).map((activity: any, index: number) => (
                <div key={index} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => activity.link && setLocation(activity.link)}>
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm font-medium">{activity.title}</div>
                    <div className="text-xs text-muted-foreground">{activity.description}</div>
                    <div className="text-xs text-muted-foreground mt-1">{activity.timestamp}</div>
                  </div>
                  {activity.link && <ExternalLink className="h-3 w-3 text-muted-foreground" />}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <div className="text-sm text-muted-foreground">No recent activity</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chapter Invitations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Chapter Invitations
          </CardTitle>
          <CardDescription>
            Manage invitations sent to contributors • Click invitations for details
          </CardDescription>
        </CardHeader>
        <CardContent>
          {invitations && invitations.length > 0 ? (
            <div className="space-y-4">
              {invitations.map((invitation: ChapterInvitation) => (
                <div 
                  key={invitation.id} 
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: invitation.chapterColor }}
                    />
                    <div>
                      <div className="font-medium">
                        Chapter {invitation.chapterNumber}: {invitation.chapterTitle}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Invited: {invitation.invitedEmail}
                      </div>
                      {invitation.deadline && (
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Due: {new Date(invitation.deadline).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusBadge(invitation.status)}>
                      {getStatusIcon(invitation.status)}
                      <span className="ml-1">{invitation.status}</span>
                    </Badge>
                    {invitation.status === 'accepted' && (
                      <Button variant="outline" size="sm">
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Chat
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Mail className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Invitations Yet</h3>
              <p className="text-muted-foreground mb-4">
                Start inviting authors to contribute to your book chapters
              </p>
              {collaborationSettings?.isCollaborationEnabled ? (
                <Button onClick={() => setInviteDialogOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Send First Invitation
                </Button>
              ) : (
                <Button onClick={() => setSettingsDialogOpen(true)}>
                  <Settings className="h-4 w-4 mr-2" />
                  Enable Collaboration
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
