import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Sparkles, Crown, Zap } from "lucide-react";
import { TIER_INFO, TIER_PRICES } from "@/lib/subscription-utils";

const FEATURE_COMPARISON = [
  {
    category: "AI Features",
    features: [
      { name: "Daily AI Conversations", free: "3", reader: "10", author: "25", self_publisher: "50", publisher: "100" },
      { name: "AI Reading Companion", free: true, reader: true, author: true, self_publisher: true, publisher: true },
      { name: "AI Personalities", free: "6 (Preview)", reader: "6 (Full)", author: "12", self_publisher: "18", publisher: "24" },
      { name: "Voice AI Sessions (Daily)", free: "3", reader: "10", author: "25", self_publisher: "50", publisher: "100" },
      { name: "Advanced AI Analysis", free: false, reader: false, author: true, self_publisher: true, publisher: true },
    ]
  },
  {
    category: "Community & Reading",
    features: [
      { name: "Public Book Clubs", free: true, reader: true, author: true, self_publisher: true, publisher: true },
      { name: "Private Book Clubs", free: false, reader: "3", author: "10", self_publisher: "25", publisher: "Unlimited" },
      { name: "Reading Challenges", free: true, reader: true, author: true, self_publisher: true, publisher: true },
      { name: "Collaborative Projects", free: "View Only", reader: "1", author: "5", self_publisher: "15", publisher: "50" },
    ]
  },
  {
    category: "Content Creation",
    features: [
      { name: "Book/Story Creation", free: "1", reader: "3", author: "10", self_publisher: "25", publisher: "100" },
      { name: "Photo Stories", free: false, reader: false, author: true, self_publisher: true, publisher: true },
      { name: "Advanced Editor", free: false, reader: false, author: true, self_publisher: true, publisher: true },
      { name: "Content Export", free: false, reader: "5/month", author: "20/month", self_publisher: "50/month", publisher: "200/month" },
    ]
  },
  {
    category: "Analytics & Business",
    features: [
      { name: "Basic Reading Stats", free: true, reader: true, author: true, self_publisher: true, publisher: true },
      { name: "Advanced Analytics", free: false, reader: true, author: true, self_publisher: true, publisher: true },
      { name: "Predictive Analytics (PAM)", free: false, reader: false, author: true, self_publisher: true, publisher: true },
      { name: "Publishing Marketplace", free: false, reader: false, author: false, self_publisher: true, publisher: true },
      { name: "Custom Reporting", free: false, reader: false, author: false, self_publisher: false, publisher: true },
    ]
  },
  {
    category: "Support & Access",
    features: [
      { name: "Email Support", free: "Community", reader: "Email", author: "Priority Email", self_publisher: "Priority", publisher: "Dedicated" },
      { name: "API Access", free: false, reader: false, author: false, self_publisher: "Limited", publisher: "Full" },
      { name: "White-label Options", free: false, reader: false, author: false, self_publisher: false, publisher: true },
    ]
  }
];

export default function SubscriptionComparison() {
  const tiers = ['free', 'reader', 'author', 'self_publisher', 'publisher'] as const;

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4" data-testid="text-page-title">
          Choose Your Perfect Plan
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          From free AI-powered reading to professional publishing tools - find the plan that grows with you
        </p>
        <div className="mt-4 flex items-center justify-center gap-2">
          <Badge variant="secondary" className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300">
            <Check className="h-3 w-3 mr-1" />
            30-Day Money-Back Guarantee
          </Badge>
          <Badge variant="secondary" className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
            <Sparkles className="h-3 w-3 mr-1" />
            Cancel Anytime
          </Badge>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
        {tiers.map((tier) => {
          const info = TIER_INFO[tier];
          const isPopular = tier === 'reader';
          const isPremium = tier === 'author';

          return (
            <Card 
              key={tier}
              className={`p-6 relative ${
                isPopular ? 'border-2 border-blue-500 dark:border-blue-400 shadow-lg' : ''
              } ${
                isPremium ? 'border-2 border-purple-500 dark:border-purple-400' : ''
              }`}
              data-testid={`card-plan-${tier}`}
            >
              {isPopular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-white">
                  Most Popular
                </Badge>
              )}
              {isPremium && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-purple-500 text-white">
                  <Crown className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              )}

              <div className="text-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {info.name}
                </h3>
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {TIER_PRICES[tier]}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Level {info.level}
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {info.features.slice(0, 4).map((feature, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 dark:text-gray-200">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                asChild
                variant={tier === 'free' ? 'outline' : 'default'}
                className={`w-full ${isPopular ? 'bg-blue-600 hover:bg-blue-700' : ''} ${isPremium ? 'bg-purple-600 hover:bg-purple-700' : ''}`}
                data-testid={`button-select-${tier}`}
              >
                <a href={tier === 'free' ? '/register' : '/pricing'}>
                  {tier === 'free' ? 'Get Started Free' : 'Upgrade Now'}
                </a>
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Detailed Feature Comparison Table */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          Complete Feature Comparison
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-white">
                  Feature
                </th>
                {tiers.map((tier) => (
                  <th key={tier} className="text-center py-4 px-4 font-semibold text-gray-900 dark:text-white">
                    {TIER_INFO[tier].name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURE_COMPARISON.map((category, categoryIndex) => (
                <>
                  <tr key={`category-${categoryIndex}`} className="bg-gray-50 dark:bg-gray-800/50">
                    <td colSpan={6} className="py-3 px-4 font-semibold text-gray-900 dark:text-white">
                      {category.category}
                    </td>
                  </tr>
                  {category.features.map((feature, featureIndex) => (
                    <tr 
                      key={`feature-${categoryIndex}-${featureIndex}`}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/30"
                    >
                      <td className="py-3 px-4 text-gray-700 dark:text-gray-200">
                        {feature.name}
                      </td>
                      {tiers.map((tier) => {
                        const value = feature[tier];
                        return (
                          <td key={tier} className="py-3 px-4 text-center">
                            {typeof value === 'boolean' ? (
                              value ? (
                                <Check className="h-5 w-5 text-green-600 dark:text-green-400 mx-auto" />
                              ) : (
                                <X className="h-5 w-5 text-gray-400 dark:text-gray-600 mx-auto" />
                              )
                            ) : (
                              <span className="text-gray-700 dark:text-gray-200">{value}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* FAQ Section */}
      <div className="mt-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          Still Have Questions?
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          We're here to help you choose the right plan for your needs.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Button variant="outline" asChild data-testid="button-view-faq">
            <a href="/help">View FAQ</a>
          </Button>
          <Button asChild data-testid="button-contact-support">
            <a href="/contact">Contact Support</a>
          </Button>
        </div>
      </div>
    </div>
  );
}
