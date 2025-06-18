import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { 
  CreditCard, 
  DollarSign, 
  Download, 
  Plus, 
  Trash2, 
  Star,
  TrendingUp,
  AlertTriangle,
  Check,
  X,
  Calendar,
  Receipt
} from "lucide-react";

interface PaymentMethod {
  id: string;
  type: string;
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

interface BillingHistory {
  id: string;
  date: string;
  amount: number;
  status: string;
  description: string;
  invoiceUrl?: string;
}

interface SubscriptionStatus {
  planId?: string;
  planName?: string;
  amount?: number;
  isActive?: boolean;
  status?: string;
  nextBillingDate?: string;
  cancelAtPeriodEnd?: boolean;
}

interface UsageOverage {
  resourceType: string;
  limit: number;
  usage: number;
  overage: number;
  cost: number;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  usageLimits: {
    aiGenerations: number;
    bookCreations: number;
    collaborativeProjects: number;
    storageGB: number;
  };
}

export default function PaymentManagement() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [promoCode, setPromoCode] = useState('');
  const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(false);

  // Fetch subscription status
  const { data: subscriptionStatus } = useQuery({
    queryKey: ['/api/subscription-status'],
    enabled: isAuthenticated
  });

  // Fetch payment methods
  const { data: paymentMethods = [] } = useQuery<PaymentMethod[]>({
    queryKey: ['/api/payment/methods'],
    enabled: isAuthenticated
  });

  // Fetch billing history
  const { data: billingHistory = [] } = useQuery<BillingHistory[]>({
    queryKey: ['/api/payment/billing-history'],
    enabled: isAuthenticated
  });

  // Fetch usage overages
  const { data: usageOverages = [] } = useQuery<UsageOverage[]>({
    queryKey: ['/api/payment/usage-overages'],
    enabled: isAuthenticated
  });

  // Fetch available plans
  const { data: availablePlans = [] } = useQuery<SubscriptionPlan[]>({
    queryKey: ['/api/subscription-plans'],
    enabled: isAuthenticated
  });

  // Upgrade subscription mutation
  const upgradeMutation = useMutation({
    mutationFn: async ({ planId, billingCycle }: { planId: string; billingCycle: 'monthly' | 'yearly' }) => {
      const response = await apiRequest('POST', '/api/payment/upgrade-subscription', {
        planId,
        billingCycle
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Upgraded",
        description: "Your subscription has been successfully upgraded!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Upgrade Failed",
        description: error.message || "Failed to upgrade subscription",
        variant: "destructive",
      });
    }
  });

  // Downgrade subscription mutation
  const downgradeMutation = useMutation({
    mutationFn: async ({ planId, billingCycle }: { planId: string; billingCycle: 'monthly' | 'yearly' }) => {
      const response = await apiRequest('POST', '/api/payment/downgrade-subscription', {
        planId,
        billingCycle
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Downgraded",
        description: "Your subscription will be downgraded at the end of your current billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Downgrade Failed",
        description: error.message || "Failed to downgrade subscription",
        variant: "destructive",
      });
    }
  });

  // Cancel subscription mutation
  const cancelMutation = useMutation({
    mutationFn: async (reason: string) => {
      const response = await apiRequest('POST', '/api/payment/cancel-subscription', {
        reason
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription has been cancelled and will end at the current billing period.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/subscription-status'] });
    },
    onError: (error: any) => {
      toast({
        title: "Cancellation Failed",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    }
  });

  // Set default payment method mutation
  const setDefaultPaymentMutation = useMutation({
    mutationFn: async (paymentMethodId: string) => {
      const response = await apiRequest('POST', '/api/payment/set-default-method', {
        paymentMethodId
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Default Payment Method Updated",
        description: "Your default payment method has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/payment/methods'] });
    }
  });

  // Remove payment method mutation
  const removePaymentMutation = useMutation({
    mutationFn: async (paymentMethodId: string) => {
      const response = await apiRequest('DELETE', `/api/payment/methods/${paymentMethodId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Method Removed",
        description: "Payment method has been successfully removed.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/payment/methods'] });
    }
  });

  // Validate promo code mutation
  const validatePromoMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest('POST', '/api/payment/validate-promo', { code });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.valid) {
        toast({
          title: "Valid Promo Code",
          description: `${data.discountPercent ? `${data.discountPercent}% off` : `$${data.discountAmount} off`}`,
        });
      } else {
        toast({
          title: "Invalid Promo Code",
          description: "This promo code is not valid or has expired.",
          variant: "destructive",
        });
      }
    }
  });

  const handlePlanChange = (planId: string) => {
    const currentPlan = subscriptionStatus?.planId;
    const newPlan = availablePlans.find(p => p.id === planId);
    const currentPlanData = availablePlans.find(p => p.id === currentPlan);

    if (!newPlan || !currentPlanData) return;

    const newPrice = billingCycle === 'yearly' ? newPlan.priceYearly : newPlan.priceMonthly;
    const currentPrice = billingCycle === 'yearly' ? currentPlanData.priceYearly : currentPlanData.priceMonthly;

    if (newPrice > currentPrice) {
      upgradeMutation.mutate({ planId, billingCycle });
    } else if (newPrice < currentPrice) {
      downgradeMutation.mutate({ planId, billingCycle });
    }
  };

  const formatCardBrand = (brand: string) => {
    return brand.charAt(0).toUpperCase() + brand.slice(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-4 sm:py-8 max-w-6xl">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">Payment Management</h1>
        <p className="text-sm sm:text-base text-gray-600">Manage your subscription, payment methods, and billing</p>
      </div>

      <Tabs defaultValue="subscription" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 p-1 h-auto">
          <TabsTrigger value="subscription" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 py-2 sm:px-3 h-auto min-h-[3rem] sm:min-h-[2.5rem]">
            <Star className="h-4 w-4 shrink-0" />
            <span className="text-center leading-tight">Subscription</span>
          </TabsTrigger>
          <TabsTrigger value="payment-methods" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 py-2 sm:px-3 h-auto min-h-[3rem] sm:min-h-[2.5rem]">
            <CreditCard className="h-4 w-4 shrink-0" />
            <span className="text-center leading-tight">Payment</span>
          </TabsTrigger>
          <TabsTrigger value="billing" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 py-2 sm:px-3 h-auto min-h-[3rem] sm:min-h-[2.5rem]">
            <Receipt className="h-4 w-4 shrink-0" />
            <span className="text-center leading-tight">Billing</span>
          </TabsTrigger>
          <TabsTrigger value="usage" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 py-2 sm:px-3 h-auto min-h-[3rem] sm:min-h-[2.5rem]">
            <TrendingUp className="h-4 w-4 shrink-0" />
            <span className="text-center leading-tight">Usage</span>
          </TabsTrigger>
          <TabsTrigger value="promo" className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-xs sm:text-sm px-2 py-2 sm:px-3 h-auto min-h-[3rem] sm:min-h-[2.5rem] col-span-1 sm:col-span-1 lg:col-span-1">
            <DollarSign className="h-4 w-4 shrink-0" />
            <span className="text-center leading-tight">Promo</span>
          </TabsTrigger>
        </TabsList>

        {/* Subscription Management */}
        <TabsContent value="subscription">
          <div className="grid gap-6">
            {/* Current Subscription */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Current Subscription
                </CardTitle>
              </CardHeader>
              <CardContent>
                {subscriptionStatus ? (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                      <div>
                        <h3 className="font-semibold text-lg">{subscriptionStatus.planName || 'Free Plan'}</h3>
                        <p className="text-gray-600">
                          ${subscriptionStatus.amount || 0}/month
                        </p>
                      </div>
                      <Badge className={subscriptionStatus.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                        {subscriptionStatus.status || 'Inactive'}
                      </Badge>
                    </div>
                    
                    {subscriptionStatus.nextBillingDate && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        Next billing: {new Date(subscriptionStatus.nextBillingDate).toLocaleDateString()}
                      </div>
                    )}

                    {subscriptionStatus.cancelAtPeriodEnd && (
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          Your subscription will be cancelled at the end of the current billing period.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-600">No active subscription</p>
                )}
              </CardContent>
            </Card>

            {/* Plan Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Change Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Label>Select Plan</Label>
                      <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a plan" />
                        </SelectTrigger>
                        <SelectContent>
                          {availablePlans.map((plan) => (
                            <SelectItem key={plan.id} value={plan.id}>
                              {plan.name} - ${billingCycle === 'yearly' ? plan.priceYearly : plan.priceMonthly}/{billingCycle === 'yearly' ? 'year' : 'month'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label>Billing Cycle</Label>
                      <Select value={billingCycle} onValueChange={(value: 'monthly' | 'yearly') => setBillingCycle(value)}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="yearly">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handlePlanChange(selectedPlan)}
                    disabled={!selectedPlan || upgradeMutation.isPending || downgradeMutation.isPending}
                    className="w-full"
                  >
                    {upgradeMutation.isPending || downgradeMutation.isPending ? 'Processing...' : 'Change Plan'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Cancel Subscription */}
            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Cancel Subscription</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Cancelling will end your subscription at the current billing period. You'll retain access until then.
                </p>
                <Button 
                  variant="destructive"
                  onClick={() => cancelMutation.mutate('User requested cancellation')}
                  disabled={cancelMutation.isPending}
                >
                  {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Subscription'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Payment Methods */}
        <TabsContent value="payment-methods">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0">
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Methods
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full sm:w-auto">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Payment Method
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-sm sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>Add Payment Method</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600">
                        You'll be redirected to a secure payment form to add your payment method.
                      </p>
                      <Button 
                        onClick={() => addPaymentMutation.mutate()}
                        disabled={addPaymentMutation.isPending}
                        className="w-full"
                      >
                        {addPaymentMutation.isPending ? 'Processing...' : 'Continue'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {paymentMethods.length === 0 ? (
                  <p className="text-gray-600">No payment methods added</p>
                ) : (
                  paymentMethods.map((method: PaymentMethod) => (
                    <div key={method.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border rounded-lg gap-3 sm:gap-0">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="font-medium text-sm sm:text-base">
                            {formatCardBrand(method.card?.brand || '')} ending in {method.card?.last4}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            Expires {method.card?.expMonth}/{method.card?.expYear}
                          </p>
                        </div>
                        {method.isDefault && (
                          <Badge className="text-xs">Default</Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        {!method.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDefaultPaymentMutation.mutate(method.id)}
                            disabled={setDefaultPaymentMutation.isPending}
                            className="text-xs sm:text-sm"
                          >
                            Set Default
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removePaymentMutation.mutate(method.id)}
                          disabled={removePaymentMutation.isPending || method.isDefault}
                          className="p-2"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing History */}
        <TabsContent value="billing">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Billing History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 sm:space-y-0">
                {/* Mobile view */}
                <div className="block sm:hidden space-y-3">
                  {billingHistory?.map((invoice: BillingHistory) => (
                    <div key={invoice.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{invoice.description}</p>
                          <p className="text-xs text-gray-600">{new Date(invoice.date).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">${invoice.amount}</p>
                          <Badge className={`text-xs ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {invoice.status}
                          </Badge>
                        </div>
                      </div>
                      {invoice.invoiceUrl && (
                        <Button variant="outline" size="sm" className="w-full mt-2">
                          <Download className="h-3 w-3 mr-2" />
                          Download
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Desktop view */}
                <div className="hidden sm:block">
                  {billingHistory.length === 0 ? (
                    <p className="text-gray-600">No billing history available</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-2">Date</th>
                            <th className="text-left p-2">Description</th>
                            <th className="text-left p-2">Amount</th>
                            <th className="text-left p-2">Status</th>
                            <th className="text-left p-2">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {billingHistory.map((invoice: BillingHistory) => (
                            <tr key={invoice.id} className="border-b">
                              <td className="p-2">{new Date(invoice.date).toLocaleDateString()}</td>
                              <td className="p-2">{invoice.description}</td>
                              <td className="p-2">${invoice.amount}</td>
                              <td className="p-2">
                                <Badge className={invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                  {invoice.status}
                                </Badge>
                              </td>
                              <td className="p-2">
                                {invoice.invoiceUrl && (
                                  <Button variant="outline" size="sm">
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
                      
                      <div className="flex items-center gap-3">
                        <p className="font-semibold">${invoice.amount.toFixed(2)}</p>
                        <Badge className={getStatusColor(invoice.status)}>
                          {invoice.status}
                        </Badge>
                        {invoice.invoiceUrl && (
                          <Button variant="outline" size="sm" asChild>
                            <a href={invoice.invoiceUrl} target="_blank" rel="noopener noreferrer">
                              <Download className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage & Overages */}
        <TabsContent value="usage">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <TrendingUp className="h-5 w-5" />
                Usage & Overages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {usageOverages.length === 0 ? (
                  <div className="flex items-center gap-2 text-green-600 p-4 bg-green-50 rounded-lg">
                    <Check className="h-4 w-4" />
                    <p className="text-sm sm:text-base">You're within your plan limits</p>
                  </div>
                ) : (
                  usageOverages.map((overage, index) => (
                    <Alert key={index} className="border-orange-200 bg-orange-50">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0">
                          <div>
                            <p className="font-medium text-sm sm:text-base">{overage.resourceType} Overage</p>
                            <p className="text-xs sm:text-sm text-gray-600">
                              Used {overage.usage} / {overage.limit} (Overage: {overage.overage})
                            </p>
                          </div>
                          <p className="font-bold text-red-600 text-sm sm:text-base">
                            +${overage.cost.toFixed(2)}
                          </p>
                        </div>
                      </AlertDescription>
                    </Alert>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Promo Codes */}
        <TabsContent value="promo">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <DollarSign className="h-5 w-5" />
                Promo Codes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-2">
                  <Input
                    placeholder="Enter promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1"
                  />
                  <Button 
                    onClick={() => validatePromoMutation.mutate(promoCode)}
                    disabled={!promoCode || validatePromoMutation.isPending}
                    className="w-full sm:w-auto"
                  >
                    {validatePromoMutation.isPending ? 'Validating...' : 'Apply Code'}
                  </Button>
                </div>
                
                <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                  <p className="font-medium mb-1">How to use promo codes:</p>
                  <ul className="space-y-1 text-xs sm:text-sm">
                    <li>• Enter your promo code above and click "Apply Code"</li>
                    <li>• Valid codes will be automatically applied to your next billing cycle</li>
                    <li>• Check your subscription details to see active discounts</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
        <TabsContent value="promo">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Promo Codes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label>Promo Code</Label>
                    <Input
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Enter promo code"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={() => validatePromoMutation.mutate(promoCode)}
                      disabled={!promoCode || validatePromoMutation.isPending}
                    >
                      {validatePromoMutation.isPending ? 'Validating...' : 'Apply Code'}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}