# BookBridge Platform

## Overview
BookBridge is an AI-enhanced literary platform connecting authors, readers, and publishers. It provides advanced tools for content creation, community engagement, and monetization, aiming to become a leader in the literary space. Key offerings include AI-powered writing assistance, real-time collaboration, a dual-path publishing ecosystem (traditional and self-publishing), advanced analytics, and gamification. The platform's vision is to foster engagement through social mechanics, personalized experiences, and business intelligence.

## User Preferences
Preferred communication style: Simple, everyday language.
Theme preferences: Blue Hour (dark mode) as default theme with enhanced contrast ratios for accessibility compliance (WCAG 2.1 AA+). White text only on dark backgrounds, dark text only on light backgrounds for optimal readability. Immediate theme application via HTML-level scripting prevents light mode flash on page load.
Design philosophy: "Great design is invisible; it disappears so that what truly matters can shine through" - balanced vibrant/professional aesthetic with subtle gradients that enhance rather than distract from literary focus.

## System Architecture
The BookBridge platform utilizes modern web technologies, responsive design, and a modular architecture.

**UI/UX Decisions:**
- **Design System:** A 4-phase glassmorphic design system with dynamic blur effects and theme adaptation.
- **Color Schemes:** Literary amber palette (#D4A574) and 5 core themes, with Blue Hour as default.
- **Typography:** Consistent Playfair Display + Inter font system.
- **Responsive Design:** Mobile-first optimization with touch controls, haptic feedback, and PWA capabilities. WCAG 2.1 AA+ accessibility compliance.
- **Accessibility + Delight Package:** Contextual color accessibility, micro-interaction feedback, playful theme toggle animation, whimsical loading illustrations, and dynamic gradient backgrounds.
- **Enhanced API Documentation:** Comprehensive, accessible documentation at `/api-docs`.
- **Elevated Home Page:** Displays new features, and structured sections for creation, reading, and community, alongside personalized content.
- **Public Profile Pages:** Dedicated author storefronts and user profiles.
- **Platform Discoverability System:** Features accessible via cards on dashboards and comprehensive sidebar navigation.

**Technical Implementations & System Design Choices:**
- **TypeScript First:** Over 90% type safety.
- **Publishing Ecosystem:** Supports both traditional publishers and self-publishing authors with distribution channel integration (Amazon KDP, Draft2Digital).
- **Publisher Trend Charts:** `/publisher-live-dashboard` now renders a 6-month revenue area chart and an 8-week submissions bar chart. Backed by `DatabaseStorage.getPublisherTrends()` which buckets `payment_history` (succeeded payments to the org owner) by month and `books.organizationId` rows by ISO week. `EnhancedPublishingService.getPublisherDashboard()` returns `revenueByMonth` and `submissionsByWeek` arrays alongside KPIs. Empty states handled when there's no data in the window.
- **Mobile/Header Navigation Coverage Guardrail:** `scripts/check-sidebar-coverage.mjs` now also audits `header.tsx`, `navbar.tsx`, `simple-header.tsx`, and the deployment-safe header variants. Any route in those components must also appear on the desktop sidebar/dashboard or in `MOBILE_ALLOW_LIST`. Catches dead links in mobile/header surfaces. The `tests/sidebar-coverage.test.mjs` harness drives both checks; the build-deploy script blocks ship if either fails.
- **Amazon KDP Manual Upload Queue:** Until SP-API access is granted, every push to Amazon KDP from `publishBookToPartner` is queued in `book_distribution_submissions` with status `manual_review`, the EPUB bundle is saved to `uploads/distribution-bundles/<submissionId>/`, and platform admins (`isPlatformAdmin` or `platformRole='platform_owner'`) get a high-priority notification. Admins work the queue at `/admin-distribution-queue`: download EPUB (`GET /api/admin/distribution/submissions/:id/bundle`), upload at kdp.amazon.com, then mark live with the ASIN (`POST /api/admin/distribution/submissions/:id/complete`) or reject with a reason (`POST /api/admin/distribution/submissions/:id/fail`). Authors are notified automatically and the External Listings panel on `/publisher-org-dashboard` reflects the new state. Sidebar entry lives in the VIP Lounge group; the route is allow-listed in `scripts/check-sidebar-coverage.mjs` because it's admin-only.
- **Publisher Organization Dashboard (Live):** `/publisher-org-dashboard` surfaces `EnhancedPublishingService.getPublisherDashboard()`. Lists user's owned publisher orgs (new `GET /api/publishing/publisher/organizations`), org switcher, org info card, four KPIs (active authors, active submissions, monthly revenue MTD, total books), top 10 authors with contract details, and recent submissions with status badges. Loading skeletons, empty state with create-org CTA, and error alerts handled. Reachable from Publishing sidebar group and Author dashboard's Publishing & Revenue grid. Includes an **External Listings** panel that reads `/api/self-publishing/distribution-channels/submissions`, groups them by book and partner (latest attempt per pair), shows status badges with icons, opens listing URLs in a new tab, and offers a one-click Re-publish action that POSTs to the publish endpoint and refreshes status.
- **Gamification System:** Multi-tier levels, badges, leaderboards, challenges, and achievements.
- **AI-Powered Capabilities (Nexus One):** Writing assistance, tag suggestions, character builder, predictive analytics, voice AI systems (Learning Center, Reading Assistant). Includes an AI CV Studio with a 3-stage pipeline.
- **Subscription System:** 7 tiers, usage tracking, payment processing, and an AI Credit System for the Free Tier.
- **Book Clubs Management System:** Community features, discussion forums, virtual events, and reading progress tracking.
- **Real-Time Analytics Engine:** WebSocket-based live streaming analytics with an owner dashboard.
- **Advanced Content Organization (ACO) System:** 7-tier hierarchy with granular access controls and unified tagging.
- **Offline Writing & Reading System:** IndexedDB for local storage with cloud sync.
- **Comprehensive Notification System:** Tier-specific notifications and email broadcasts.
- **Custom Reporting Dashboard:** Visual report builder with drag-and-drop widgets.
- **Enhanced Onboarding System:** A 4-step progressive experience.
- **Backend Storage:** Robust PostgreSQL integration.
- **Session Authentication System:** Passport.js, OAuth support, and persistent authentication.
- **Real-Time Collaboration System:** WebSocket-based live editing, messaging, and notifications.
- **Bullet Journal System:** Full functionality with AI integration.
- **Referral System:** Founders tier implementation with point tracking.
- **Persistent Generation Jobs:** Database-backed tracking of AI content generation processes.
- **Profile Settings Wiring:** Fully functional user profile and preferences management.
- **Real System Status Page:** Live probes for service health at `/service-status`.
- **AI Personalities Chat:** Interactive chat with six distinct AI personalities.
- **Real Publishing Pipeline Analytics:** Live data integration for all publishing-related analytics endpoints.
- **Quote Book PDF Export:** PDFKit-based export of quote books.
- **QR Code Generation:** Internal QR code generation for sharing.
- **Workflow Executions Table:** Persisted workflow execution history.
- **Photo Story PDF Export:** PDFKit-based export with Magazine and Vintage layouts.
- **Gmail Notification Wiring:** Transactional emails for referrals and gamification achievements.
- **Marketing Automation Platform:** Campaign management, audience segmentation, A/B testing, and email tracking.
- **AI Content Marketplace:** Platform for selling AI-generated content.
- **Smart Paywall & Conversion Optimization:** Unified, context-aware paywall system.
- **Family Plan Subscription:** Shared AI credits and parental controls.
- **Learning Center Modules:** AI-powered reading practice and vocabulary training.
- **Social Graph System:** Asymmetric follow functionality and activity feed.
- **Global Activity Feed:** Displays activity from followed users or community-wide.
- **Weekly Challenge Rotation:** Automated gamification challenges.
- **Forum Reply Threading:** Inline reply expansion in community forums.
- **Unified Discover Page:** Centralized search and filtering for books, authors, and book clubs.
- **AI Fallback Transparency:** Explicit indication of AI analysis fallbacks.
- **Reading Wrapped:** Spotify-style year-in-review.
- **Writing Sprints:** Timed, distraction-free writing sessions.
- **Author Q&A:** Live Q&A sessions using Jitsi Meet.
- **Community Reading Challenges:** Active challenges displayed on the home page.
- **"What to Read Next" Recommendations:** Personalized book recommendations.
- **Book Annotations:** Public "Reader Notes" with like/unlike system.
- **Achievement Celebrations:** Visual celebrations and sharing options.
- **Personalized Home Page:** Displays "Continue Reading" and streak alerts.
- **Co-Reading Mode:** Shared live reading sessions with chat.
- **Onboarding Showcase:** Interactive demos for unauthenticated users.
- **Collaboration Hub:** Displays live public books.
- **Language & Region Settings:** User-selectable display language from 20 locales.

## External Dependencies
- **PostgreSQL:** Primary database.
- **Stripe:** Payment gateway.
- **OpenAI:** AI provider for Nexus One.
- **Anthropic:** AI provider for Nexus One.
- **DeepSeek:** AI provider for Nexus One.
- **Gmail SMTP:** For email broadcasts and notifications.
- **WebSocket:** For real-time functionalities.
- **IndexedDB:** Client-side storage for offline capabilities.
- **Jitsi Meet:** For live Author Q&A sessions.