import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, Crown, Shield, BookOpen, Brain, CreditCard, 
  Settings, Mail, UserPlus, Clock, BarChart3, 
  GraduationCap, MessageSquare, Sparkles, AlertCircle,
  CheckCircle, XCircle, Eye, EyeOff, Send, Loader2
} from 'lucide-react';

interface FamilyMember {
  id: number;
  familyId: number;
  userId: string;
  role: 'owner' | 'parent' | 'teen' | 'child';
  ageGroup: string;
  displayName: string;
  isActive: boolean;
  joinedAt: string;
  user?: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface FamilyAccount {
  id: number;
  name: string;
  ownerId: string;
  billingEmail: string;
  subscriptionStatus: string;
  maxMembers: number;
  monthlyCredits: number;
  creditsUsed: number;
  creditsResetAt: string;
  isActive: boolean;
  createdAt: string;
}

interface ParentalControlsData {
  id: number;
  familyId: number;
  childUserId: string;
  parentUserId: string;
  maxReadingTimeMinutes: number;
  maxAiInteractionsPerDay: number;
  contentRestrictions: string[];
  allowedGenres: string[];
  blockedGenres: string[];
  socialFeaturesEnabled: boolean;
  aiTutorEnabled: boolean;
  activityReportFrequency: string;
  isActive: boolean;
}

function CreateFamilyCard({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [billingEmail, setBillingEmail] = useState('');
  const { toast } = useToast();

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; billingEmail?: string }) => {
      const res = await apiRequest('POST', '/api/family/create', data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'Family plan created successfully!' });
      queryClient.invalidateQueries({ queryKey: ['/api/family/my-family'] });
      onCreated();
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to create family', variant: 'destructive' });
    }
  });

  return (
    <Card className="max-w-lg mx-auto" data-testid="card-create-family">
      <CardHeader className="text-center">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
          <Users className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-2xl">Start Your Family Plan</CardTitle>
        <CardDescription>
          Unite your family with shared reading experiences and AI-powered learning tools. 
          $19.99/month for up to 6 members with 1,000 shared AI credits.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="familyName">Family Name</Label>
          <Input 
            id="familyName"
            placeholder="The Johnson Family"
            value={name}
            onChange={(e) => setName(e.target.value)}
            data-testid="input-family-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="billingEmail">Billing Email (optional)</Label>
          <Input 
            id="billingEmail"
            type="email"
            placeholder="family@example.com"
            value={billingEmail}
            onChange={(e) => setBillingEmail(e.target.value)}
            data-testid="input-billing-email"
          />
        </div>

        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 space-y-3">
          <h4 className="font-medium text-blue-900 dark:text-blue-100">Family Plan Benefits</h4>
          <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Up to 6 family members
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              1,000 shared AI credits monthly
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              AI Educational Tutor for children
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Parental controls & monitoring
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Shared reading progress tracking
            </li>
          </ul>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          size="lg"
          onClick={() => createMutation.mutate({ name, billingEmail: billingEmail || undefined })}
          disabled={!name || createMutation.isPending}
          data-testid="button-create-family"
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            <>
              <Crown className="w-4 h-4 mr-2" />
              Create Family Plan - $19.99/month
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

function InviteMemberDialog({ familyId, onInvited }: { familyId: number; onInvited: () => void }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('child');
  const [ageGroup, setAgeGroup] = useState<string>('child');
  const { toast } = useToast();

  const inviteMutation = useMutation({
    mutationFn: async (data: { email: string; role: string; ageGroup: string }) => {
      const res = await apiRequest('POST', `/api/family/${familyId}/invite`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Invitation Sent', description: `Invitation sent to ${email}` });
      setOpen(false);
      setEmail('');
      onInvited();
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to send invitation', variant: 'destructive' });
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-invite-member">
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Member
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Family Member</DialogTitle>
          <DialogDescription>
            Send an invitation to add a new member to your family plan.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="inviteEmail">Email Address</Label>
            <Input 
              id="inviteEmail"
              type="email"
              placeholder="family.member@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="input-invite-email"
            />
          </div>
          <div className="space-y-2">
            <Label>Member Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger data-testid="select-member-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="parent">Parent/Guardian</SelectItem>
                <SelectItem value="teen">Teen (13-17)</SelectItem>
                <SelectItem value="child">Child (under 13)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Age Group</Label>
            <Select value={ageGroup} onValueChange={setAgeGroup}>
              <SelectTrigger data-testid="select-age-group">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="adult">Adult (18+)</SelectItem>
                <SelectItem value="teen">Teen (13-17)</SelectItem>
                <SelectItem value="child">Child (under 13)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button 
            onClick={() => inviteMutation.mutate({ email, role, ageGroup })}
            disabled={!email || inviteMutation.isPending}
            data-testid="button-send-invite"
          >
            {inviteMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Invitation
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ParentalControlsCard({ familyId, member }: { familyId: number; member: FamilyMember }) {
  const { toast } = useToast();
  
  const { data: controls, isLoading } = useQuery<{ success: boolean; controls: ParentalControlsData | null }>({
    queryKey: ['/api/family', familyId, 'parental-controls', member.userId],
    enabled: !!familyId && !!member.userId,
  });

  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<ParentalControlsData>) => {
      const res = await apiRequest('PUT', `/api/family/${familyId}/parental-controls/${member.userId}`, updates);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: 'Updated', description: 'Parental controls updated successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/family', familyId, 'parental-controls', member.userId] });
    },
    onError: (error: any) => {
      toast({ title: 'Error', description: error.message || 'Failed to update controls', variant: 'destructive' });
    }
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const controlsData = controls?.controls;

  return (
    <Card data-testid={`card-parental-controls-${member.userId}`}>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={member.user?.profileImageUrl} />
            <AvatarFallback>{member.displayName?.charAt(0) || 'M'}</AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-lg">{member.displayName || 'Family Member'}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Badge variant={member.role === 'child' ? 'secondary' : 'outline'}>
                {member.role}
              </Badge>
              <span className="text-xs">{member.ageGroup}</span>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>AI Tutor Access</Label>
            <p className="text-sm text-muted-foreground">Allow access to educational AI tutor</p>
          </div>
          <Switch 
            checked={controlsData?.aiTutorEnabled ?? true}
            onCheckedChange={(checked) => updateMutation.mutate({ aiTutorEnabled: checked })}
            data-testid={`switch-ai-tutor-${member.userId}`}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label>Social Features</Label>
            <p className="text-sm text-muted-foreground">Enable community interactions</p>
          </div>
          <Switch 
            checked={controlsData?.socialFeaturesEnabled ?? false}
            onCheckedChange={(checked) => updateMutation.mutate({ socialFeaturesEnabled: checked })}
            data-testid={`switch-social-${member.userId}`}
          />
        </div>

        <Separator />

        <div className="space-y-2">
          <Label>Daily Reading Time Limit</Label>
          <div className="flex items-center gap-4">
            <Input 
              type="number"
              className="w-24"
              value={controlsData?.maxReadingTimeMinutes ?? 120}
              onChange={(e) => updateMutation.mutate({ maxReadingTimeMinutes: parseInt(e.target.value) || 0 })}
              data-testid={`input-reading-time-${member.userId}`}
            />
            <span className="text-sm text-muted-foreground">minutes per day</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Daily AI Interactions Limit</Label>
          <div className="flex items-center gap-4">
            <Input 
              type="number"
              className="w-24"
              value={controlsData?.maxAiInteractionsPerDay ?? 50}
              onChange={(e) => updateMutation.mutate({ maxAiInteractionsPerDay: parseInt(e.target.value) || 0 })}
              data-testid={`input-ai-limit-${member.userId}`}
            />
            <span className="text-sm text-muted-foreground">interactions per day</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MembersTab({ family, members }: { family: FamilyAccount; members: FamilyMember[] }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Family Members</h3>
          <p className="text-sm text-muted-foreground">
            {members.length} of {family.maxMembers} members
          </p>
        </div>
        {members.length < family.maxMembers && (
          <InviteMemberDialog 
            familyId={family.id} 
            onInvited={() => queryClient.invalidateQueries({ queryKey: ['/api/family', family.id, 'members'] })}
          />
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <Card key={member.id} data-testid={`card-member-${member.userId}`}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={member.user?.profileImageUrl} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                    {member.displayName?.charAt(0) || 'M'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{member.displayName || 'Member'}</p>
                  <p className="text-sm text-muted-foreground truncate">{member.user?.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={member.role === 'owner' ? 'default' : member.role === 'parent' ? 'secondary' : 'outline'}>
                      {member.role === 'owner' && <Crown className="w-3 h-3 mr-1" />}
                      {member.role}
                    </Badge>
                    {!member.isActive && <Badge variant="destructive">Inactive</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CreditsTab({ family }: { family: FamilyAccount }) {
  const creditsPercentage = (family.creditsUsed / family.monthlyCredits) * 100;
  const remainingCredits = family.monthlyCredits - family.creditsUsed;

  const { data: usageData, isLoading } = useQuery<{ success: boolean; usage: any[] }>({
    queryKey: ['/api/family', family.id, 'credit-usage'],
  });

  return (
    <div className="space-y-6">
      <Card data-testid="card-credits-overview">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            AI Credits
          </CardTitle>
          <CardDescription>
            Your family's shared AI credits for the current billing period
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>{remainingCredits.toLocaleString()} credits remaining</span>
              <span className="text-muted-foreground">{family.creditsUsed.toLocaleString()} / {family.monthlyCredits.toLocaleString()} used</span>
            </div>
            <Progress value={creditsPercentage} className="h-3" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{remainingCredits.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Available Credits</p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-3xl font-bold">{family.monthlyCredits.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Monthly Allocation</p>
            </div>
          </div>

          {family.creditsResetAt && (
            <p className="text-sm text-muted-foreground text-center">
              Credits reset on {new Date(family.creditsResetAt).toLocaleDateString()}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Usage</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : usageData?.usage?.length ? (
            <div className="space-y-4">
              {usageData.usage.slice(0, 10).map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <Brain className="w-4 h-4 text-purple-500" />
                    <div>
                      <p className="text-sm font-medium">{item.featureType || 'AI Feature'}</p>
                      <p className="text-xs text-muted-foreground">{item.description || 'AI interaction'}</p>
                    </div>
                  </div>
                  <Badge variant="outline">-{item.creditsUsed || 1} credits</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No credit usage recorded yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ParentalControlsTab({ family, members }: { family: FamilyAccount; members: FamilyMember[] }) {
  const childMembers = members.filter(m => m.role === 'child' || m.role === 'teen');

  if (childMembers.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Shield className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Child Accounts</h3>
          <p className="text-muted-foreground max-w-md">
            Parental controls will appear here when you add children or teens to your family plan.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold">Parental Controls</h3>
        <p className="text-sm text-muted-foreground">
          Manage content restrictions and usage limits for children in your family
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {childMembers.map((member) => (
          <ParentalControlsCard key={member.id} familyId={family.id} member={member} />
        ))}
      </div>
    </div>
  );
}

function AITutorTab({ family }: { family: FamilyAccount }) {
  const [, navigate] = useLocation();

  const { data: sessionTypes } = useQuery<{ success: boolean; sessionTypes: any }>({
    queryKey: ['/api/family/tutor/session-types'],
  });

  const { data: recentSessions, isLoading } = useQuery<{ success: boolean; sessions: any[] }>({
    queryKey: ['/api/family/tutor/sessions'],
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-500" />
            AI Educational Tutor
          </h3>
          <p className="text-sm text-muted-foreground">
            Interactive learning sessions for children with AI-powered assistance
          </p>
        </div>
        <Button onClick={() => navigate('/family/tutor')} data-testid="button-start-session">
          <MessageSquare className="w-4 h-4 mr-2" />
          Start New Session
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sessionTypes?.sessionTypes && Object.entries(sessionTypes.sessionTypes).map(([key, type]: [string, any]) => (
          <Card key={key} className="cursor-pointer hover:border-primary transition-colors" onClick={() => navigate(`/family/tutor?type=${key}`)} data-testid={`card-session-type-${key}`}>
            <CardHeader>
              <CardTitle className="text-base">{type.name}</CardTitle>
              <CardDescription>{type.description}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Recent Learning Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : recentSessions?.sessions?.length ? (
            <div className="space-y-4">
              {recentSessions.sessions.slice(0, 5).map((session: any) => (
                <div key={session.id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      session.status === 'completed' ? 'bg-green-100 dark:bg-green-900' : 'bg-blue-100 dark:bg-blue-900'
                    }`}>
                      {session.status === 'completed' ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{session.sessionType?.replace('_', ' ') || 'Learning Session'}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(session.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={session.status === 'completed' ? 'default' : 'secondary'}>
                    {session.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-8">
              No learning sessions yet. Start one to begin!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function FamilyDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data: familyData, isLoading: familyLoading } = useQuery<{ success: boolean; family: FamilyAccount | null; membership: FamilyMember | null }>({
    queryKey: ['/api/family/my-family'],
    enabled: !!user,
  });

  const { data: membersData } = useQuery<{ success: boolean; members: FamilyMember[] }>({
    queryKey: ['/api/family', familyData?.family?.id, 'members'],
    enabled: !!familyData?.family?.id,
  });

  if (authLoading || familyLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Sign In Required</h3>
            <p className="text-muted-foreground mb-4">
              Please sign in to access the Family Plan dashboard.
            </p>
            <Button onClick={() => navigate('/auth-login')}>Sign In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const family = familyData?.family;
  const membership = familyData?.membership;
  const members = membersData?.members || [];
  const isParentOrOwner = membership?.role === 'owner' || membership?.role === 'parent';

  if (!family) {
    return (
      <div className="container mx-auto py-8 px-4">
        <CreateFamilyCard onCreated={() => queryClient.invalidateQueries({ queryKey: ['/api/family/my-family'] })} />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4" data-testid="page-family-dashboard">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Users className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{family.name}</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Badge variant={family.subscriptionStatus === 'active' ? 'default' : 'secondary'}>
                {family.subscriptionStatus}
              </Badge>
              Family Plan - ${19.99}/month
            </p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="members" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:w-auto lg:inline-flex">
          <TabsTrigger value="members" className="flex items-center gap-2" data-testid="tab-members">
            <Users className="w-4 h-4" />
            Members
          </TabsTrigger>
          <TabsTrigger value="credits" className="flex items-center gap-2" data-testid="tab-credits">
            <Sparkles className="w-4 h-4" />
            Credits
          </TabsTrigger>
          {isParentOrOwner && (
            <TabsTrigger value="controls" className="flex items-center gap-2" data-testid="tab-controls">
              <Shield className="w-4 h-4" />
              Parental Controls
            </TabsTrigger>
          )}
          <TabsTrigger value="tutor" className="flex items-center gap-2" data-testid="tab-tutor">
            <GraduationCap className="w-4 h-4" />
            AI Tutor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="members">
          <MembersTab family={family} members={members} />
        </TabsContent>

        <TabsContent value="credits">
          <CreditsTab family={family} />
        </TabsContent>

        {isParentOrOwner && (
          <TabsContent value="controls">
            <ParentalControlsTab family={family} members={members} />
          </TabsContent>
        )}

        <TabsContent value="tutor">
          <AITutorTab family={family} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
