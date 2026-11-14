import React, { useEffect, lazy } from "react";
import { installPreviewSignIn } from "./lib/preview-login";
import { Switch, Route, useLocation, Redirect } from "wouter";
import { canShowFeature, comingSoonFeature } from "@/lib/feature-availability";
import { FeatureUnavailable } from "@/components/feature-unavailable";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { ErrorBoundary } from "@/components/error-boundary";
import { DeploymentVerification } from "@/components/deployment-verification";
import { SafariCacheFix } from "@/components/safari-cache-fix";
import { useMobileDetection } from "@/hooks/useMobileDetection";

import { PageLoadingState } from "@/components/loading-states";
import { ThemeProvider } from "@/components/theme-provider";
import { EnhancedThemeProvider } from "@/components/enhanced-theme-provider";
import { DashboardRedirect } from "@/components/dashboard-redirect";
import { AppLayout } from "@/components/app-layout";
import { BookInstructionScopeNotice } from "@/components/book-instruction-scope-notice";
import { TierCelebration } from "@/components/tier-celebration";


import Landing from "@/pages/landing";
import Home from "@/pages/home";
import AuthorDashboard from "@/pages/author-dashboard";
import ReaderDashboard from "@/pages/reader-dashboard";
import UnifiedMotivationDashboard from "@/pages/unified-motivation-dashboard";
import { MobileDashboard, MobileBookLibrary, MobileAnalytics } from "@/components/mobile/mobile-optimized-pages";
import TagIntelligenceDashboard from "@/pages/tag-intelligence-dashboard";
import TagExplorer from "@/pages/tag-explorer";
import PublisherDashboard from "@/pages/publisher-dashboard";
import EnhancedPublisherDashboard from "@/pages/enhanced-publisher-dashboard";
import PublisherLiveDashboard from "@/pages/publisher-live-dashboard";
import PublisherOrgDashboard from "@/pages/publisher-org-dashboard";
import AdminDistributionQueue from "@/pages/admin-distribution-queue";
import BookVerification from "@/pages/book-verification";
import BookEditor from "@/pages/book-editor";
import BookViewer from "@/pages/book-viewer";
import { legacyAppDestination } from "@/lib/legacy-app-links";
import BookReader from "@/pages/book-reader";
import Narration from "@/pages/narration";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import Chat from "@/pages/chat";
import PlatformAdmin from "@/pages/platform-admin";
import PlatformOwnerDashboard from "@/pages/PlatformOwnerDashboard";
import EnhancedOnboardingFlow from "@/pages/enhanced-onboarding-flow";
import OnboardingShowcase from "@/pages/onboarding-showcase";
import DemoOnboarding from "@/pages/demo-onboarding";
import DemoSystem from "@/pages/demo-system";
import AuthLogin from "@/pages/auth-login";
import AuthRegister from "@/pages/auth-register";
import AdminLogin from "@/pages/admin-login";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Search from "@/pages/search";
import PublicProfile from "@/pages/public-profile";
import ActivityFeed from "@/pages/activity-feed";
import Discover from "@/pages/discover";
import AuthorStorefront from "@/pages/author-storefront";
import Notifications from "@/pages/notifications";
import LiveSessionsPage from "@/pages/live-sessions-page";
import OfflineWritingDemo from "@/pages/offline-writing-demo";
import OfflineReadingDemo from "@/pages/offline-reading-demo";
import MessagingPage from "@/pages/messaging-page";
import SubmissionWorkflowPage from "@/pages/submission-workflow-page";
import AITagSuggestionsShowcase from "@/pages/ai-tag-suggestions-showcase";

import About from "@/pages/about";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import Contact from "@/pages/contact";
import ForReaders from "@/pages/for-readers";
import ForAuthors from "@/pages/for-authors";
import Help from "@/pages/help";
import ApiDocs from "@/pages/api-docs";
import ServiceStatus from "@/pages/service-status";
import CommunityForum from "@/pages/community-forum";
import Subscribe from "@/pages/subscribe";
import BookSubmission from "@/pages/book-submission";
import EnhancedMessaging from "@/pages/enhanced-messaging";
import FreeTierLanding from "@/pages/free-tier-landing";
import FreeTierAnalytics from "@/pages/free-tier-analytics";
import SubscriptionComparison from "@/pages/subscription-comparison";
import PlatformSettings from "@/pages/platform-settings";
import PlatformOwnerAnalytics from "@/pages/platform-owner-analytics";
import FoundingMembersPage from "@/pages/founding-members";
import FeaturingNow from "@/pages/featuring-now";
import DatabaseMonitoringDashboard from "@/pages/DatabaseMonitoringDashboard";
import DemoWhimsicalLoading from "@/pages/demo-whimsical-loading";
import OrganizationDashboard from "@/pages/organization-dashboard";
import { AccessibilityEnhancer } from "@/components/accessibility-enhancer";
import AnalyticsDashboard from "@/pages/analytics-dashboard";
import SelfPublishingMarketplace from "@/pages/self-publishing-marketplace";
import ReaderMotivationDashboard from "@/pages/reader-motivation-dashboard";
import WriterMotivationDashboard from "@/pages/writer-motivation-dashboard";
import WritingProductivityDashboard from "@/pages/writing-productivity-dashboard";
import AdvancedPayment from "@/pages/advanced-payment";
import WriterDashboard from "@/pages/writer-dashboard";
import PhotoBooks from "@/pages/photo-books";
import PhotoBooksDemo from "@/pages/photo-books-demo";
import PhotoStoryCreation from "@/pages/photo-story-creation";
import PhotoStoryGallery from "@/pages/photo-story-gallery";
import MultimediaTools from "@/pages/multimedia-tools";
import PhotoCollaboration from "@/pages/photo-collaboration";
import JournalSharing from "@/pages/journal-sharing";
import PhotoStorySharing from "@/pages/photo-story-sharing";
import BlogAnalytics from "@/pages/blog-analytics";
import JournalLibrary from "@/pages/journal-library";
import CollaborativeQuoteBook from "@/pages/collaborative-quote-book";
import AchievementsDashboard from "@/pages/achievements-dashboard";
import AITagSuggestionsDemo from "@/pages/ai-tag-suggestions-demo";
import SocialGamification from "@/pages/social-gamification";

import SharedQuoteBook from "@/pages/shared-quote-book";
import DemoQuoteBook from "@/pages/demo-quote-book";
import WhatsNew from "@/pages/whats-new";
import Books from "@/pages/books";
import AuthorBooks from "@/pages/author-books";
import Forum from "@/pages/forum";
import ReadingTimer from "@/pages/reading-timer";
import NotFound from "@/pages/not-found";
import QuoteBooksManager from "@/pages/quote-books-manager";
import CommunitySection from "@/pages/community-section";
import MobileReader from "@/pages/mobile-reader";
import OfflineLibrary from "@/pages/offline-library";
import AuthorGamification from "@/pages/author-gamification";
import ReaderGamification from "@/pages/reader-gamification";
import RealTimeAnalytics from "@/pages/real-time-analytics";
import DataExportCenter from "@/pages/data-export-center";
import ReadingWrapped from "@/pages/reading-wrapped";
import Repository from "@/pages/repository";
import BookClubsPage from "@/pages/book-clubs-page";
import BookClubDetailPage from "@/pages/book-club-detail";
import ReadingStats from "@/pages/reading-stats";
import ReadingNow from "@/pages/reading-now";
import AIWritingAssistant from "@/pages/ai-writing-assistant";
import AuthorAnalytics from "@/pages/author-analytics";
import WritingGoals from "@/pages/writing-goals";
import ReferralDashboard from "@/pages/referral-dashboard";
import ReaderOnboarding from "@/pages/reader-onboarding";
import WritingChallenges from "@/pages/writing-challenges";
import WritingSprints from "@/pages/writing-sprints";
import AuthorQA from "@/pages/author-qa";
import CoReading from "@/pages/co-reading";
import CoReadingSession from "@/pages/co-reading-session";
import CollaborationHub from "@/pages/collaboration-hub";
import CollaborationAnalytics from "@/pages/collaboration-analytics";
import CollaborationRewards from "@/pages/collaboration-rewards";
import LearningCenter from "@/pages/learning-center";
import VoiceAI from "@/pages/voice-ai";
import WorkflowAutomation from "@/pages/workflow-automation";
import PublisherOrganizations from "@/pages/publisher-organizations";
import AIPersonalities from "@/pages/ai-personalities";
import CreateBook from "@/pages/create-book";
import FoundingMembersShowcase from "@/pages/founding-members-showcase";
import QuickQuotes from "@/pages/quick-quotes";
import BulletJournal from "@/pages/bullet-journal";
import PredictiveAnalytics from "@/pages/predictive-analytics";
import EnhancedPredictiveAnalytics from "@/pages/enhanced-predictive-analytics";
import PredictionReports from "@/pages/prediction-reports";
import CustomReportingDashboard from "@/pages/custom-reporting-dashboard";
import ProfileSettings from "@/pages/profile-settings";
import ThemeSettings from "@/pages/theme-settings";
import LanguageSettings from "@/pages/language-settings";
import PaymentManagement from "@/pages/payment-management";
import PaymentAnalytics from "@/pages/payment-analytics";
import SubscriptionManagement from "@/pages/subscription-management";
import AITestingZone from "@/pages/ai-testing-zone";
import ApiKeyTesting from "@/pages/api-key-testing";
import TierNotificationSettings from "@/pages/TierNotificationSettings";
import EmailTemplates from "@/pages/email-templates";
import TagManagement from "@/pages/tag-management";
import AuthorWritingProgress from "@/pages/author-writing-progress";
import CVBuilder from "@/pages/cv-builder";
import AuthorNotificationSettings from "@/pages/author-notification-settings";
import EnhancedRealTimeAnalytics from "@/pages/enhanced-real-time-analytics";
import TagRecommendationDemo from "@/pages/tag-recommendation-demo";
import TagRecommendations from "@/pages/tag-recommendations";
import { ReaderGuide, AuthorGuide, SelfPublisherGuide, PublisherGuide } from "@/pages/documentation-viewer";
import VipLounge from "@/pages/vip-lounge";
import EmailBroadcast from "@/pages/email-broadcast";
import UserManagement from "@/pages/user-management";
import NexusOneSelectTraits from "@/pages/nexus-one-select-traits";
import NexusOneSelectStyle from "@/pages/nexus-one-select-style";
import NexusOneCustomizePersona from "@/pages/nexus-one-customize-persona";
import NexusOneFinalize from "@/pages/nexus-one-finalize";
import CommunityGuide from "@/pages/community-guide";
import MobileGamificationDemo from "@/pages/mobile-gamification-demo";
import Connect from "@/pages/connect";
import FamilyDashboard from "@/pages/family-dashboard";
import FamilyTutor from "@/pages/family-tutor";
import MarketplaceStorefront from "@/pages/marketplace/storefront";
import CreatorDashboard from "@/pages/marketplace/creator-dashboard";
import ItemDetail from "@/pages/marketplace/item-detail";
import MarketingDashboard from "@/pages/marketing/index";
import CampaignWizard from "@/pages/marketing/campaign-wizard";
import MarketingAnalytics from "@/pages/marketing/analytics";
import BookGeneration from "@/pages/book-generation";
import CollaborationLeaderboard from "@/pages/collaboration-leaderboard";
import CollaborationSessions from "@/pages/collaboration-sessions";
import RealTimeCollaboration from "@/pages/real-time-collaboration";
import AIEditingSuggestions from "@/pages/ai-editing-suggestions";
import ContentManagement from "@/pages/content-management";
import WritingMoodTracking from "@/pages/writing-mood-tracking";
import WritingSessionTimerPage from "@/pages/writing-session-timer";
import WritingTimerPage from "@/pages/writing-timer";
import ReaderAnalytics from "@/pages/reader-analytics";
import ReaderAuthorInteraction from "@/pages/reader-author-interaction";
import PublishingDashboardPage from "@/pages/publishing-dashboard";
import OnboardingFlow from "@/pages/onboarding-flow";
import SubscriptionPage from "@/pages/subscription";
import AuthorManagement from "@/pages/author-management";
import BookCollaboration from "@/pages/book-collaboration";
import ChapterCollaboration from "@/pages/chapter-collaboration";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [path] = useLocation();

  // Show loading state
  if (isLoading) {
    return <PageLoadingState />;
  }

  // Do not mount paused/owner-only screens: their effects and queries must not run.
  const legacyDestination = legacyAppDestination(path);
  if (legacyDestination) {
    return <Redirect to={`${legacyDestination}${window.location.search}${window.location.hash}`} />;
  }
  if (path === "/login" || path === "/auth-register") {
    return <Redirect to={isAuthenticated ? "/" : path === "/login" ? "/auth/login" : "/auth/register"} />;
  }
  const pausedFeature = comingSoonFeature(path);
  if (pausedFeature) {
    const notice = <FeatureUnavailable title={pausedFeature} />;
    return isAuthenticated ? <AppLayout>{notice}</AppLayout> : notice;
  }
  if (isAuthenticated && !canShowFeature(user, path)) {
    return <AppLayout><FeatureUnavailable title="Owner access only" restricted /></AppLayout>;
  }

  // Show landing page for unauthenticated users
  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/auth/login" component={AuthLogin} />
        <Route path="/auth/register" component={AuthRegister} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/forgot-password" component={ForgotPassword} />
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/demo" component={DemoSystem} />
        <Route path="/demo-system" component={DemoSystem} />
        <Route path="/demo/:role" component={DemoOnboarding} />
        <Route path="/demo-onboarding" component={DemoOnboarding} />
        <Route path="/about" component={About} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/contact" component={Contact} />
        <Route path="/for-readers" component={ForReaders} />
        <Route path="/for-authors" component={ForAuthors} />
        <Route path="/help" component={Help} />
        <Route path="/api-docs" component={ApiDocs} />
        <Route path="/status" component={ServiceStatus} />
        <Route path="/community-forum" component={CommunityForum} />
        <Route path="/founding-members" component={FoundingMembersShowcase} />
        <Route path="/onboarding-showcase" component={OnboardingShowcase} />
        <Route path="/demo-whimsical-loading" component={DemoWhimsicalLoading} />
        <Route path="/shared/quote-book/:id" component={SharedQuoteBook} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Check if user needs onboarding (no subscription tier set yet)
  const needsOnboarding = !user?.subscriptionTier;
  
  if (needsOnboarding) {
    return (
      <AppLayout>
      <Switch>
        <Route path="/" component={EnhancedOnboardingFlow} />
        <Route component={EnhancedOnboardingFlow} />
      </Switch>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <BookInstructionScopeNotice />
      {/* Tier celebration enabled for testing */}
      <TierCelebration trigger={!!user} />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/home" component={Home} />
        <Route path="/whats-new" component={WhatsNew} />
        <Route path="/tag-intelligence-dashboard" component={TagIntelligenceDashboard} />
        <Route path="/dashboard" component={DashboardRedirect} />
        <Route path="/author-dashboard" component={AuthorDashboard} />
        <Route path="/reader-dashboard" component={ReaderDashboard} />
        <Route path="/publisher-dashboard" component={PublisherDashboard} />
        <Route path="/publisher/dashboard" component={PublisherLiveDashboard} />
        <Route path="/publisher-live-dashboard" component={PublisherLiveDashboard} />
        <Route path="/publisher-org-dashboard" component={PublisherOrgDashboard} />
        <Route path="/admin-distribution-queue" component={AdminDistributionQueue} />
        <Route path="/platform-admin" component={PlatformAdmin} />
        <Route path="/platform-owner-dashboard" component={PlatformOwnerDashboard} />
        <Route path="/verify-book" component={BookVerification} />
        <Route path="/book-editor/:bookId" component={BookEditor} />
        <Route path="/book-editor" component={BookEditor} />
        <Route path="/create-book" component={CreateBook} />
        <Route path="/book/:bookId/view" component={BookViewer} />
        <Route path="/profile" component={ProfileSettings} />
        <Route path="/theme-settings" component={ThemeSettings} />
        <Route path="/language-settings" component={LanguageSettings} />
        <Route path="/featuring-now" component={FeaturingNow} />
        <Route path="/onboarding-showcase" component={OnboardingShowcase} />
        <Route path="/settings" component={Settings} />
        <Route path="/search" component={Search} />
        <Route path="/feed" component={ActivityFeed} />
        <Route path="/activity-feed" component={ActivityFeed} />
        <Route path="/discover" component={Discover} />
        <Route path="/narration" component={Narration} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/live-sessions" component={LiveSessionsPage} />
        <Route path="/sessions" component={LiveSessionsPage} />
        <Route path="/messages" component={EnhancedMessaging} />
        <Route path="/messaging" component={MessagingPage} />
        <Route path="/enhanced-messaging" component={EnhancedMessaging} />
        <Route path="/submission-workflow" component={SubmissionWorkflowPage} />
        <Route path="/offline-writing-demo" component={OfflineWritingDemo} />
        <Route path="/offline-reading-demo" component={OfflineReadingDemo} />
        <Route path="/demo-onboarding" component={DemoOnboarding} />
        <Route path="/reader-onboarding" component={ReaderOnboarding} />

        <Route path="/free-tier" component={FreeTierLanding} />
        <Route path="/free-tier-analytics" component={FreeTierAnalytics} />
        <Route path="/my-analytics" component={FreeTierAnalytics} />
        <Route path="/pricing" component={SubscriptionComparison} />
        <Route path="/plans" component={SubscriptionComparison} />
        <Route path="/subscribe" component={Subscribe} />
        <Route path="/subscribe/success" component={Subscribe} />
        <Route path="/platform-settings" component={PlatformSettings} />
        <Route path="/platform-owner-analytics" component={PlatformOwnerAnalytics} />
        <Route path="/database-monitoring" component={DatabaseMonitoringDashboard} />
        <Route path="/founding-members" component={FoundingMembersPage} />
        <Route path="/vip-lounge" component={VipLounge} />
        <Route path="/ai-book-generation" component={BookGeneration} />
        <Route path="/email-broadcast" component={EmailBroadcast} />
        <Route path="/user-management" component={UserManagement} />
        <Route path="/nexus-one/select-traits" component={NexusOneSelectTraits} />
        <Route path="/nexus-one/select-style" component={NexusOneSelectStyle} />
        <Route path="/nexus-one/customize-persona" component={NexusOneCustomizePersona} />
        <Route path="/nexus-one/finalize" component={NexusOneFinalize} />
        <Route path="/referral-dashboard" component={ReferralDashboard} />
        <Route path="/reader-gamification" component={ReaderGamification} />
        <Route path="/author-gamification" component={AuthorGamification} />
        <Route path="/chat" component={Chat} />
        <Route path="/chat/:userId/:bookId" component={Chat} />
        <Route path="/chat/:userId" component={Chat} />
        <Route path="/community-forum" component={CommunityForum} />
        <Route path="/book-submission" component={BookSubmission} />
        <Route path="/submissions" component={BookSubmission} />
        <Route path="/books" component={Books} />
        <Route path="/author-books" component={AuthorBooks} />
        <Route path="/create-book" component={CreateBook} />
        <Route path="/new-book" component={CreateBook} />
        <Route path="/book-viewer/:bookId" component={BookViewer} />
        <Route path="/book-reader" component={BookReader} />
        <Route path="/book-reader/:bookId" component={BookReader} />
        <Route path="/books/:bookId/read" component={BookReader} />
        <Route path="/books/:bookId" component={BookReader} />
        <Route path="/forum" component={Forum} />
        <Route path="/enhanced-publisher-dashboard" component={EnhancedPublisherDashboard} />
        <Route path="/publisher-organizations" component={PublisherOrganizations} />
        <Route path="/self-publishing-marketplace" component={SelfPublishingMarketplace} />
        <Route path="/analytics" component={AnalyticsDashboard} />
        <Route path="/real-time-analytics" component={EnhancedRealTimeAnalytics} />
        <Route path="/predictive-analytics" component={EnhancedPredictiveAnalytics} />
        <Route path="/enhanced-predictive-analytics" component={EnhancedPredictiveAnalytics} />
        <Route path="/prediction-reports" component={PredictionReports} />
        <Route path="/data-export-center" component={DataExportCenter} />
        <Route path="/reading-wrapped" component={ReadingWrapped} />
        <Route path="/repository" component={Repository} />
        <Route path="/cv-builder" component={CVBuilder} />
        <Route path="/marketing" component={MarketingDashboard} />
        <Route path="/marketing/campaigns/new" component={CampaignWizard} />
        <Route path="/marketing/analytics" component={MarketingAnalytics} />
        <Route path="/custom-reporting-dashboard" component={CustomReportingDashboard} />
        <Route path="/photo-books" component={PhotoBooks} />
        <Route path="/photo-stories" component={PhotoStoryCreation} />
        <Route path="/photo-story-creation" component={PhotoStoryCreation} />
        <Route path="/collaborative-journals" component={PhotoCollaboration} />
        <Route path="/journal-sharing" component={JournalSharing} />
        <Route path="/photo-story-sharing" component={PhotoStorySharing} />
        <Route path="/blog-analytics" component={BlogAnalytics} />
        <Route path="/journal-library" component={JournalLibrary} />
        <Route path="/collaborative-quote-book" component={CollaborativeQuoteBook} />
        <Route path="/quote-book/:id" component={CollaborativeQuoteBook} />
        <Route path="/collaborative-quotes" component={CollaborativeQuoteBook} />
        <Route path="/quote-books" component={QuoteBooksManager} />
        <Route path="/quote-books/:id" component={CollaborativeQuoteBook} />
        <Route path="/quick-quotes" component={QuickQuotes} />
        <Route path="/connect" component={Connect} />
        <Route path="/community" component={CommunitySection} />
        <Route path="/community-guide" component={CommunityGuide} />
        <Route path="/shared/quote-book/:id" component={SharedQuoteBook} />
        <Route path="/group-collections" component={PhotoCollaboration} />
        <Route path="/multimedia-templates" component={PhotoStoryCreation} />
        <Route path="/photo-story-gallery" component={PhotoStoryGallery} />
        <Route path="/multimedia-tools" component={MultimediaTools} />
        <Route path="/mobile-reader" component={MobileReader} />
        <Route path="/mobile-reader/:bookId" component={MobileReader} />
        <Route path="/offline-library" component={OfflineLibrary} />
        <Route path="/book-clubs" component={BookClubsPage} />
        <Route path="/book-clubs/:id" component={BookClubDetailPage} />
        <Route path="/book-clubs-page" component={BookClubsPage} />
        <Route path="/reading-stats" component={ReadingStats} />
        <Route path="/reading-now" component={ReadingNow} />
        <Route path="/reading-timer" component={ReadingTimer} />
        <Route path="/ai-assistant" component={AIWritingAssistant} />
        <Route path="/writing-analytics" component={AuthorAnalytics} />
        <Route path="/writing-goals" component={WritingGoals} />
        <Route path="/writing-challenges" component={WritingChallenges} />
        <Route path="/writing-sprints" component={WritingSprints} />
        <Route path="/author-qa" component={AuthorQA} />
        <Route path="/co-reading/:sessionId" component={CoReadingSession} />
        <Route path="/co-reading" component={CoReading} />
        <Route path="/collaboration-hub" component={CollaborationHub} />
        <Route path="/collaboration" component={CollaborationHub} />
        <Route path="/learning-center" component={LearningCenter} />
        <Route path="/voice-ai" component={VoiceAI} />
        <Route path="/workflow-automation" component={WorkflowAutomation} />
        <Route path="/self-publishing-workflow" component={WorkflowAutomation} />
        <Route path="/ai-personalities" component={AIPersonalities} />
        <Route path="/bullet-journal" component={BulletJournal} />
        <Route path="/writer-dashboard" component={WriterDashboard} />
        <Route path="/founding-members" component={FoundingMembersShowcase} />
        <Route path="/reading-motivation-dashboard" component={UnifiedMotivationDashboard} />
        <Route path="/writing-motivation-dashboard" component={UnifiedMotivationDashboard} />
        <Route path="/writer-motivation-dashboard" component={UnifiedMotivationDashboard} />
        <Route path="/motivation-dashboard" component={UnifiedMotivationDashboard} />
        <Route path="/reader-motivation" component={ReaderMotivationDashboard} />
        <Route path="/writer-motivation" component={WriterMotivationDashboard} />
        <Route path="/writing-productivity" component={WritingProductivityDashboard} />
        <Route path="/advanced-payment" component={AdvancedPayment} />
        <Route path="/organizations" component={PublisherDashboard} />
        <Route path="/organization-dashboard" component={OrganizationDashboard} />
        <Route path="/organization-management" component={OrganizationDashboard} />
        <Route path="/revenue-analytics" component={AnalyticsDashboard} />
        <Route path="/collaboration-analytics" component={CollaborationAnalytics} />
        <Route path="/collaboration-rewards" component={CollaborationRewards} />
        <Route path="/collaboration-leaderboard" component={CollaborationLeaderboard} />
        <Route path="/collaboration-sessions" component={CollaborationSessions} />
        <Route path="/real-time-collaboration" component={RealTimeCollaboration} />
        <Route path="/ai-editing-suggestions" component={AIEditingSuggestions} />
        <Route path="/book-collaboration" component={CollaborationAnalytics} />
        <Route path="/preferences" component={Settings} />
        <Route path="/profile" component={ProfileSettings} />
        <Route path="/profile-settings" component={ProfileSettings} />
        <Route path="/payment-management" component={PaymentManagement} />
        <Route path="/payment-analytics" component={PaymentAnalytics} />
        <Route path="/subscription-management" component={SubscriptionManagement} />
        <Route path="/billing" component={PaymentManagement} />
        <Route path="/subscription" component={PaymentManagement} />
        <Route path="/ai-testing-zone" component={AITestingZone} />
        <Route path="/content-management" component={ContentManagement} />
        <Route path="/api-key-testing" component={ApiKeyTesting} />
        <Route path="/tier-notification-settings" component={TierNotificationSettings} />
        <Route path="/email-templates" component={EmailTemplates} />
        <Route path="/tag-management" component={TagManagement} />
        <Route path="/tag-explorer" component={TagExplorer} />
        <Route path="/author-writing-progress" component={AuthorWritingProgress} />
        <Route path="/author-notification-settings" component={AuthorNotificationSettings} />
        <Route path="/enhanced-real-time-analytics" component={EnhancedRealTimeAnalytics} />
        <Route path="/tag-recommendation-demo" component={TagRecommendationDemo} />
        <Route path="/tag-recommendations" component={TagRecommendations} />
        <Route path="/achievements" component={AchievementsDashboard} />
        <Route path="/achievements-dashboard" component={AchievementsDashboard} />
        <Route path="/mobile-gamification-demo" component={MobileGamificationDemo} />
        <Route path="/social-gamification" component={SocialGamification} />
        <Route path="/ai-tag-suggestions" component={AITagSuggestionsDemo} />
        <Route path="/ai-tag-suggestions-showcase" component={AITagSuggestionsShowcase} />
        <Route path="/ai-tag-demo" component={AITagSuggestionsDemo} />
        <Route path="/docs/READER.md" component={ReaderGuide} />
        <Route path="/docs/AUTHOR.md" component={AuthorGuide} />
        <Route path="/docs/features/completed/monetization/SELF_PUBLISHER.md" component={SelfPublisherGuide} />
        <Route path="/docs/features/completed/monetization/PUBLISHER.md" component={PublisherGuide} />
        
        {/* Missing routes from navigation restructure */}
        <Route path="/sales-analytics" component={AnalyticsDashboard} />
        <Route path="/author-management" component={PublisherDashboard} />
        <Route path="/publisher-dashboard" component={EnhancedPublisherDashboard} />
        <Route path="/organizational-command" component={PublisherDashboard} />
        <Route path="/multi-author-coordination" component={CollaborationHub} />
        <Route path="/enterprise-analytics" component={PlatformOwnerAnalytics} />
        <Route path="/publisher-marketplace" component={SelfPublishingMarketplace} />
        
        {/* Family Plan routes */}
        <Route path="/family" component={FamilyDashboard} />
        <Route path="/family/tutor" component={FamilyTutor} />
        
        {/* AI Content Marketplace routes */}
        <Route path="/marketplace" component={MarketplaceStorefront} />
        <Route path="/marketplace/creator" component={CreatorDashboard} />
        <Route path="/marketplace/item/:slug" component={ItemDetail} />
        <Route path="/profile/:userId" component={PublicProfile} />
        <Route path="/@:username" component={AuthorStorefront} />

        {/* Previously orphaned real pages — now surfaced */}
        <Route path="/writing-mood" component={WritingMoodTracking} />
        <Route path="/writing-session-timer" component={WritingSessionTimerPage} />
        <Route path="/writing-timer" component={WritingTimerPage} />
        <Route path="/reader-analytics" component={ReaderAnalytics} />
        <Route path="/reader-author-interaction" component={ReaderAuthorInteraction} />
        <Route path="/publishing-overview" component={PublishingDashboardPage} />
        <Route path="/onboarding-flow" component={OnboardingFlow} />
        <Route path="/plans" component={SubscriptionPage} />
        <Route path="/author-management-portal" component={AuthorManagement} />
        <Route path="/book-collaborate/:bookId" component={BookCollaboration} />
        <Route path="/book-collaborate" component={BookCollaboration} />
        <Route path="/chapter-collaborate/:chapterId" component={ChapterCollaboration} />
        <Route path="/chapter-collaborate" component={ChapterCollaboration} />

        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  useEffect(() => installPreviewSignIn(), []);
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <ThemeProvider>
          <EnhancedThemeProvider>
            <TooltipProvider>
              <AccessibilityEnhancer />
              <SafariCacheFix />
              <DeploymentVerification />
              <Router />
              <Toaster />
            </TooltipProvider>
          </EnhancedThemeProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  );
}

export default App;