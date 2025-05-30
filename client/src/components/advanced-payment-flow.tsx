import { useState, useEffect } from "react";
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  CreditCard, 
  Shield, 
  Check, 
  Gift, 
  Users, 
  Clock,
  DollarSign,
  Star,
  Zap
} from "lucide-react";

interface PaymentPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: string[];
  popular?: boolean;
  description: string;
  stripePriceId: string;
}

interface AdvancedPaymentFlowProps {
  plans: PaymentPlan[];
  onSuccess?: () => void;
  allowGifting?: boolean;
  allowTeamPlans?: boolean;
}

export function AdvancedPaymentFlow({ 
  plans, 
  onSuccess, 
  allowGifting = false, 
  allowTeamPlans = false 
}: AdvancedPaymentFlowProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan | null>(null);
  const [paymentType, setPaymentType] = useState<'personal' | 'gift' | 'team'>('personal');
  const [teamSize, setTeamSize] = useState(5);
  const [giftRecipientEmail, setGiftRecipientEmail] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [paymentStep, setPaymentStep] = useState<'plan' | 'details' | 'payment'>('plan');

  const calculateTotal = () => {
    if (!selectedPlan) return 0;
    let total = selectedPlan.price;
    
    if (paymentType === 'team') {
      total = total * teamSize * 0.85; // 15% team discount
    }
    
    total = total * (1 - appliedDiscount / 100);
    return Math.round(total * 100) / 100;
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    try {
      const response = await apiRequest('POST', '/api/payments/validate-coupon', {
        code: couponCode,
        planId: selectedPlan?.id
      });
      
      if (response.ok) {
        const { discount } = await response.json();
        setAppliedDiscount(discount);
        toast({
          title: "Coupon Applied",
          description: `${discount}% discount has been applied to your order`,
        });
      }
    } catch (error) {
      toast({
        title: "Invalid Coupon",
        description: "The coupon code you entered is not valid or has expired",
        variant: "destructive",
      });
    }
  };

  const createPaymentIntent = async () => {
    if (!selectedPlan) return;
    
    const paymentData = {
      planId: selectedPlan.id,
      paymentType,
      teamSize: paymentType === 'team' ? teamSize : 1,
      giftRecipientEmail: paymentType === 'gift' ? giftRecipientEmail : null,
      giftMessage: paymentType === 'gift' ? giftMessage : null,
      couponCode: couponCode || null,
      amount: calculateTotal()
    };

    try {
      const response = await apiRequest('POST', '/api/payments/create-intent', paymentData);
      const { clientSecret } = await response.json();
      setClientSecret(clientSecret);
      setPaymentStep('payment');
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements || !clientSecret) return;
    
    setIsProcessing(true);
    
    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
        },
        redirect: 'if_required'
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred during payment",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: paymentType === 'gift' 
            ? "Gift subscription has been sent!" 
            : "Your subscription is now active!",
        });
        onSuccess?.();
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Plan Selection Step
  if (paymentStep === 'plan') {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Choose Your Plan</h2>
          <p className="text-muted-foreground">
            Select the perfect plan for your reading and writing needs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card 
              key={plan.id} 
              className={`relative cursor-pointer transition-all ${
                selectedPlan?.id === plan.id 
                  ? 'ring-2 ring-primary shadow-lg' 
                  : 'hover:shadow-md'
              } ${plan.popular ? 'border-primary' : ''}`}
              onClick={() => setSelectedPlan(plan)}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              
              <CardHeader className="text-center">
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <div className="space-y-1">
                  <div className="text-3xl font-bold">
                    ${plan.price}
                    <span className="text-base font-normal text-muted-foreground">
                      /{plan.interval}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{plan.description}</p>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-center">
          <Button 
            onClick={() => setPaymentStep('details')}
            disabled={!selectedPlan}
            size="lg"
          >
            Continue with {selectedPlan?.name || 'Selected Plan'}
          </Button>
        </div>
      </div>
    );
  }

  // Payment Details Step
  if (paymentStep === 'details') {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-bold">Payment Details</h2>
          <p className="text-muted-foreground">
            Configure your {selectedPlan?.name} subscription
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Type
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button
                variant={paymentType === 'personal' ? 'default' : 'outline'}
                onClick={() => setPaymentType('personal')}
                className="h-auto p-4 flex flex-col items-center gap-2"
              >
                <CreditCard className="h-6 w-6" />
                <span>Personal</span>
              </Button>
              
              {allowGifting && (
                <Button
                  variant={paymentType === 'gift' ? 'default' : 'outline'}
                  onClick={() => setPaymentType('gift')}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                >
                  <Gift className="h-6 w-6" />
                  <span>Gift</span>
                </Button>
              )}
              
              {allowTeamPlans && (
                <Button
                  variant={paymentType === 'team' ? 'default' : 'outline'}
                  onClick={() => setPaymentType('team')}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                >
                  <Users className="h-6 w-6" />
                  <span>Team</span>
                </Button>
              )}
            </div>

            {paymentType === 'gift' && (
              <div className="space-y-4 p-4 bg-muted rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="gift-email">Recipient Email</Label>
                  <Input
                    id="gift-email"
                    type="email"
                    value={giftRecipientEmail}
                    onChange={(e) => setGiftRecipientEmail(e.target.value)}
                    placeholder="recipient@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gift-message">Gift Message (Optional)</Label>
                  <Input
                    id="gift-message"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Happy reading!"
                  />
                </div>
              </div>
            )}

            {paymentType === 'team' && (
              <div className="space-y-4 p-4 bg-muted rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="team-size">Team Size</Label>
                  <Select value={teamSize.toString()} onValueChange={(value) => setTeamSize(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[5, 10, 25, 50, 100].map((size) => (
                        <SelectItem key={size} value={size.toString()}>
                          {size} members
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Zap className="h-4 w-4" />
                    15% team discount automatically applied
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Coupon Code */}
        <Card>
          <CardHeader>
            <CardTitle>Coupon Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <Button onClick={applyCoupon} variant="outline">
                Apply
              </Button>
            </div>
            {appliedDiscount > 0 && (
              <div className="mt-2 text-sm text-green-600">
                {appliedDiscount}% discount applied!
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span>{selectedPlan?.name} ({paymentType})</span>
              <span>${selectedPlan?.price}</span>
            </div>
            
            {paymentType === 'team' && (
              <>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>× {teamSize} members</span>
                  <span>${selectedPlan?.price ? selectedPlan.price * teamSize : 0}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>Team discount (15%)</span>
                  <span>-${selectedPlan?.price ? Math.round(selectedPlan.price * teamSize * 0.15 * 100) / 100 : 0}</span>
                </div>
              </>
            )}
            
            {appliedDiscount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Coupon discount ({appliedDiscount}%)</span>
                <span>-${selectedPlan?.price ? Math.round(selectedPlan.price * appliedDiscount / 100 * 100) / 100 : 0}</span>
              </div>
            )}
            
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${calculateTotal()}</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button 
            variant="outline" 
            onClick={() => setPaymentStep('plan')}
            className="flex-1"
          >
            Back to Plans
          </Button>
          <Button 
            onClick={createPaymentIntent}
            className="flex-1"
          >
            Continue to Payment
          </Button>
        </div>
      </div>
    );
  }

  // Payment Step
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Complete Payment</h2>
        <p className="text-muted-foreground">
          Secure payment powered by Stripe
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePayment} className="space-y-4">
            <PaymentElement />
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="h-4 w-4" />
              <span>Your payment information is secure and encrypted</span>
            </div>

            <Separator />

            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total</span>
                <span className="font-bold">${calculateTotal()}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                {paymentType === 'gift' && 'Gift subscription will be sent to recipient'}
                {paymentType === 'team' && `Team plan for ${teamSize} members`}
                {paymentType === 'personal' && 'Personal subscription'}
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              size="lg"
              disabled={!stripe || isProcessing}
            >
              {isProcessing ? (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 animate-spin" />
                  Processing...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Pay ${calculateTotal()}
                </div>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button 
          variant="outline" 
          onClick={() => setPaymentStep('details')}
          className="flex-1"
        >
          Back
        </Button>
      </div>
    </div>
  );
}