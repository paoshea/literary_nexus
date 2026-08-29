# Dual-Layer Access Control System

## Overview
BookBridge implements a sophisticated dual-layer access control system that combines:
1. **User Type** (selected during onboarding): Reader, Author, Publisher
2. **Subscription Tier**: Free, Reader ($4.99), Author ($12.99), Self-Publisher ($24.99), Publisher ($49.99)

## How It Works

### Layer 1: User Type (Onboarding Selection)
During onboarding, users select their primary role:
- **Reader**: Focus on reading, book clubs, community engagement
- **Author**: Writing tools, content creation, collaboration
- **Publisher**: Business features, multi-author management, enterprise tools

### Layer 2: Subscription Tier (Payment Level)
Each user type can have different subscription tiers:
- **Free**: Basic access across all user types
- **Reader**: Enhanced reading features
- **Author**: Full writing toolkit
- **Self-Publisher**: Publishing and monetization tools
- **Publisher**: Complete enterprise solution

## Navigation Structure Examples

### Free Tier Reader
- **Visible**: Home, Basic Reading, Community (forum), Discover
- **Locked**: Author tools, Self-Publishing, Advanced Analytics
- **Upgrade Prompts**: "Author ($12.99/month)" for writing features

### Author Tier Publisher
- **Visible**: All Author features + Publishing organizational tools
- **Access Level**: Complete writing toolkit + multi-author coordination
- **No Upgrade Prompts**: Full access to selected tier features

### Free Tier Author (Mismatch Scenario)
- **Visible**: Home, Limited Reading, Locked Author section
- **Behavior**: Shows Author menu with upgrade prompts
- **Logic**: User selected "Author" type but has Free subscription

## Access Control Logic

```typescript
// Dual check: User type intention + Subscription tier capability
function hasAccessToFeature(user, featurePath) {
  const requiredTier = FEATURE_ACCESS[featurePath];
  const userTier = getUserTier(user);
  const userType = user.platformRole; // 'reader', 'author', 'publisher'
  
  // Check subscription tier first
  const hasTierAccess = TIER_HIERARCHY[userTier] >= TIER_HIERARCHY[requiredTier];
  
  // Check if feature aligns with user type intent
  const typeAlignment = checkUserTypeAlignment(userType, featurePath);
  
  return hasTierAccess && typeAlignment;
}
```

## Menu Visibility Rules

### 1. Section Visibility
- **Reading**: Always visible to all user types
- **Author**: Visible to Author/Publisher types, locked for Reader type
- **Self-Publishing**: Visible to Author/Publisher types with appropriate tier
- **Publishing**: Visible only to Publisher type with Publisher tier

### 2. Feature Lock Indicators
- **Lock Icon**: Feature requires higher subscription tier
- **Tier Badge**: Shows required tier (e.g., "Author $12.99/month")
- **Upgrade Prompt**: Directs to appropriate subscription level

### 3. Smart Recommendations
- **Reader Type + Free Tier**: Suggests Reader tier upgrade ($4.99)
- **Author Type + Free Tier**: Suggests Author tier upgrade ($12.99)
- **Publisher Type + Author Tier**: Suggests Publisher tier upgrade ($49.99)

## Dashboard Routing

### Based on User Type Selection
```typescript
if (selectedRole === 'reader') {
  setLocation('/reader-dashboard');
} else if (selectedRole === 'author') {
  setLocation('/author-dashboard');
} else if (selectedRole === 'publisher') {
  setLocation('/publisher-dashboard');
}
```

### Dashboard Content Filtering
Each dashboard shows tier-appropriate content:
- **Free Reader Dashboard**: Basic book library, limited features
- **Author Tier Dashboard**: Full writing tools, AI assistant, analytics
- **Publisher Tier Dashboard**: Enterprise analytics, multi-author tools

## Monetization Strategy

### Clear Upgrade Paths
1. **Free → Reader**: Enhanced reading experience ($4.99)
2. **Reader → Author**: Writing tools and AI assistance ($12.99)
3. **Author → Self-Publisher**: Publishing and monetization ($24.99)
4. **Self-Publisher → Publisher**: Enterprise features ($49.99)

### User Type Influence
- **Reader-focused users**: Guided toward reading enhancements
- **Author-focused users**: Prompted for writing tool upgrades
- **Publisher-focused users**: Directed to business feature tiers

## Implementation Benefits

### User Experience
- Personalized navigation based on declared intent
- Clear upgrade paths aligned with user goals
- No confusion about irrelevant features

### Business Model
- Optimized conversion funnels per user type
- Tier progression encourages natural upgrades
- Feature discovery drives subscription growth

### Technical Architecture
- Clean separation of concerns
- Scalable access control system
- Maintainable permission logic

## Test Account Validation

Each test account demonstrates different combinations:
- `test.free@bookbridge.demo`: Free tier across all user types
- `test.reader@bookbridge.demo`: Reader type with Reader tier
- `test.author@bookbridge.demo`: Author type with Author tier
- `test.selfpublisher@bookbridge.demo`: Author type with Self-Publisher tier
- `test.publisher@bookbridge.demo`: Publisher type with Publisher tier

This dual-layer system ensures users see relevant features while maintaining clear monetization incentives.