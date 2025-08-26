import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CreditCard, 
  Download, 
  Trash2, 
  Plus, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign,
  Check,
  Calendar,
  Settings
} from "lucide-react";
import { useState } from "react";

// TypeScript interfaces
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

// Helper functions
function formatCardBrand(brand: string): string {
  return brand.charAt(0).toUpperCase() + brand.slice(1);
}

function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'paid':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

export default function PaymentManagement() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [promoCode, setPromoCode] = useState('');

  // Fetch subscription status
  const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
    queryKey: ['/api/payment/subscription'],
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

  // Add payment method mutation
  const addPaymentMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/payment/add-method');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Method Added",
        description: "Payment method has been successfully added.",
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

  // Validate promo code mutation
  const validatePromoMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest('POST', '/api/payment/validate-promo', { code });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Promo Code Applied",
        description: "Your promo code has been successfully applied.",
      });
      setPromoCode('');
    },
    onError: (error: any) => {
      toast({
        title: "Invalid Promo Code",
        description: error.message || "The promo code is invalid or expired.",
        variant: "destructive",
      });
    }
  });

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-600">Please log in to view payment management.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-6xl bg-white dark:bg-gray-800 min-h-screen">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Payment Management</h1>
        <p className="text-sm sm:text-base text-gray-600">Manage your subscription, payment methods, and billing history</p>
      </div>

      <Tabs defaultValue="subscription" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1 h-auto p-1 bg-gray-100 dark:bg-gray-700">
          <TabsTrigger value="subscription" className="text-xs sm:text-sm px-2 sm:px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">
            Subscription
          </TabsTrigger>
          <TabsTrigger value="methods" className="text-xs sm:text-sm px-2 sm:px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">
            Payment Methods
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs sm:text-sm px-2 sm:px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">
            Billing History
          </TabsTrigger>
          <TabsTrigger value="usage" className="text-xs sm:text-sm px-2 sm:px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">
            Usage & Overages
          </TabsTrigger>
          <TabsTrigger value="promo" className="text-xs sm:text-sm px-2 sm:px-4 py-2 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">
            Promo Codes
          </TabsTrigger>
        </TabsList>

        {/* Subscription Tab */}
        <TabsContent value="subscription" className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Settings className="h-5 w-5" />
                Current Subscription
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 sm:space-y-6">
                {subscriptionStatus?.planName ? (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                      <h3 className="font-medium text-lg">{subscriptionStatus?.planName}</h3>
                      <p className="text-sm text-gray-600">
                        ${subscriptionStatus?.amount?.toFixed(2)}/month
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={subscriptionStatus?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                          {subscriptionStatus?.status}
                        </Badge>
                        {subscriptionStatus?.nextBillingDate && (
                          <span className="text-sm text-gray-600">
                            Next billing: {new Date(subscriptionStatus?.nextBillingDate || '').toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      {subscriptionStatus?.cancelAtPeriodEnd && (
                        <p className="text-sm text-orange-600 mt-1">
                          Subscription will end on {new Date(subscriptionStatus?.nextBillingDate || '').toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button variant="outline" size="sm">
                        Change Plan
                      </Button>
                      {!subscriptionStatus?.cancelAtPeriodEnd && (
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => cancelMutation.mutate('User requested cancellation')}
                          disabled={cancelMutation.isPending}
                        >
                          {cancelMutation.isPending ? 'Cancelling...' : 'Cancel Subscription'}
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">No active subscription</p>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Subscribe Now
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Methods Tab */}
        <TabsContent value="methods" className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <CreditCard className="h-5 w-5" />
                  Payment Methods
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" className="w-full sm:w-auto">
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
                  <p className="text-gray-600 text-center py-4">No payment methods added</p>
                ) : (
                  paymentMethods.map((method: PaymentMethod) => (
                    <div key={method.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 border rounded-lg gap-3 sm:gap-0">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="font-medium">
                            {formatCardBrand(method.card?.brand || '')} ending in {method.card?.last4}
                          </p>
                          <p className="text-sm text-gray-600">
                            Expires {method.card?.expMonth}/{method.card?.expYear}
                          </p>
                        </div>
                        {method.isDefault && (
                          <Badge>Default</Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {!method.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setDefaultPaymentMutation.mutate(method.id)}
                            disabled={setDefaultPaymentMutation.isPending}
                          >
                            Set Default
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removePaymentMutation.mutate(method.id)}
                          disabled={removePaymentMutation.isPending || method.isDefault}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Billing History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Calendar className="h-5 w-5" />
                Billing History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {billingHistory.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No billing history available</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2 text-sm font-medium">Date</th>
                          <th className="text-left p-2 text-sm font-medium">Description</th>
                          <th className="text-left p-2 text-sm font-medium">Amount</th>
                          <th className="text-left p-2 text-sm font-medium">Status</th>
                          <th className="text-left p-2 text-sm font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {billingHistory.map((invoice: BillingHistory) => (
                          <tr key={invoice.id} className="border-b">
                            <td className="p-2 text-sm">{new Date(invoice.date).toLocaleDateString()}</td>
                            <td className="p-2 text-sm">{invoice.description}</td>
                            <td className="p-2 text-sm font-semibold">${invoice.amount.toFixed(2)}</td>
                            <td className="p-2">
                              <Badge className={getStatusColor(invoice.status)}>
                                {invoice.status}
                              </Badge>
                            </td>
                            <td className="p-2">
                              {invoice.invoiceUrl && (
                                <Button variant="outline" size="sm" asChild>
                                  <a href={invoice.invoiceUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="h-4 w-4" />
                                  </a>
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage & Overages Tab */}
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

        {/* Promo Codes Tab */}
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