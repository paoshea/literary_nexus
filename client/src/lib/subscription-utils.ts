/**
 * Subscription tier utility functions for feature access control
 */

export type SubscriptionTier = 'free' | 'reader' | 'author' | 'self_publisher' | 'publisher';

export interface TierInfo {
  name: string;
  price: number;
  description: string;
  features: string[];
}

export const TIER_HIERARCHY: Record<SubscriptionTier, number> = {
  free: 0,
  reader: 1,
  author: 2,
  self_publisher: 3,
  publisher: 4,
};

export const TIER_INFO: Record<SubscriptionTier, TierInfo> = {
  free: {
    name: 'Free',
    price: 0,
    description: 'Perfect for exploring the platform',
    features: [
      'Basic profile creation',
      'Browse 10 books/month',
      'Join up to 2 book clubs',
      'Community Forum (read-only)',
      '1 quote book (max 25 quotes)',
      'Mobile reading (1 hour/day)',
    ],
  },
  reader: {
    name: 'Reader',
    price: 4.99,
    description: 'Enhanced reading experience',
    features: [
      'All Free features',
      'Unlimited book browsing',
      'Advanced reading interface',
      'Reading progress tracking',
      'Unlimited book clubs',
      'Offline reading (5 books)',
      'Collaborative quote books',
    ],
  },
  author: {
    name: 'Author',
    price: 12.99,
    description: 'For creative writers and content creators',
    features: [
      'All Reader features',
      'Complete writing workspace',
      'AI Writing Assistant (basic)',
      'Unlimited books creation',
      'Photo story creation',
      'Writing session timer',
      'Author achievement system',
      'Content generation (500 words/month)',
    ],
  },
  self_publisher: {
    name: 'Self-Publisher',
    price: 24.99,
    description: 'For independent authors ready to publish',
    features: [
      'All Author features',
      'Self-Publishing Marketplace',
      'Unlimited book publishing',
      'Advanced AI content generation (2,000 words/month)',
      'Multi-AI provider access',
      'Book sales analytics',
      'Author verification badge',
      'Marketing tools',
      'Live reader sessions',
    ],
  },
  publisher: {
    name: 'Publisher',
    price: 49.99,
    description: 'For publishing organizations and teams',
    features: [
      'All Self-Publisher features',
      'Organization management',
      'White-label solutions',
      'Advanced analytics dashboard',
      'Team management (10 members)',
      'Custom branding',
      'API access',
      'Dedicated account management',
    ],
  },
};

/**
 * Check if user has access to a specific tier
 */
export function hasAccessToTier(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
}

/**
 * Check if user can access a specific feature
 */
export function canAccessFeature(
  userTier: SubscriptionTier,
  requiredTier: SubscriptionTier,
  isFoundingMember?: boolean,
  lifetimeMembership?: boolean,
  isPlatformOwner?: boolean,
  path?: string
): boolean {
  // Platform Owner exclusive features (admin-only)
  const platformOwnerOnlyFeatures = [
    '/platform-settings',
    '/platform-owner-analytics', 
    '/founding-members'
  ];
  
  // Platform Owner exclusive access
  if (path && platformOwnerOnlyFeatures.includes(path)) {
    return isPlatformOwner === true;
  }
  
  // Founding members with lifetime membership have access to all non-admin features
  if (isFoundingMember && lifetimeMembership) {
    return true;
  }
  
  return hasAccessToTier(userTier, requiredTier);
}

/**
 * Get the next tier for upgrade prompts
 */
export function getNextTier(currentTier: SubscriptionTier): SubscriptionTier | null {
  const tierOrder: SubscriptionTier[] = ['free', 'reader', 'author', 'self_publisher', 'publisher'];
  const currentIndex = tierOrder.indexOf(currentTier);
  
  if (currentIndex === -1 || currentIndex === tierOrder.length - 1) {
    return null;
  }
  
  return tierOrder[currentIndex + 1];
}

/**
 * Get tier required for specific navigation items
 */
export const FEATURE_TIER_REQUIREMENTS: Record<string, SubscriptionTier> = {
  // Reading features
  '/books': 'free',
  '/book-clubs': 'free',
  '/mobile-reader': 'free',
  '/offline-library': 'reader',
  '/reading-analytics': 'reader',
  
  // Writing features
  '/create-book': 'author',
  '/author-books': 'author',
  '/ai-assistant': 'author',
  '/photo-stories': 'author',
  '/session-timer': 'author',
  '/quote-books': 'free', // Basic access
  
  // Publishing features
  '/self-publishing-marketplace': 'self_publisher',
  '/publisher-organizations': 'publisher',
  '/marketplace-analytics': 'self_publisher',
  
  // Analytics features
  '/predictive-analytics': 'publisher',
  '/prediction-reports': 'self_publisher', // Basic access (Revenue only)
  '/author-analytics': 'author',
  '/collaboration-analytics': 'reader',
  
  // Community features
  '/collaboration-hub': 'reader',
  '/collaborative-collections': 'reader',
  '/community-forum': 'free',
  '/live-sessions': 'reader',
  
  // Account features
  '/profile': 'free',
  '/platform-settings': 'publisher', // Platform owner only
  '/platform-owner-analytics': 'publisher', // Platform owner only
  '/founding-members': 'publisher', // Platform owner only
};

/**
 * Check if a navigation item is locked for the user
 */
export function isNavigationItemLocked(
  path: string,
  userTier: SubscriptionTier,
  isFoundingMember?: boolean,
  lifetimeMembership?: boolean,
  isPlatformOwner?: boolean
): boolean {
  const requiredTier = FEATURE_TIER_REQUIREMENTS[path];
  
  if (!requiredTier) {
    return false; // No restrictions for unknown paths
  }
  
  return !canAccessFeature(userTier, requiredTier, isFoundingMember, lifetimeMembership, isPlatformOwner, path);
}

/**
 * Get upgrade message for locked features
 */
export function getUpgradeMessage(path: string, userTier: SubscriptionTier): string {
  const requiredTier = FEATURE_TIER_REQUIREMENTS[path];
  
  if (!requiredTier || hasAccessToTier(userTier, requiredTier)) {
    return '';
  }
  
  const tierInfo = TIER_INFO[requiredTier];
  return `Upgrade to ${tierInfo.name} ($${tierInfo.price}/month) to access this feature`;
}