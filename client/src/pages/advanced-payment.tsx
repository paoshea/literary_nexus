import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { 
  Gift, 
  Users, 
  Percent, 
  CreditCard, 
  Mail, 
  Calendar, 
  Tag, 
  Clock,
  CheckCircle2,
  AlertCircle,
  Star,
  Crown,
  Zap
} from 'lucide-react';

interface PaymentPlan {
  id: string;
  name: string;
  price: number;
  billingPeriod: 'monthly' | 'yearly';
  features: string[];
  stripePriceId: string;
  popular?: boolean;
}

interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  expiresAt: string;
  usageLimit: number;
  timesUsed: number;
  active: boolean;
}

interface GiftSubscription {
  id: string;
  gifterId: string;
  recipientEmail: string;
  planId: string;
  planName: string;
  message: string;
  status: 'pending' | 'claimed' | 'expired';
  createdAt: string;
  claimedAt?: string;
}

interface TeamPlan {
  id: string;
  organizationId: string;
  planName: string;
  seats: number;
  usedSeats: number;
  pricePerSeat: number;
  billingPeriod: 'monthly' | 'yearly';
  status: 'active' | 'suspended';
  nextBillingDate: string;
}

export default function AdvancedPaymentPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('gift-subscriptions');
  const [isGiftDialogOpen, setIsGiftDialogOpen] = useState(false);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false);
  
  const [giftForm, setGiftForm] = useState({
    recipientEmail: '',
    planId: '',
    message: '',
    deliveryDate: ''
  });
  
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 0,
    expiresAt: '',
    usageLimit: 100
  });
  
  const [teamForm, setTeamForm] = useState({
    organizationName: '',
    seats: 5,
    billingPeriod: 'monthly' as 'monthly' | 'yearly'
  });

  // Fetch payment plans
  const { data: plans } = useQuery<PaymentPlan[]>({
    queryKey: ['/api/payment/plans'],
  });

  // Fetch gift subscriptions
  const { data: giftSubscriptions } = useQuery<GiftSubscription[]>({
    queryKey: ['/api/payment/gift-subscriptions'],
  });

  // Fetch coupons
  const { data: coupons } = useQuery<Coupon[]>({
    queryKey: ['/api/payment/coupons'],
  });

  // Fetch team plans
  const { data: teamPlans } = useQuery<TeamPlan[]>({
    queryKey: ['/api/payment/team-plans'],
  });

  // Create gift subscription mutation
  const createGiftMutation = useMutation({
    mutationFn: async (giftData: typeof giftForm) => {
      return apiRequest('POST', '/api/payment/gift-subscriptions', giftData);
    },
    onSuccess: () => {
      toast({
        title: "Gift Subscription Created",
        description: "Your gift subscription has been created and sent to the recipient",
      });
      setIsGiftDialogOpen(false);
      setGiftForm({ recipientEmail: '', planId: '', message: '', deliveryDate: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/payment/gift-subscriptions'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Gift Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create coupon mutation
  const createCouponMutation = useMutation({
    mutationFn: async (couponData: typeof couponForm) => {
      return apiRequest('POST', '/api/payment/coupons', couponData);
    },
    onSuccess: () => {
      toast({
        title: "Coupon Created",
        description: "Your coupon has been created and is ready to use",
      });
      setIsCouponDialogOpen(false);
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percentage',
        discountValue: 0,
        expiresAt: '',
        usageLimit: 100
      });
      queryClient.invalidateQueries({ queryKey: ['/api/payment/coupons'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Coupon Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Create team plan mutation
  const createTeamMutation = useMutation({
    mutationFn: async (teamData: typeof teamForm) => {
      return apiRequest('POST', '/api/payment/team-plans', teamData);
    },
    onSuccess: () => {
      toast({
        title: "Team Plan Created",
        description: "Your team plan has been set up successfully",
      });
      setIsTeamDialogOpen(false);
      setTeamForm({ organizationName: '', seats: 5, billingPeriod: 'monthly' });
      queryClient.invalidateQueries({ queryKey: ['/api/payment/team-plans'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Team Plan Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleCreateGift = () => {
    if (!giftForm.recipientEmail || !giftForm.planId) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createGiftMutation.mutate(giftForm);
  };

  const handleCreateCoupon = () => {
    if (!couponForm.code || !couponForm.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    createCouponMutation.mutate(couponForm);
  };

  const handleCreateTeam = () => {
    if (!teamForm.organizationName) {
      toast({
        title: "Validation Error",
        description: "Please enter an organization name",
        variant: "destructive",
      });
      return;
    }
    createTeamMutation.mutate(teamForm);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
      case 'claimed':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'expired':
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800">Expired</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Advanced Payment Management</h1>
          <p className="text-muted-foreground">
            Manage gift subscriptions, team plans, and promotional coupons
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="gift-subscriptions" className="flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Gift Subscriptions
          </TabsTrigger>
          <TabsTrigger value="team-plans" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Team Plans
          </TabsTrigger>
          <TabsTrigger value="coupons" className="flex items-center gap-2">
            <Percent className="h-4 w-4" />
            Coupons
          </TabsTrigger>
          <TabsTrigger value="pricing" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Pricing Plans
          </TabsTrigger>
        </TabsList>

        {/* Gift Subscriptions Tab */}
        <TabsContent value="gift-subscriptions" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Gift Subscriptions</h2>
            <Dialog open={isGiftDialogOpen} onOpenChange={setIsGiftDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Gift className="h-4 w-4 mr-2" />
                  Create Gift
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create Gift Subscription</DialogTitle>
                  <DialogDescription>
                    Send a subscription as a gift to someone special
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="recipientEmail">Recipient Email</Label>
                    <Input
                      id="recipientEmail"
                      type="email"
                      placeholder="recipient@example.com"
                      value={giftForm.recipientEmail}
                      onChange={(e) => setGiftForm({ ...giftForm, recipientEmail: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="planId">Subscription Plan</Label>
                    <Select value={giftForm.planId} onValueChange={(value) => setGiftForm({ ...giftForm, planId: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {plans?.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            {plan.name} - {formatPrice(plan.price)}/{plan.billingPeriod}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="message">Personal Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Add a personal message to your gift..."
                      value={giftForm.message}
                      onChange={(e) => setGiftForm({ ...giftForm, message: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="deliveryDate">Delivery Date (Optional)</Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      value={giftForm.deliveryDate}
                      onChange={(e) => setGiftForm({ ...giftForm, deliveryDate: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsGiftDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateGift} disabled={createGiftMutation.isPending}>
                    {createGiftMutation.isPending ? 'Creating...' : 'Create Gift'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {giftSubscriptions?.map((gift) => (
              <Card key={gift.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{gift.planName}</CardTitle>
                    {getStatusBadge(gift.status)}
                  </div>
                  <CardDescription>
                    To: {gift.recipientEmail}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Created {new Date(gift.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  {gift.claimedAt && (
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Claimed {new Date(gift.claimedAt).toLocaleDateString()}</span>
                    </div>
                  )}
                  
                  {gift.message && (
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm italic">"{gift.message}"</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )) || (
              <Card className="col-span-full text-center py-12">
                <CardContent>
                  <Gift className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Gift Subscriptions</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't created any gift subscriptions yet
                  </p>
                  <Button onClick={() => setIsGiftDialogOpen(true)}>
                    <Gift className="h-4 w-4 mr-2" />
                    Create Your First Gift
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Team Plans Tab */}
        <TabsContent value="team-plans" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Team Plans</h2>
            <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Users className="h-4 w-4 mr-2" />
                  Create Team Plan
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create Team Plan</DialogTitle>
                  <DialogDescription>
                    Set up a team subscription for your organization
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="organizationName">Organization Name</Label>
                    <Input
                      id="organizationName"
                      placeholder="Your Organization"
                      value={teamForm.organizationName}
                      onChange={(e) => setTeamForm({ ...teamForm, organizationName: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="seats">Number of Seats</Label>
                    <Select value={teamForm.seats.toString()} onValueChange={(value) => setTeamForm({ ...teamForm, seats: parseInt(value) })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="5">5 seats</SelectItem>
                        <SelectItem value="10">10 seats</SelectItem>
                        <SelectItem value="25">25 seats</SelectItem>
                        <SelectItem value="50">50 seats</SelectItem>
                        <SelectItem value="100">100 seats</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="billingPeriod">Billing Period</Label>
                    <Select value={teamForm.billingPeriod} onValueChange={(value: 'monthly' | 'yearly') => setTeamForm({ ...teamForm, billingPeriod: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly (20% discount)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsTeamDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTeam} disabled={createTeamMutation.isPending}>
                    {createTeamMutation.isPending ? 'Creating...' : 'Create Team Plan'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {teamPlans?.map((team) => (
              <Card key={team.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{team.planName}</CardTitle>
                    {getStatusBadge(team.status)}
                  </div>
                  <CardDescription>
                    {team.usedSeats}/{team.seats} seats occupied
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Price per seat</span>
                    <span className="font-medium">{formatPrice(team.pricePerSeat)}/{team.billingPeriod}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Total cost</span>
                    <span className="font-medium">{formatPrice(team.pricePerSeat * team.seats)}/{team.billingPeriod}</span>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Next billing: {new Date(team.nextBillingDate).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Manage Members
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )) || (
              <Card className="col-span-full text-center py-12">
                <CardContent>
                  <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Team Plans</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't created any team plans yet
                  </p>
                  <Button onClick={() => setIsTeamDialogOpen(true)}>
                    <Users className="h-4 w-4 mr-2" />
                    Create Your First Team Plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Coupons Tab */}
        <TabsContent value="coupons" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Promotional Coupons</h2>
            <Dialog open={isCouponDialogOpen} onOpenChange={setIsCouponDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Percent className="h-4 w-4 mr-2" />
                  Create Coupon
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Create Promotional Coupon</DialogTitle>
                  <DialogDescription>
                    Create discount codes for marketing campaigns
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="code">Coupon Code</Label>
                    <Input
                      id="code"
                      placeholder="SAVE20"
                      value={couponForm.code}
                      onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      placeholder="20% off all subscriptions"
                      value={couponForm.description}
                      onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="discountType">Discount Type</Label>
                      <Select value={couponForm.discountType} onValueChange={(value: 'percentage' | 'fixed') => setCouponForm({ ...couponForm, discountType: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="percentage">Percentage</SelectItem>
                          <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="discountValue">
                        {couponForm.discountType === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                      </Label>
                      <Input
                        id="discountValue"
                        type="number"
                        placeholder={couponForm.discountType === 'percentage' ? '20' : '10.00'}
                        value={couponForm.discountValue}
                        onChange={(e) => setCouponForm({ ...couponForm, discountValue: parseFloat(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="expiresAt">Expiration Date</Label>
                      <Input
                        id="expiresAt"
                        type="date"
                        value={couponForm.expiresAt}
                        onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="usageLimit">Usage Limit</Label>
                      <Input
                        id="usageLimit"
                        type="number"
                        placeholder="100"
                        value={couponForm.usageLimit}
                        onChange={(e) => setCouponForm({ ...couponForm, usageLimit: parseInt(e.target.value) })}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsCouponDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateCoupon} disabled={createCouponMutation.isPending}>
                    {createCouponMutation.isPending ? 'Creating...' : 'Create Coupon'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons?.map((coupon) => (
              <Card key={coupon.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg font-mono">{coupon.code}</CardTitle>
                    <Badge variant={coupon.active ? 'default' : 'secondary'}>
                      {coupon.active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  <CardDescription>{coupon.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Discount</span>
                    <span className="font-medium">
                      {coupon.discountType === 'percentage' 
                        ? `${coupon.discountValue}%` 
                        : formatPrice(coupon.discountValue)
                      }
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Usage</span>
                    <span className="font-medium">{coupon.timesUsed}/{coupon.usageLimit}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Expires {new Date(coupon.expiresAt).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      {coupon.active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )) || (
              <Card className="col-span-full text-center py-12">
                <CardContent>
                  <Percent className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Coupons</h3>
                  <p className="text-muted-foreground mb-6">
                    You haven't created any promotional coupons yet
                  </p>
                  <Button onClick={() => setIsCouponDialogOpen(true)}>
                    <Percent className="h-4 w-4 mr-2" />
                    Create Your First Coupon
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Pricing Plans Tab */}
        <TabsContent value="pricing" className="space-y-6">
          <h2 className="text-2xl font-semibold">Available Pricing Plans</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans?.map((plan) => (
              <Card key={plan.id} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1">
                      <Star className="h-3 w-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">{plan.name}</CardTitle>
                  <div className="text-3xl font-bold">
                    {formatPrice(plan.price)}
                    <span className="text-lg font-normal text-muted-foreground">
                      /{plan.billingPeriod}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button className="w-full" variant={plan.popular ? 'default' : 'outline'}>
                    {plan.popular && <Crown className="h-4 w-4 mr-2" />}
                    Choose Plan
                  </Button>
                </CardContent>
              </Card>
            )) || (
              <Card className="col-span-full text-center py-12">
                <CardContent>
                  <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Plans Available</h3>
                  <p className="text-muted-foreground">
                    Pricing plans are currently being configured
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}