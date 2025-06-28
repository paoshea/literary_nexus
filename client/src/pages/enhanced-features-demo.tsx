import { useState } from "react";
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AdvancedPaymentFlow } from "@/components/advanced-payment-flow";
import { CommunityEngagement } from "@/components/community-engagement";
import { 
  CreditCard, 
  Users, 
  Gift, 
  Shield, 
  MessageSquare, 
  Trophy,
  BookOpen,
  Star,
  Zap,
  Check,
  DollarSign,
  Heart
} from "lucide-react";

// Initialize Stripe
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_example');

const samplePlans = [
  {
    id: 'reader-basic',
    name: 'Reader Basic',
    price: 9.99,
    interval: 'month' as const,
    description: 'Perfect for casual readers',
    stripePriceId: 'price_reader_basic',
    features: [
      'Access to 1000+ books',
      'Basic AI reading assistance',
      '5 community posts per month',
      'Standard support'
    ]
  },
  {
    id: 'reader-premium',
    name: 'Reader Premium',
    price: 19.99,
    interval: 'month' as const,
    description: 'For avid readers who want more',
    stripePriceId: 'price_reader_premium',
    popular: true,
    features: [
      'Unlimited book access',
      'Advanced AI analysis & insights',
      'Unlimited community participation',
      'Book club access',
      'Author Q&A sessions',
      'Priority support'
    ]
  },
  {
    id: 'author-pro',
    name: 'Author Professional',
    price: 49.99,
    interval: 'month' as const,
    description: 'Complete author toolkit',
    stripePriceId: 'price_author_pro',
    features: [
      'Self-publishing platform',
      'Advanced AI writing assistant',
      'Reader analytics & insights',
      'Community management tools',
      'Live session hosting',
      'Revenue sharing opportunities',
      'Premium support'
    ]
  }
];

export default function EnhancedFeaturesDemo() {
  const [activeDemo, setActiveDemo] = useState('overview');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-indigo-50 relative">
      {/* Glassmorphic Background Layer */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-100/30 to-purple-100/30 backdrop-blur-sm pointer-events-none" />
      
      <div className="max-w-7xl mx-auto p-6 space-y-8 relative z-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Enhanced Platform Features</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience our advanced payment processing and vibrant community engagement tools 
            that transform how readers and authors connect and transact.
          </p>
        </div>

        {/* Feature Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="glass-card border-2 border-blue-200/50 bg-blue-50/30 backdrop-blur-md shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <CreditCard className="h-6 w-6" />
                Advanced Payment Processing
              </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Sophisticated payment flows with support for subscriptions, gifting, team plans, and flexible pricing options.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Gift className="h-4 w-4 text-blue-600" />
                <span>Gift Subscriptions</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-blue-600" />
                <span>Team Plans</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Shield className="h-4 w-4 text-blue-600" />
                <span>Secure Processing</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Zap className="h-4 w-4 text-blue-600" />
                <span>Dynamic Discounts</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-2 border-green-200/50 bg-green-50/30 backdrop-blur-md shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <MessageSquare className="h-6 w-6" />
              Community Engagement Hub
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Rich community features that foster meaningful connections between readers and authors through discussions and collaboration.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <BookOpen className="h-4 w-4 text-green-600" />
                <span>Book Clubs</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Trophy className="h-4 w-4 text-green-600" />
                <span>Leaderboards</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Star className="h-4 w-4 text-green-600" />
                <span>Reviews & Ratings</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Heart className="h-4 w-4 text-green-600" />
                <span>Social Features</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Demo Tabs */}
      <Tabs value={activeDemo} onValueChange={setActiveDemo} className="space-y-6">
        <TabsList className="glass-card grid w-full grid-cols-1 sm:grid-cols-3 gap-1 bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
          <TabsTrigger value="overview" className="glass-button text-sm sm:text-base px-3 py-2 data-[state=active]:bg-white/30 data-[state=active]:backdrop-blur-md font-semibold text-gray-700 data-[state=active]:text-gray-900">
            <span className="hidden sm:inline font-semibold">Feature Overview</span>
            <span className="sm:hidden font-semibold">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="payments" className="glass-button text-sm sm:text-base px-3 py-2 data-[state=active]:bg-white/30 data-[state=active]:backdrop-blur-md font-semibold text-gray-700 data-[state=active]:text-gray-900">
            <span className="hidden sm:inline font-semibold">Payment Processing</span>
            <span className="sm:hidden font-semibold">Payments</span>
          </TabsTrigger>
          <TabsTrigger value="community" className="glass-button text-sm sm:text-base px-3 py-2 data-[state=active]:bg-white/30 data-[state=active]:backdrop-blur-md font-semibold text-gray-700 data-[state=active]:text-gray-900">
            <span className="hidden sm:inline font-semibold">Community Platform</span>
            <span className="sm:hidden font-semibold">Community</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Key Benefits */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="glass-card bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" />
                  Revenue Optimization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Multiple subscription tiers with flexible pricing</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Team discounts and bulk pricing options</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Gift subscriptions to expand user base</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Coupon system for promotional campaigns</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  User Engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Interactive discussion forums by topic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Book clubs with scheduled meetings</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Gamification through points and badges</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Direct author-reader communication</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  Platform Reliability
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Secure payment processing via Stripe</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Real-time community moderation tools</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Scalable infrastructure for growth</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>Comprehensive analytics and insights</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Feature Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Platform Capabilities Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Feature</th>
                      <th className="text-center p-2">Basic Platforms</th>
                      <th className="text-center p-2">BookBridge Enhanced</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2">
                    <tr className="border-b">
                      <td className="p-2 font-medium">Payment Processing</td>
                      <td className="p-2 text-center">Basic subscriptions</td>
                      <td className="p-2 text-center">
                        <Badge variant="default">Advanced multi-tier system</Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Community Features</td>
                      <td className="p-2 text-center">Simple comments</td>
                      <td className="p-2 text-center">
                        <Badge variant="default">Rich discussion platform</Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Reader Engagement</td>
                      <td className="p-2 text-center">Static content</td>
                      <td className="p-2 text-center">
                        <Badge variant="default">Interactive experiences</Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Author Tools</td>
                      <td className="p-2 text-center">Basic publishing</td>
                      <td className="p-2 text-center">
                        <Badge variant="default">Comprehensive toolkit</Badge>
                      </td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-2 font-medium">Analytics</td>
                      <td className="p-2 text-center">Basic metrics</td>
                      <td className="p-2 text-center">
                        <Badge variant="default">Advanced insights</Badge>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Call to Action */}
          <div className="text-center space-y-4 py-8">
            <h3 className="text-2xl font-semibold">Ready to Experience These Features?</h3>
            <p className="text-muted-foreground">
              Explore our advanced payment processing and community engagement tools in the tabs above.
            </p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => setActiveDemo('payments')} size="lg">
                Try Payment Demo
              </Button>
              <Button onClick={() => setActiveDemo('community')} variant="outline" size="lg">
                Explore Community
              </Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold">Advanced Payment Processing</h2>
            <p className="text-muted-foreground">
              Experience our sophisticated payment flow with multiple subscription options, gifting capabilities, and team plans.
            </p>
          </div>

          <Elements stripe={stripePromise}>
            <AdvancedPaymentFlow 
              plans={samplePlans}
              allowGifting={true}
              allowTeamPlans={true}
              onSuccess={() => {
                console.log('Payment successful!');
              }}
            />
          </Elements>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <div className="text-center space-y-2 mb-8">
            <h2 className="text-2xl font-bold">Community Engagement Platform</h2>
            <p className="text-muted-foreground">
              Discover how our community features foster meaningful connections between readers and authors.
            </p>
          </div>

          <CommunityEngagement />
        </TabsContent>
      </Tabs>
      </div>
    </div>
  );
}