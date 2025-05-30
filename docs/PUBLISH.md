# Author Self-Publishing Guide

## Overview

This document outlines the comprehensive self-publishing options available to authors within the platform, providing alternatives to the traditional publisher-mediated workflow. Authors can choose between publisher submission or direct self-publishing based on their needs and goals.

### Publishing Workflow Comparison

| Workflow              | Control | Time to Publish | Revenue Share     | Best For                        |
|-----------------------|---------|------------------|--------------------|----------------------------------|
| Publisher-Mediated    | Low     | 2–4 weeks        | Shared (Platform + Publisher + Author) | Literary authors, high-end polish |
| Direct Self-Publishing| High    | <24 hours        | Mostly Author      | Indie authors, fast turnaround   |

## Publishing Models

### 1. Publisher-Mediated Publishing (Current Implementation)
- Authors submit books to publishers for review
- Publishers handle marketing, distribution, and quality assurance
- Revenue sharing between platform, publisher, and author
- Professional editorial and marketing support

### 2. Self-Publishing (Proposed Implementation)
- Authors publish directly without publisher intermediary
- Complete creative and business control
- Direct revenue relationship with platform
- Access to self-service tools and resources

## Self-Publishing Service Options

### Tier 1: Basic Self-Publishing
**Target**: Independent authors, first-time publishers
**Monthly Fee**: $19/month
**Features**:
- Direct book publishing (up to 3 books/month)
- Basic chapter editor with markdown support
- Standard PDF/EPUB export
- Basic analytics dashboard
- Community forum access
- Email support

### Tier 2: Professional Self-Publishing
**Target**: Established authors, series publishers
**Monthly Fee**: $49/month
**Features**:
- Unlimited book publishing
- Advanced chapter editor with collaboration tools
- Premium export formats (PDF, EPUB, Mobi, Print-ready)
- Advanced analytics and sales tracking
- Marketing tools (landing pages, promotional codes)
- Priority email and chat support
- Revenue optimization tools

### Tier 3: Enterprise Self-Publishing
**Target**: Author collectives, publishing cooperatives
**Monthly Fee**: $99/month
**Features**:
- Multi-author organization management
- White-label publishing portal
- Advanced collaboration workflows
- Custom branding and themes
- API access for integrations
- Dedicated account manager
- Advanced distribution options

## Implementation Roadmap

### Phase 1: Core Self-Publishing Infrastructure (Weeks 1-2)

#### Database Schema Updates
```sql
-- Add self-publishing fields to users table
ALTER TABLE users ADD COLUMN self_publishing_tier VARCHAR(20) DEFAULT NULL;
ALTER TABLE users ADD COLUMN self_publishing_expires_at TIMESTAMP DEFAULT NULL;
ALTER TABLE users ADD COLUMN monthly_book_limit INTEGER DEFAULT 0;

-- Add self-publishing status to books table
ALTER TABLE books ADD COLUMN publishing_type VARCHAR(20) DEFAULT 'publisher'; -- 'publisher' or 'self'
ALTER TABLE books ADD COLUMN self_published_at TIMESTAMP DEFAULT NULL;
```

#### New API Endpoints
- `POST /api/books/self-publish` - Direct book publishing
- `GET /api/self-publishing/dashboard` - Self-publishing analytics
- `POST /api/self-publishing/upgrade` - Tier upgrades
- `GET /api/self-publishing/limits` - Current usage and limits

#### UI Components
- Self-publishing toggle in book creation
- Tier selection and upgrade interface
- Self-publishing dashboard
- Direct publishing workflow

### Phase 2: Advanced Publishing Tools (Weeks 3-4)

#### Enhanced Editor Features
- Real-time collaboration for multi-author books
- Advanced formatting options (custom CSS, templates)
- Integrated image and media management
- Version control and revision history

#### Export and Distribution
- Multiple format generation (PDF, EPUB, Mobi)
- Print-on-demand integration
- Direct distribution to external platforms
- Custom book landing pages

#### Analytics and Marketing
- Sales and engagement tracking
- Reader demographics and behavior
- Marketing campaign management
- Promotional tools (discounts, bundles)

### Phase 3: Enterprise Features (Weeks 5-6)

#### Organization Management
- Multi-author organization management
- Rights and royalty tracking
- User permission layers
- Collaborative workflows

#### Advanced Integrations
- Amazon KDP, Apple Books integrations
- Stripe Connect for payments
- CRM and marketing automation hooks
- API access for integrations

### Phase 4: Author Monetization Tools (Weeks 7-8)

#### Reader Engagement & Revenue
- Reader tipping system
- Serialized content monetization
- Pay-what-you-want pricing models
- Crowdfunding pre-order system

### Phase 5: AI & Automation Tools (Week 9+)

#### AI-Powered Features
- AI metadata & blurb generation
- Grammar and tone analysis
- AI narration for audiobooks
- Auto-layout genre-specific templates

## Technical Implementation Steps

### Step 1: Update Database Schema
```typescript
// shared/schema.ts additions
export const selfPublishingPlans = pgTable("self_publishing_plans", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 50 }).notNull(),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull(),
  bookLimit: integer("book_limit").default(0), // 0 = unlimited
  features: jsonb("features").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const selfPublishingSubscriptions = pgTable("self_publishing_subscriptions", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  planId: integer("plan_id").references(() => selfPublishingPlans.id).notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  status: varchar("status", { length: 20 }).notNull(), // active, canceled, past_due
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
```

### Step 2: Self-Publishing Service Class
```typescript
// server/selfPublishing.ts
export class SelfPublishingService {
  async checkPublishingLimits(userId: string): Promise<{
    canPublish: boolean;
    remainingBooks: number;
    currentTier: string;
  }> {
    // Implementation
  }

  async publishBookDirectly(bookId: number, userId: string): Promise<Book> {
    // Validate limits and permissions
    // Update book status to published
    // Send notifications
    // Generate analytics events
  }

  async upgradeSubscription(userId: string, newPlanId: number): Promise<void> {
    // Handle Stripe subscription upgrade
    // Update user permissions
    // Send confirmation
  }
}
```

### Step 3: Publishing Workflow UI
```typescript
// client/src/components/self-publishing-workflow.tsx
export function SelfPublishingWorkflow({ book }: { book: Book }) {
  const { data: limits } = useQuery({
    queryKey: ["/api/self-publishing/limits"],
  });

  const publishMutation = useMutation({
    mutationFn: (bookId: number) => 
      apiRequest("POST", "/api/books/self-publish", { bookId }),
    onSuccess: () => {
      toast({ title: "Book published successfully!" });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Self-Publishing Options</CardTitle>
      </CardHeader>
      <CardContent>
        {limits?.canPublish ? (
          <Button onClick={() => publishMutation.mutate(book.id)}>
            Publish Now
          </Button>
        ) : (
          <div>
            <p>Publishing limit reached. Upgrade to continue.</p>
            <Button variant="outline">Upgrade Plan</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

### Step 4: Self-Publishing Dashboard
```typescript
// client/src/pages/self-publishing-dashboard.tsx
export default function SelfPublishingDashboard() {
  const { data: analytics } = useQuery({
    queryKey: ["/api/self-publishing/dashboard"],
  });

  const { data: subscription } = useQuery({
    queryKey: ["/api/self-publishing/subscription"],
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard title="Books Published" value={analytics?.totalBooks} />
        <StatsCard title="Total Readers" value={analytics?.totalReaders} />
        <StatsCard title="Monthly Revenue" value={analytics?.monthlyRevenue} />
        <StatsCard title="Current Plan" value={subscription?.plan?.name} />
      </div>
      
      <Tabs defaultValue="books">
        <TabsList>
          <TabsTrigger value="books">My Books</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="books">
          <SelfPublishedBooksTable />
        </TabsContent>
        
        <TabsContent value="analytics">
          <AnalyticsDashboard />
        </TabsContent>
        
        <TabsContent value="marketing">
          <MarketingTools />
        </TabsContent>
        
        <TabsContent value="settings">
          <PublishingSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
```

## Quality Assurance

### Content Guidelines
- AI moderation for offensive/infringing content
- User reporting tools
- Optional professional review services
- Copyright verification layer

### Reviewer Management
- NDA template generation
- Watermarked ARC delivery
- Review tracking and embargo scheduling
- Encrypted ARC sharing

## Business Model Integration

### Revenue Streams
- Monthly subscriptions
- 5% transaction fee on book sales
- Add-on services (e.g., editing, cover design)
- API access and enterprise tools

### Pricing Strategy
- Freemium base, tiered upgrades
- Annual discounts (2 months free)
- Referral program
- White-label storefronts for Tier 3

### Technical Standards
- Automated format validation
- Performance optimization checks
- Accessibility compliance verification
- Mobile responsiveness testing

## Marketing and Discovery

### Author Marketing Tools
- Book landing page builder
- Social media integration
- Email marketing campaigns
- Reader engagement analytics

### Platform Promotion
- Featured self-published books section
- Category-based discovery
- Reader recommendation engine
- Cross-promotion opportunities

## Success Metrics

### Author Success
- Time to publish (target: under 24 hours)
- Revenue per author (monthly tracking)
- Author retention rate (target: 85%+)
- Book completion rates

### Platform Success
- Self-publishing adoption rate
- Revenue growth from self-published content
- Platform engagement metrics
- Author satisfaction scores

## Migration Strategy

### Existing Authors
- Grandfathered publisher relationships
- Optional migration to self-publishing
- Hybrid model support (some books publisher, some self-published)
- Education and onboarding program

### New Authors
- Clear choice during onboarding
- Comparison tool (publisher vs self-publishing)
- Trial periods for premium tiers
- Success case studies and testimonials

## Support and Resources

### Educational Content
- Self-publishing best practices guide
- Video tutorials and webinars
- Author community forums
- Success story case studies

### Technical Support
- Comprehensive help documentation
- Live chat and email support
- Video call support for premium tiers
- Developer resources for API users

## Future Enhancements

### Phase 6+: Advanced Features
- AI-powered editing assistance
- Voice narration and audiobook creation
- Interactive content support
- Virtual reality reading experiences

### Marketplace Integration
- Direct sales to readers
- Subscription box partnerships
- Educational institution licensing
- International distribution

## Appendix

### A. Reviewer Terms Template

Simple legal agreement authors can customize to restrict sharing, enforce embargoes, and retain IP control:

```
ADVANCE READER COPY AGREEMENT

This Advance Reader Copy (ARC) is provided for review purposes only. By accepting this ARC, you agree to:

1. Keep the content confidential until the official publication date
2. Not distribute, copy, or share this material in any form
3. Provide feedback by [REVIEW DEADLINE]
4. Respect the author's intellectual property rights

Violation of these terms may result in legal action.

Author: [AUTHOR NAME]
Date: [DATE]
Publication Embargo: [EMBARGO DATE]
```

### B. Platform Content Guidelines

#### Acceptable Content
- Original works by the author
- Properly attributed collaborative works
- Content that complies with copyright laws
- Age-appropriate material with proper content warnings

#### Prohibited Content
- Plagiarized or copyright-infringing material
- Hate speech or discriminatory content
- Explicit content without proper age restrictions
- AI-generated content without clear disclosure
- Illegal or harmful material

#### Content Review Process
1. Automated screening for prohibited content
2. Community reporting mechanism
3. Manual review for flagged content
4. Appeal process for content decisions

### C. Payments & Royalties FAQ

#### Payment Structure
- **Author Revenue Share**: 85% of net sales (after platform fees)
- **Platform Fee**: 5% transaction fee + payment processing costs
- **Minimum Payout**: $25 threshold for payments
- **Payment Schedule**: Monthly payouts on the 15th of each month

#### Tax Considerations
- Authors responsible for their own tax obligations
- Form 1099 issued for US authors earning $600+ annually
- International authors may be subject to withholding taxes
- Platform provides detailed earning reports for tax purposes

#### Royalty Tracking
- Real-time sales dashboard
- Detailed analytics on reader engagement
- Geographic sales breakdown
- Revenue optimization recommendations

---

*Last updated: May 30, 2025*

This comprehensive self-publishing system provides authors with complete autonomy while maintaining platform quality and generating sustainable revenue streams through a tiered subscription model and value-added services.