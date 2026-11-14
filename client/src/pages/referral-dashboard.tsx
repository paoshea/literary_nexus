import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { referralSummary } from '@/lib/referral-summary';
import { 
  Share2, 
  Users, 
  Target, 
  Award, 
  TrendingUp, 
  Copy, 
  ExternalLink,
  Gift,
  Star,
  Trophy,
  Crown
} from 'lucide-react';

interface ReferralDashboardData {
  currentTier: string;
  totalPoints: number;
  referralCode: string;
  totalReferrals: number;
  conversions: number | null;
  conversionRate: number | null;
  revenueGenerated: number | null;
  nextTierRequirement: number;
  pointsToNextTier: number;
  recentReferrals: Array<{
    name: string;
    joinedAt: string;
    status: string;
    pointsEarned: number;
  }>;
  tierBenefits: {
    current: string[];
    nextTier: string[];
  };
}

const TIER_CONFIG = {
  Bronze: { color: 'bg-amber-600', icon: Award, multiplier: '1x', commission: '2-3%' },
  Silver: { color: 'bg-gray-400', icon: Star, multiplier: '1.5x', commission: '3-5%' },
  Gold: { color: 'bg-yellow-500', icon: Trophy, multiplier: '2x', commission: '5-8%' },
  Platinum: { color: 'bg-purple-600', icon: Crown, multiplier: '2.5x', commission: '8-12%' },
  Diamond: { color: 'bg-blue-600', icon: Crown, multiplier: '3x', commission: '12-15%' }
};

export default function ReferralDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<ReferralDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);

  const sendEmailInvitation = async () => {
    const trimmed = inviteEmail.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast({ title: 'Invalid email', description: 'Please enter a valid email address.', variant: 'destructive' });
      return;
    }
    setSendingInvite(true);
    try {
      const res = await apiRequest('POST', '/api/referrals/invite', {
        email: trimmed,
        personalMessage: inviteMessage.trim() || undefined
      });
      const data = await res.json();
      toast({
        title: data?.emailSent ? 'Invitation sent!' : 'Invitation recorded',
        description: data?.emailSent
          ? `${trimmed} will receive your invitation in their inbox.`
          : `Saved the invite for ${trimmed}, but the email could not be delivered.`,
      });
      setInviteEmail('');
      setInviteMessage('');
      fetchDashboardData();
    } catch (err: any) {
      toast({
        title: 'Invitation failed',
        description: err?.message || 'Could not send invitation. Only founding members can invite.',
        variant: 'destructive',
      });
    } finally {
      setSendingInvite(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardData();
    }
  }, [isAuthenticated]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await apiRequest('GET', '/api/referrals/dashboard');
      const data = await response.json();
      setDashboardData(referralSummary(data));
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast({
        title: "Failed to Load Dashboard",
        description: "Unable to fetch referral data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateReferralCode = async () => {
    try {
      setGeneratingCode(true);
      const response = await apiRequest('POST', '/api/referrals/code');
      const data = await response.json();
      
      setDashboardData(prev => prev ? {
        ...prev,
        referralCode: data.code
      } : null);
      
      toast({
        title: "New Referral Code Generated",
        description: "Your referral code has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Unable to generate new referral code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGeneratingCode(false);
    }
  };

  const copyReferralCode = async () => {
    if (dashboardData?.referralCode) {
      await navigator.clipboard.writeText(dashboardData.referralCode);
      toast({
        title: "Code Copied",
        description: "Referral code copied to clipboard!",
      });
    }
  };

  const copyReferralLink = async () => {
    if (dashboardData?.referralCode) {
      const link = `${window.location.origin}?ref=${dashboardData.referralCode}`;
      await navigator.clipboard.writeText(link);
      toast({
        title: "Link Copied",
        description: "Referral link copied to clipboard!",
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Please log in to access your referral dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="grid gap-6">
          <div className="h-8 bg-muted animate-pulse rounded" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
          <div className="h-64 bg-muted animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Unable to load referral dashboard data.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentTierConfig = TIER_CONFIG[dashboardData.currentTier as keyof typeof TIER_CONFIG] || TIER_CONFIG.Bronze;
  const TierIcon = currentTierConfig.icon;

  return (
    <div className="container mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Referral Dashboard</h1>
          <p className="text-muted-foreground">Track your referrals and earn rewards</p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-2">
          <TierIcon className="h-4 w-4" />
          {dashboardData.currentTier} Tier
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Points</p>
                <p className="text-2xl font-bold">{dashboardData.totalPoints.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Referrals</p>
                <p className="text-2xl font-bold">{dashboardData.totalReferrals}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                <p className="text-sm text-muted-foreground">Not tracked yet</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-muted-foreground">Revenue Generated</p>
                <p className="text-sm text-muted-foreground">Not tracked yet</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Referral Code */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Your Referral Code
            </CardTitle>
            <CardDescription>
              Share this code to earn points and rewards
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                value={dashboardData.referralCode || "No code generated"}
                readOnly
                className="font-mono text-lg"
              />
              <Button variant="outline" onClick={copyReferralCode}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={copyReferralLink} className="flex-1">
                <ExternalLink className="h-4 w-4 mr-2" />
                Copy Referral Link
              </Button>
              <Button 
                variant="outline" 
                onClick={generateReferralCode}
                disabled={generatingCode}
              >
                {generatingCode ? "Generating..." : "Generate New"}
              </Button>
            </div>

            <div className="border-t pt-4 mt-2 space-y-3">
              <div>
                <h4 className="font-medium text-sm flex items-center gap-2">
                  <Gift className="h-4 w-4" /> Invite a friend by email
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  We'll email them your referral link. Earn +10 points per invitation sent.
                </p>
              </div>
              <Input
                type="email"
                placeholder="friend@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                disabled={sendingInvite}
                data-testid="input-referral-invite-email"
              />
              <Textarea
                placeholder="Add a personal message (optional)"
                value={inviteMessage}
                onChange={(e) => setInviteMessage(e.target.value)}
                disabled={sendingInvite}
                rows={2}
                data-testid="input-referral-invite-message"
              />
              <Button
                onClick={sendEmailInvitation}
                disabled={sendingInvite || !inviteEmail.trim()}
                className="w-full"
                data-testid="button-send-referral-invite"
              >
                {sendingInvite ? 'Sending…' : 'Send Email Invitation'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tier Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Tier Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className={`w-16 h-16 rounded-full ${currentTierConfig.color} flex items-center justify-center mx-auto mb-2`}>
                <TierIcon className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold">{dashboardData.currentTier}</h3>
              <p className="text-sm text-muted-foreground">
                Commission payments are not available
              </p>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to next tier</span>
                <span>{dashboardData.pointsToNextTier} points needed</span>
              </div>
              <Progress 
                value={(dashboardData.totalPoints / dashboardData.nextTierRequirement) * 100}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Referrals */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Referrals</CardTitle>
          <CardDescription>Your latest referral activity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {dashboardData.recentReferrals?.length > 0 ? (
              dashboardData.recentReferrals.map((referral, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{referral.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Joined {new Date(referral.joinedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant={referral.status === 'converted' ? 'default' : 'secondary'}>
                      {referral.status}
                    </Badge>
                    <p className="text-sm text-muted-foreground mt-1">
                      +{referral.pointsEarned} points
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Gift className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No referrals yet</p>
                <p className="text-sm text-muted-foreground">Share your referral code to get started!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tier Benefits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Current Tier Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {dashboardData.tierBenefits?.current?.map((benefit, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <span className="text-sm">{benefit}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Next Tier Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {dashboardData.tierBenefits?.nextTier?.map((benefit, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span className="text-sm">{benefit}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}