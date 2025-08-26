// Subscription tier utilities for ACO system
export interface User {
  id: string;
  email: string;
  subscriptionTier?: string;
  isFoundingAuthor?: boolean;
  isFoundingReader?: boolean;
  lifetimeMembership?: boolean;
  foundingMemberNumber?: number;
}

export type SubscriptionTier = 'free' | 'reader' | 'author' | 'self_publisher' | 'publisher' | 'platform_owner';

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

export const TIER_PRICES: Record<SubscriptionTier, string> = {
  free: '$0/month',
  reader: '$4.99/month',
  author: '$12.99/month',
  self_publisher: '$24.99/month',
  publisher: '$49.99/month',
  platform_owner: 'Admin Access'
};

// Complete tier information for components
export const TIER_INFO: Record<SubscriptionTier, {
  name: string;
  price: string;
  level: number;
  features: string[];
}> = {
  free: {
    name: 'Free',
    price: '$0/month',
    level: 0,
    features: ['Basic reading', 'Community forum', '1 quote book', 'Limited book access']
  },
  reader: {
    name: 'Reader',
    price: '$4.99/month',
    level: 1,
    features: ['Unlimited reading', 'Book clubs', 'Reading achievements', 'Mobile reader']
  },
  author: {
    name: 'Author',
    price: '$12.99/month',
    level: 2,
    features: ['Writing tools', 'AI assistant', 'Photo stories', 'Writing analytics']
  },
  self_publisher: {
    name: 'Self-Publisher',
    price: '$24.99/month',
    level: 3,
    features: ['Publishing marketplace', 'Sales analytics', 'Real-time data', 'Business tools']
  },
  publisher: {
    name: 'Publisher',
    price: '$49.99/month',
    level: 4,
    features: ['Enterprise tools', 'Team management', 'Advanced analytics', 'White-label options']
  },
  platform_owner: {
    name: 'Platform Owner',
    price: 'Admin Access',
    level: 5,
    features: ['Full platform access', 'Admin controls', 'All features unlocked']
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

export function getUserTier(user: User | null): SubscriptionTier {
  if (!user) return 'free';
  
  // Platform Owner check from database platform_role field
  if ((user as any).platformRole === 'platform_owner' || (user as any).platform_role === 'platform_owner') {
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