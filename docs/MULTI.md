# Multi-Tenant Architecture Implementation Guide

This document outlines the architectural changes required to transform the platform into a multi-tenant SaaS solution supporting the hierarchy: **Platform Owner > Publishers > Authors > Readers**.

## 🏗️ Business Model & Tenant Structure

### Organizational Hierarchy
```
Platform Owner (You)
├── Publisher Organizations (Paying Customers)
│   ├── Publisher Admins
│   ├── Authors (under contract)
│   └── Readers (of publisher's books)
└── Independent Authors (Direct customers)
    └── Their Readers
```

### Revenue Model
- **Publishers**: Monthly/yearly subscription fees for full platform access
- **Independent Authors**: Per-book or subscription pricing
- **Readers**: Free with premium features available
- **Platform Owner**: Revenue from all tenant subscriptions + transaction fees

---

## 🗄️ Database Schema Changes

### New Tables Required

#### **Organizations Table**
```sql
organizations {
  id: serial PRIMARY KEY
  name: varchar NOT NULL
  type: enum('publisher', 'independent_author') NOT NULL
  slug: varchar UNIQUE NOT NULL
  domain: varchar UNIQUE -- for custom domains
  subscription_tier: varchar NOT NULL
  subscription_status: varchar NOT NULL
  billing_email: varchar NOT NULL
  stripe_customer_id: varchar
  stripe_subscription_id: varchar
  settings: jsonb -- custom branding, features
  created_at: timestamp
  updated_at: timestamp
}
```

#### **Organization Memberships Table**
```sql
organization_memberships {
  id: serial PRIMARY KEY
  organization_id: integer REFERENCES organizations(id)
  user_id: varchar REFERENCES users(id)
  role: enum('owner', 'admin', 'author', 'reader') NOT NULL
  permissions: jsonb -- granular permissions
  invited_by: varchar REFERENCES users(id)
  joined_at: timestamp
  created_at: timestamp
}
```

#### **Subscription Plans Table**
```sql
subscription_plans {
  id: serial PRIMARY KEY
  name: varchar NOT NULL
  type: varchar NOT NULL -- 'publisher', 'author', 'reader'
  price_monthly: integer -- in cents
  price_yearly: integer -- in cents
  features: jsonb -- feature flags
  max_books: integer
  max_authors: integer
  max_readers: integer
  stripe_price_id_monthly: varchar
  stripe_price_id_yearly: varchar
  active: boolean DEFAULT true
}
```

### Modified Existing Tables

#### **Users Table Updates**
```sql
-- Add to existing users table
ALTER TABLE users ADD COLUMN primary_organization_id integer REFERENCES organizations(id);
ALTER TABLE users ADD COLUMN platform_role enum('platform_owner', 'user') DEFAULT 'user';
ALTER TABLE users ADD COLUMN is_platform_admin boolean DEFAULT false;
```

#### **Books Table Updates**
```sql
-- Add to existing books table
ALTER TABLE books ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE books ADD COLUMN visibility enum('public', 'organization', 'private') DEFAULT 'public';
```

#### **All Data Tables Get Tenant ID**
```sql
-- Add organization_id to all major tables for data isolation
ALTER TABLE chapters ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE messages ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE forum_posts ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE forum_replies ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE reading_progress ADD COLUMN organization_id integer REFERENCES organizations(id);
ALTER TABLE live_sessions ADD COLUMN organization_id integer REFERENCES organizations(id);
```

---

## 📁 File Structure Changes

### New Files to Create

#### **Backend - Multi-Tenant Core**
```
server/
├── middleware/
│   ├── tenantContext.ts          # Tenant resolution middleware
│   ├── rbac.ts                   # Role-based access control
│   └── subscriptionGuard.ts      # Subscription validation
├── services/
│   ├── organizationService.ts    # Organization management
│   ├── subscriptionService.ts    # Billing and subscriptions
│   ├── invitationService.ts      # User invitations
│   └── tenantDataService.ts      # Tenant-scoped data access
└── routes/
    ├── organizations.ts          # Organization CRUD
    ├── subscriptions.ts          # Billing management
    ├── invitations.ts            # Team management
    └── platformAdmin.ts          # Platform owner routes
```

#### **Frontend - Multi-Tenant UI**
```
client/src/
├── contexts/
│   ├── OrganizationContext.tsx   # Current tenant context
│   └── PermissionsContext.tsx    # User permissions
├── components/
│   ├── organization/
│   │   ├── OrgSelector.tsx       # Tenant switcher
│   │   ├── OrgSettings.tsx       # Organization settings
│   │   ├── TeamManagement.tsx    # User/role management
│   │   └── BillingDashboard.tsx  # Subscription management
│   └── platform/
│       ├── PlatformNavbar.tsx    # Multi-tenant navigation
│       └── TenantGuard.tsx       # Route protection
├── pages/
│   ├── platform-admin/
│   │   ├── overview.tsx          # Platform owner dashboard
│   │   ├── organizations.tsx     # All tenants management
│   │   ├── billing.tsx           # Platform revenue
│   │   └── analytics.tsx         # Platform-wide metrics
│   ├── organization/
│   │   ├── dashboard.tsx         # Org-specific dashboard
│   │   ├── settings.tsx          # Organization settings
│   │   ├── team.tsx              # Team management
│   │   ├── billing.tsx           # Subscription management
│   │   └── books.tsx             # Organization's books
│   └── onboarding/
│       ├── create-organization.tsx
│       ├── select-plan.tsx
│       └── team-setup.tsx
```

### Files to Modify

#### **Schema Updates**
- `shared/schema.ts` - Add all new tables and relationships
- `drizzle.config.ts` - Ensure migration support

#### **Authentication & Authorization**
- `server/replitAuth.ts` - Add organization context to sessions
- `server/storage.ts` - Add tenant-scoped data access methods
- `client/src/hooks/useAuth.ts` - Include organization data

#### **Core Application Files**
- `server/routes.ts` - Add tenant middleware to all routes
- `server/index.ts` - Initialize tenant middleware
- `client/src/App.tsx` - Add organization context and routing
- `client/src/main.tsx` - Wrap app with organization providers

#### **Existing Pages (Tenant-Aware)**
- `client/src/pages/home.tsx` - Show tenant-specific content
- `client/src/pages/author-dashboard.tsx` - Filter by organization
- `client/src/pages/book-editor.tsx` - Enforce organization ownership
- `client/src/pages/community.tsx` - Tenant-scoped discussions

---

## 🔧 Implementation Steps

### Phase 1: Database Foundation (Week 1)
1. **Create new tables** for organizations, memberships, and plans
2. **Add tenant columns** to existing tables
3. **Create migration scripts** for data transformation
4. **Update schema types** in shared/schema.ts

### Phase 2: Backend Multi-Tenancy (Week 2-3)
1. **Implement tenant middleware** for request context
2. **Create organization service** for tenant management
3. **Add role-based access control** throughout API
4. **Update all storage methods** for tenant scoping
5. **Add subscription validation** middleware

### Phase 3: Frontend Multi-Tenancy (Week 3-4)
1. **Create organization context** and providers
2. **Build tenant selector** and navigation
3. **Add organization dashboard** and settings
4. **Implement team management** interface
5. **Update existing pages** for tenant awareness

### Phase 4: Billing Integration (Week 4-5)
1. **Integrate Stripe subscriptions** for organizations
2. **Build billing dashboard** and payment flows
3. **Add usage tracking** and limits enforcement
4. **Implement subscription webhooks** for status updates

### Phase 5: Platform Admin (Week 5-6)
1. **Create platform owner dashboard** with all tenants
2. **Build organization management** tools
3. **Add platform-wide analytics** and reporting
4. **Implement tenant provisioning** workflow

---

## 🔐 Security & Data Isolation

### Row-Level Security (RLS)
```sql
-- Example RLS policy for books table
CREATE POLICY tenant_isolation ON books
  USING (organization_id IN (
    SELECT organization_id FROM organization_memberships 
    WHERE user_id = current_user_id()
  ));
```

### API Security Patterns
- **Tenant Resolution**: Extract tenant from subdomain/header
- **Permission Checks**: Validate user role within tenant
- **Data Scoping**: Automatically filter queries by tenant
- **Resource Ownership**: Verify user can access specific resources

### Multi-Level Permissions
```typescript
interface UserPermissions {
  platform: PlatformPermissions;     // Platform-wide access
  organization: OrganizationPermissions; // Within current tenant
  resource: ResourcePermissions;     // Specific books/chapters
}
```

---

## 💰 Billing & Subscription Logic

### Subscription Tiers

#### **Publisher Plans**
- **Starter**: $99/month - Up to 10 books, 5 authors, unlimited readers
- **Professional**: $299/month - Up to 50 books, 25 authors, advanced analytics
- **Enterprise**: $999/month - Unlimited books/authors, white-label, API access

#### **Independent Author Plans**
- **Basic**: $19/month - Up to 3 books, basic features
- **Pro**: $49/month - Unlimited books, premium features, analytics

#### **Reader Access**
- **Free**: Basic community features, limited AI questions
- **Premium**: $9/month - Unlimited AI, exclusive content, advanced features

### Usage Enforcement
```typescript
interface UsageLimits {
  maxBooks: number;
  maxAuthors: number;
  maxReaders: number;
  aiQuestionsPerMonth: number;
  storageGB: number;
  customBranding: boolean;
  apiAccess: boolean;
}
```

---

## 🎨 UI/UX Changes

### Navigation Updates
- **Tenant Selector**: Dropdown for users in multiple organizations
- **Breadcrumb Navigation**: Show current organization context
- **Role Indicators**: Visual cues for user permissions
- **Feature Gates**: Hide/show features based on subscription

### Dashboard Hierarchy
1. **Platform Admin Dashboard**: All tenants, revenue, system health
2. **Publisher Dashboard**: Organization overview, authors, books, billing
3. **Author Dashboard**: Personal books, readers, earnings (within tenant)
4. **Reader Dashboard**: Personal library, progress, community (tenant-scoped)

### Onboarding Flows
- **Publisher Signup**: Plan selection → Organization setup → Team invites
- **Author Invitation**: Accept invite → Profile setup → Book creation
- **Reader Access**: Book verification → Community access (within tenant)

---

## 📈 Analytics & Reporting

### Platform Owner Metrics
- Total Monthly Recurring Revenue (MRR)
- Tenant acquisition and churn rates
- Feature usage across all tenants
- Support ticket trends
- System performance metrics

### Publisher Metrics
- Author productivity and engagement
- Reader acquisition and retention
- Book performance analytics
- Revenue attribution
- Community engagement levels

### Tenant-Specific KPIs
- Books published per month
- Author-reader interactions
- Community participation rates
- Premium feature adoption
- Customer satisfaction scores

---

## 🚀 Migration Strategy

### Data Migration Plan
1. **Create default organization** for existing users
2. **Migrate existing books** to appropriate organizations
3. **Set up initial memberships** based on current roles
4. **Preserve existing relationships** (ownership, messages, etc.)
5. **Update foreign key references** to include tenant context

### Rollout Strategy
1. **Internal Testing**: Platform owner + test organizations
2. **Beta Publishers**: Invite select publishers for feedback
3. **Gradual Migration**: Move existing users to new structure
4. **Full Launch**: Open registration for new organizations

This multi-tenant architecture transforms your platform into a scalable SaaS business capable of serving enterprise publishers while maintaining the excellent user experience you've already built.