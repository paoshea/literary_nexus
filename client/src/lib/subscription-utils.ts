// Subscription tier utilities for ACO system
// Updated to use shared foundation types from schema
import type { AuthenticatedUser } from '@shared/schema';

export type User = AuthenticatedUser;

export type SubscriptionTier = 'free' | 'reader' | 'author' | 'self_publisher' | 'publisher' | 'platform_owner';

// AI Credit System - Core FREE.md Strategy
export interface AICredits {
  daily: number;
  monthly: number;
  used: number;
  resetDate: string;
}

export interface TierQuotas {
  aiCreditsDaily: number;
  aiCreditsMonthly: number;
  bookCreations: number;
  collaborativeProjects: number;
  aiPersonalities: number;
  voiceAISessions: number;
  workflowAutomations: number;
  contentExports: number;
}

export const TIER_HIERARCHY: Record<SubscriptionTier, number> = {
  free: 0,
  reader: 1,
  author: 2,
  self_publisher: 3,
  publisher: 4,
  platform_owner: 5
};

export const TIER_NAMES: Record<SubscriptionTier, string> = {
  free: 'Free',
  reader: 'Reader',
  author: 'Author',
  self_publisher: 'Self-Publisher',
  publisher: 'Publisher',
  platform_owner: 'Platform Owner'
};

export const TIER_COLORS: Record<SubscriptionTier, {
  primary: string;
  light: string;
  dark: string;
  accent: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
}> = {
  free: {
    primary: '#6B7280',
    light: '#F3F4F6',
    dark: '#374151',
    accent: '#9CA3AF',
    textClass: 'text-gray-500',
    bgClass: 'bg-gray-100',
    borderClass: 'border-gray-300'
  },
  reader: {
    primary: '#3B82F6',
    light: '#DBEAFE',
    dark: '#1D4ED8',
    accent: '#60A5FA',
    textClass: 'text-blue-500',
    bgClass: 'bg-blue-100',
    borderClass: 'border-blue-300'
  },
  author: {
    primary: '#10B981',
    light: '#D1FAE5',
    dark: '#047857',
    accent: '#34D399',
    textClass: 'text-emerald-500',
    bgClass: 'bg-emerald-100',
    borderClass: 'border-emerald-300'
  },
  self_publisher: {
    primary: '#F59E0B',
    light: '#FEF3C7',
    dark: '#D97706',
    accent: '#FBBF24',
    textClass: 'text-amber-500',
    bgClass: 'bg-amber-100',
    borderClass: 'border-amber-300'
  },
  publisher: {
    primary: '#8B5CF6',
    light: '#EDE9FE',
    dark: '#7C3AED',
    accent: '#A78BFA',
    textClass: 'text-violet-500',
    bgClass: 'bg-violet-100',
    borderClass: 'border-violet-300'
  },
  platform_owner: {
    primary: '#DC2626',
    light: '#FEE2E2',
    dark: '#991B1B',
    accent: '#F87171',
    textClass: 'text-red-600',
    bgClass: 'bg-red-100',
    borderClass: 'border-red-300'
  }
};

export const TIER_ICONS: Record<SubscriptionTier, string> = {
  free: '🌱',
  reader: '📚',
  author: '✍️',
  self_publisher: '💼',
  publisher: '👑',
  platform_owner: '⚡'
};

export const TIER_MESSAGES: Record<SubscriptionTier, {
  title: string;
  subtitle: string;
  appreciation: string;
}> = {
  free: {
    title: 'Free Explorer',
    subtitle: 'Starting your journey',
    appreciation: 'Welcome to BookBridge! Explore and discover amazing content.'
  },
  reader: {
    title: 'Reader Enthusiast',
    subtitle: 'Enhanced reading experience',
    appreciation: 'Thank you for being a dedicated reader! Enjoy unlimited access.'
  },
  author: {
    title: 'Creative Author',
    subtitle: 'Full writing toolkit',
    appreciation: 'Keep creating amazing content! Your creativity drives our platform.'
  },
  self_publisher: {
    title: 'Self-Publishing Pro',
    subtitle: 'Business & monetization tools',
    appreciation: 'You\'re building something great! Success through independence.'
  },
  publisher: {
    title: 'Enterprise Publisher',
    subtitle: 'Complete business solution',
    appreciation: 'Leading the industry forward! Premium tools for premium results.'
  },
  platform_owner: {
    title: 'Platform Owner',
    subtitle: 'Full system control',
    appreciation: 'You own and control the entire BookBridge platform.'
  }
};

// FREE.md Strategy - Updated Pricing Model
export const TIER_PRICES: Record<SubscriptionTier, string> = {
  free: 'Always Free',
  reader: '$4.99/month',
  author: '$12.99/month', 
  self_publisher: '$24.99/month',
  publisher: '$49.99/month',
  platform_owner: 'Admin Access'
};

// Family Plan Pricing (FREE.md Strategy)
export const FAMILY_PLAN_PRICING = {
  name: 'BookBridge Home',
  price: '$19.99/month',
  users: 'Up to 6 family members',
  description: 'Netflix for Books + Family AI Tutor'
};

// Premium Plan Pricing (FREE.md Strategy) 
export const PREMIUM_PLAN_PRICING = {
  name: 'BookBridge Max',
  price: '$39.99/month',
  description: 'Your Personal AI Writing & Publishing Studio',
  features: ['Unlimited AI Interactions', 'AI Book Generation', 'Market Intelligence AI']
};

// Money-Back Guarantee Policy
export const REFUND_POLICY = {
  period: 30, // days
  description: '30-day money-back guarantee on all paid plans',
  cancellation: 'Cancel anytime'
};

// FREE Tier Strategy - AI Credit System & Quotas
export const TIER_QUOTAS: Record<SubscriptionTier, TierQuotas> = {
  free: {
    aiCreditsDaily: 3,
    aiCreditsMonthly: 100,
    bookCreations: 1,
    collaborativeProjects: 0, // Read-only access
    aiPersonalities: 6, // Meet 6 AI specialists (limited interactions)
    voiceAISessions: 3, // Daily voice AI sessions
    workflowAutomations: 0, // Preview only
    contentExports: 0 // No exports
  },
  reader: {
    aiCreditsDaily: 10,
    aiCreditsMonthly: 300,
    bookCreations: 3,
    collaborativeProjects: 1,
    aiPersonalities: 6,
    voiceAISessions: 10,
    workflowAutomations: 2,
    contentExports: 5
  },
  author: {
    aiCreditsDaily: 25,
    aiCreditsMonthly: 750,
    bookCreations: 10,
    collaborativeProjects: 5,
    aiPersonalities: 12,
    voiceAISessions: 25,
    workflowAutomations: 10,
    contentExports: 20
  },
  self_publisher: {
    aiCreditsDaily: 50,
    aiCreditsMonthly: 1500,
    bookCreations: 25,
    collaborativeProjects: 15,
    aiPersonalities: 18,
    voiceAISessions: 50,
    workflowAutomations: 25,
    contentExports: 50
  },
  publisher: {
    aiCreditsDaily: 100,
    aiCreditsMonthly: 3000,
    bookCreations: 100,
    collaborativeProjects: 50,
    aiPersonalities: 24,
    voiceAISessions: 100,
    workflowAutomations: 100,
    contentExports: 200
  },
  platform_owner: {
    aiCreditsDaily: -1, // Unlimited
    aiCreditsMonthly: -1, // Unlimited
    bookCreations: -1,
    collaborativeProjects: -1,
    aiPersonalities: -1,
    voiceAISessions: -1,
    workflowAutomations: -1,
    contentExports: -1
  }
};

// Complete tier information for components
export const TIER_INFO: Record<SubscriptionTier, {
  name: string;
  price: string;
  level: number;
  features: string[];
  description: string;
}> = {
  free: {
    name: 'BookBridge Discover',
    price: 'Always Free',
    level: 0,
    features: [
      '🤖 3 Daily AI Conversations',
      '📚 Public Book Clubs Access',
      '🎯 Basic Reading Goals',
      '🗣️ 3 Voice AI Sessions Daily',
      '✨ 6 AI Personality Previews',
      '📊 Basic Reading Analytics',
      '📖 1 Personal Quote Collection',
      '🎓 AI Reading Companion'
    ],
    description: 'Starting your journey'
  },
  reader: {
    name: 'Reader Pro',
    price: '$4.99/month',
    level: 1,
    features: [
      '💬 10 Daily AI Conversations',
      '📚 Unlimited Book Clubs',
      '🏆 Advanced Achievements', 
      '📱 Enhanced Mobile Reader',
      '🤝 1 Collaborative Project',
      '🎙️ 10 Voice AI Sessions'
    ],
    description: 'Enhanced reading experience'
  },
  author: {
    name: 'Author',
    price: '$12.99/month',
    level: 2,
    features: ['Writing tools', 'AI assistant', 'Photo stories', 'Writing analytics'],
    description: 'Full writing toolkit'
  },
  self_publisher: {
    name: 'Self-Publisher',
    price: '$24.99/month',
    level: 3,
    features: ['Publishing marketplace', 'Sales analytics', 'Real-time data', 'Business tools'],
    description: 'Business & monetization tools'
  },
  publisher: {
    name: 'Publisher',
    price: '$49.99/month',
    level: 4,
    features: ['Enterprise tools', 'Team management', 'Advanced analytics', 'White-label options'],
    description: 'Complete business solution'
  },
  platform_owner: {
    name: 'Platform Owner',
    price: 'Admin Access',
    level: 5,
    features: ['Full platform access', 'Admin controls', 'All features unlocked'],
    description: 'Full system control'
  }
};

// Feature access requirements - Updated for synchronized navigation structure
export const FEATURE_ACCESS: Record<string, SubscriptionTier> = {
  // 1. Home Section (1 item)
  '/': 'free',
  
  // 2. Reading Section (3 items)
  '/reader-dashboard': 'reader',
  '/books': 'free', // Basic access, unlimited at reader tier
  '/reader-gamification': 'reader',
  
  // 3. Writing Section (9 items) 
  '/writer-dashboard': 'author',
  '/author-dashboard': 'author',
  '/create-book': 'author',
  '/author-books': 'author',
  '/quote-books': 'free', // Basic access, enhanced at author tier
  '/photo-stories': 'author',
  '/writing-goals': 'author',
  '/writing-challenges': 'author',
  '/bullet-journal': 'author',
  
  // 4. Tools Section (8 items)
  '/ai-assistant': 'author',
  '/reading-timer': 'author', // Session Timer
  '/tag-recommendations': 'author', // Tag Discovery
  '/mobile-reader': 'reader',
  '/multimedia-tools': 'author',
  '/custom-reporting-dashboard': 'self_publisher',
  '/data-export-center': 'self_publisher',
  
  // 5. Self-Publishing Section (3 items)
  '/self-publishing-marketplace': 'self_publisher',
  '/book-submission': 'self_publisher',
  '/docs/features/completed/monetization/SELF_PUBLISHER.md': 'free',
  
  // 6. Publishing Section (4 items)
  '/enhanced-publisher-dashboard': 'publisher',
  '/publisher-organizations': 'publisher',
  '/payment-management': 'publisher',
  '/docs/features/completed/monetization/PUBLISHER.md': 'free',
  
  // 7. Analytics Section (11 items)
  '/achievements': 'reader',
  '/reading-stats': 'reader',
  '/writing-analytics': 'author',
  '/revenue-analytics': 'self_publisher', // Self-Publisher Revenue
  '/publisher-dashboard': 'publisher', // Publisher Analytics
  '/tag-management': 'free', // Tag Management - accessible by all tiers
  '/tag-analysis': 'self_publisher',
  '/real-time-analytics': 'self_publisher',
  '/predictive-analytics': 'self_publisher',
  '/collaboration-analytics': 'publisher',
  '/reports': 'self_publisher', // Reports section
  '/prediction-reports': 'self_publisher', // Prediction Reports
  
  // 8. Community Section (8 items)
  '/collaboration-hub': 'reader',
  '/community': 'reader', // Collaborative Collections
  '/community-forum': 'free', // Forum (read-only for free)
  '/book-clubs': 'reader',
  '/live-sessions': 'reader',
  '/collaboration-rewards': 'reader',
  '/book-collaboration': 'reader', // Multi Author Coordination
  
  // 9. VIP Lounge Section (4 items) - Platform Owner Exclusive
  '/vip-lounge': 'platform_owner',
  '/nexus-one/select-traits': 'platform_owner', // Nexus-One Character Builder
  '/email-broadcast': 'platform_owner',
  '/user-management': 'platform_owner',
  
  // 10. Account Section (6 items)
  '/profile-settings': 'free', // Profile page
  '/theme-settings': 'free', // Preferences
  '/author-notification-settings': 'author',
  '/platform-settings': 'platform_owner',
  '/platform-owner-analytics': 'platform_owner', // Platform Analytics
  '/founding-members': 'platform_owner',
  
  // Documentation - Universal Access (consolidated)
  '/docs/READER.md': 'free',
  '/docs/AUTHOR.md': 'free',
  '/docs/COMMUNITY.md': 'free'
};

export function getUserTier(user: User | null | undefined): SubscriptionTier {
  if (!user) return 'free';
  
  // Platform Owner check from database platform_role field
  if (user.platformRole === 'platform_owner') {
    return 'platform_owner';
  }
  
  // Legacy email-based Platform Owner check
  if (user.email === 'philip.a.oshea@gmail.com') return 'platform_owner';
  
  // Founding Member override (only if not platform owner)
  if ((user.isFoundingAuthor || user.isFoundingReader) && user.lifetimeMembership) {
    return 'publisher'; // Founding members get publisher-level access
  }
  
  // Map subscription tier string to enum
  switch (user.subscriptionTier) {
    case 'platform_owner': return 'platform_owner';
    case 'publisher': return 'publisher';
    case 'self_publisher': return 'self_publisher';
    case 'author': return 'author';
    case 'reader': return 'reader';
    default: return 'free';
  }
}

export function hasAccess(user: User | null, featurePath: string): boolean {
  const userTier = getUserTier(user);
  const requiredTier = FEATURE_ACCESS[featurePath];
  
  if (!requiredTier) return true; // No restriction
  
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

export function getUpgradeInfo(featurePath: string): { tier: SubscriptionTier; name: string; price: string } | null {
  const requiredTier = FEATURE_ACCESS[featurePath];
  if (!requiredTier) return null;
  
  return {
    tier: requiredTier,
    name: TIER_NAMES[requiredTier],
    price: TIER_PRICES[requiredTier]
  };
}

export function isLocked(user: User | null, featurePath: string): boolean {
  return !hasAccess(user, featurePath);
}

// Legacy function name for backward compatibility
export function hasAccessToTier(user: User | null, requiredTier: SubscriptionTier): boolean {
  const userTier = getUserTier(user);
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

// Get the next tier for upgrade prompts
export function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  const currentLevel = TIER_HIERARCHY[currentTier];
  const tierEntries = Object.entries(TIER_HIERARCHY);
  const nextTierEntry = tierEntries.find(([_, level]) => level === currentLevel + 1);
  return nextTierEntry ? nextTierEntry[0] as SubscriptionTier : null;
}

// AI Credit System - FREE.md Implementation
export function getTierQuotas(tier: SubscriptionTier): TierQuotas {
  return TIER_QUOTAS[tier];
}

export function hasAICredits(user: User | null, creditsNeeded: number = 1): boolean {
  if (!user) return false;
  const tier = getUserTier(user);
  const quotas = getTierQuotas(tier);
  
  // Platform owner has unlimited credits
  if (quotas.aiCreditsDaily === -1) return true;
  
  // For now, check daily limit (would integrate with usage tracking system)
  return quotas.aiCreditsDaily >= creditsNeeded;
}

export function getAICreditsRemaining(user: User | null): { daily: number, monthly: number } {
  if (!user) return { daily: 0, monthly: 0 };
  const tier = getUserTier(user);
  const quotas = getTierQuotas(tier);
  
  if (quotas.aiCreditsDaily === -1) {
    return { daily: -1, monthly: -1 }; // Unlimited
  }
  
  // This would integrate with actual usage tracking
  // For now, return the quota limits
  return { 
    daily: quotas.aiCreditsDaily, 
    monthly: quotas.aiCreditsMonthly 
  };
}

export function getUpgradePressureMessage(feature: string, currentTier: SubscriptionTier): string | null {
  const nextTier = getNextTier(currentTier);
  if (!nextTier) return null;
  
  const messages: Record<string, string> = {
    'ai_credits': `✨ This analysis would be deeper with ${TIER_NAMES[nextTier]} AI capabilities...`,
    'collaboration': `🤝 Upgrade to ${TIER_NAMES[nextTier]} to edit this collaborative work...`,
    'analytics': `📊 Your full analytics are available in ${TIER_NAMES[nextTier]} tier...`,
    'export': `📤 Export your work with ${TIER_NAMES[nextTier]} upgrade...`,
    'voice_ai': `🎙️ Unlock unlimited voice AI sessions with ${TIER_NAMES[nextTier]}...`,
    'workflows': `⚡ Automate your process with ${TIER_NAMES[nextTier]} workflows...`
  };
  
  return messages[feature] || `🚀 Upgrade to ${TIER_NAMES[nextTier]} for enhanced features!`;
}

// Conversion Optimization Messages
export function getConversionMessage(userTier: SubscriptionTier, engagementLevel: 'low' | 'medium' | 'high'): string {
  const conversions: Record<SubscriptionTier, Record<string, string>> = {
    free: {
      low: "🌟 You're learning so much! Ready for unlimited AI conversations?",
      medium: "📚 Love reading with AI? Upgrade for unlimited daily interactions!",
      high: "🚀 You're a power user! Time for unlimited AI and advanced features?"
    },
    reader: {
      low: "✍️ Ready to start writing? Author tier unlocks AI writing assistant!",
      medium: "📖 Your reading insights are amazing! Try creating content with Author tools!",
      high: "🎯 You're ready for the next level! Author tier has everything you need!"
    },
    author: {
      low: "💼 Ready to monetize your writing? Self-Publisher tier unlocks revenue features!",
      medium: "📊 Your writing is improving! Self-Publisher analytics will boost your success!",
      high: "💰 Time to earn from your talent! Self-Publisher tier is perfect for you!"
    },
    self_publisher: {
      low: "👑 Your success is growing! Publisher tier offers enterprise-level tools!",
      medium: "🏢 Ready for team collaboration? Publisher tier unlocks organizational features!",
      high: "⚡ You're succeeding! Publisher tier will scale your business further!"
    },
    publisher: {
      low: "",
      medium: "",
      high: ""
    },
    platform_owner: {
      low: "",
      medium: "",
      high: ""
    }
  };
  
  return conversions[userTier][engagementLevel] || "";
}