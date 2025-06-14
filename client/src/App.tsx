import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { ErrorBoundary } from "@/components/error-boundary";
import { PageLoadingState } from "@/components/loading-states";
import { ThemeProvider } from "@/components/theme-provider";
import { DashboardRedirect } from "@/components/dashboard-redirect";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import AuthorDashboard from "@/pages/author-dashboard";
import ReaderDashboard from "@/pages/reader-dashboard";
import PublisherDashboard from "@/pages/publisher-dashboard";
import EnhancedPublisherDashboard from "@/pages/enhanced-publisher-dashboard";
import BookVerification from "@/pages/book-verification";
import BookEditor from "@/pages/book-editor";
import BookViewer from "@/pages/book-viewer";
import BookReader from "@/pages/book-reader";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import Chat from "@/pages/chat";
import Community from "@/pages/community";
import PlatformAdmin from "@/pages/platform-admin";
import OnboardingFlow from "@/pages/onboarding-flow";
import DemoOnboarding from "@/pages/demo-onboarding";
import AuthLogin from "@/pages/auth-login";
import AuthRegister from "@/pages/auth-register";
import AdminLogin from "@/pages/admin-login";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import Search from "@/pages/search";
import Notifications from "@/pages/notifications";
import LiveSessionsPage from "@/pages/live-sessions-page";
import MessagingPage from "@/pages/messaging-page";
import SubmissionWorkflowPage from "@/pages/submission-workflow-page";
import ReadingAnalyticsPage from "@/pages/reading-analytics-page";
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
import BookSubmission from "@/pages/book-submission";
import EnhancedMessaging from "@/pages/enhanced-messaging";
import Subscription from "@/pages/subscription";
import Achievements from "@/pages/achievements";
import CollaborationRewards from "@/pages/collaboration-rewards";
import CollaborationLeaderboard from "@/pages/collaboration-leaderboard";
import FeaturingNow from "@/pages/featuring-now";
import ComingSoon from "@/pages/coming-soon";
import { AppLayout } from "@/components/app-layout";
import { UsageDashboard } from "@/components/usage-dashboard";
import PublishingDashboard from "@/pages/publishing-dashboard";
import EmojiReactionsDemo from "@/pages/emoji-reactions-demo";
import FoundingMembersPage from "@/pages/founding-members";
import PlatformSettings from "@/pages/platform-settings";
import PlatformOwnerAnalytics from "@/pages/platform-owner-analytics";
import AIWritingAssistant from "@/pages/ai-writing-assistant";
import WritingTimerPage from "@/pages/writing-timer";
import AiAssistant from "@/pages/ai-assistant";
import WritingProductivityDashboard from "@/pages/writing-productivity-dashboard";
import AiEditingSuggestions from "@/pages/ai-editing-suggestions";
import CreateBook from "@/pages/create-book";
import CollaborationDemo from "@/pages/collaboration-demo";
import EffectsShowcase from "@/pages/effects-showcase";
import EnhancedFeaturesDemo from "@/pages/enhanced-features-demo";
import PhaseOneFeaturesPage from "@/pages/phase-one-features";
import BookClubsPage from "@/pages/book-clubs-page";
import BookClubs from "@/pages/book-clubs";
import AuthorManagement from "@/pages/author-management";
import ChapterCollaboration from "@/pages/chapter-collaboration";
import BookCollaboration from "@/pages/book-collaboration";
import CollaborationHub from "@/pages/collaboration-hub";
import RealTimeCollaboration from "@/pages/real-time-collaboration";
import CollaborationSessions from "@/pages/collaboration-sessions";
import AdvancedPayment from "@/pages/advanced-payment";
import AIEditingSuggestions from "@/pages/ai-editing-suggestions";
import ReaderAuthorInteraction from "@/pages/reader-author-interaction";
import BookGeneration from "@/pages/book-generation";
import ContentManagement from "@/pages/content-management";
import SelfPublishingMarketplace from "@/pages/self-publishing-marketplace";
import AnalyticsDashboard from "@/pages/analytics-dashboard";
import MyAnalytics from "@/pages/my-analytics";
import AuthorAnalytics from "@/pages/author-analytics";
import ReaderAnalytics from "@/pages/reader-analytics";
import CollaborationAnalytics from "@/pages/collaboration-analytics";
import WritingMotivationDashboard from "@/pages/writing-motivation-dashboard-clean";
import WriterMotivationDashboard from "@/pages/writer-motivation-dashboard";
import WritingMoodTracking from "@/pages/writing-mood-tracking";
import WritingSessionTimer from "@/pages/writing-session-timer";
import ReadingMotivationDashboard from "@/pages/reading-motivation-dashboard";
import ReadingMotivationDashboardMobile from "@/pages/reading-motivation-dashboard-mobile";
import ReadingMotivationDashboardMobileNew from "@/pages/reading-motivation-dashboard-mobile-new";
import ReaderMotivationSimple from "@/pages/reader-motivation-simple";
import WriterDashboardSimple from "@/pages/writer-dashboard-simple";
import PhotoBooks from "@/pages/photo-books";
import PhotoBooksDemo from "@/pages/photo-books-demo";
import PhotoStoryCreation from "@/pages/photo-story-creation-new";
import PhotoCollaboration from "@/pages/photo-collaboration";
import JournalSharing from "@/pages/journal-sharing";
import PhotoStorySharing from "@/pages/photo-story-sharing";
import BlogAnalytics from "@/pages/blog-analytics";
import JournalLibrary from "@/pages/journal-library-new";
import CollaborativeQuoteBook from "@/pages/collaborative-quote-book";
import CollaborativeQuoteBookWorking from "@/pages/collaborative-quote-book-working";
import SharedQuoteBook from "@/pages/shared-quote-book";
import DemoQuoteBook from "@/pages/demo-quote-book";
import WhatsNew from "@/pages/whats-new";
import Books from "@/pages/books";
import AuthorBooks from "@/pages/author-books";
import Forum from "@/pages/forum";
import NotFound from "@/pages/not-found";
import QuoteBooksManager from "@/pages/quote-books-manager";
import CommunitySection from "@/pages/community-section";
import MobileReader from "@/pages/mobile-reader";
import OfflineLibrary from "@/pages/offline-library";
import AuthorGamification from "@/pages/author-gamification";
import ReaderGamification from "@/pages/reader-gamification";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Show loading state
  if (isLoading) {
    return <PageLoadingState />;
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
        <Route path="/demo/quote-book" component={DemoQuoteBook} />
        <Route path="/demo" component={DemoOnboarding} />
        <Route path="/demo/:role" component={DemoOnboarding} />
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
        <Route path="/photo-books-demo" component={PhotoBooksDemo} />
        <Route path="/whats-new" component={WhatsNew} />
        <Route path="/shared/quote-book/:id" component={SharedQuoteBook} />
        <Route component={Landing} />
      </Switch>
    );
  }

  // Check if user needs onboarding (no role set yet)
  const needsOnboarding = !user?.platformRole || (user.platformRole === 'user' && !user.isAuthor);
  
  if (needsOnboarding) {
    return (
      <Switch>
        <Route path="/" component={OnboardingFlow} />
        <Route component={OnboardingFlow} />
      </Switch>
    );
  }

  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route>
        <AppLayout>
          <Switch>
            {/* Unified Dashboard Route - redirects to role-appropriate dashboard */}
            <Route path="/dashboard" component={DashboardRedirect} />
            <Route path="/author-dashboard" component={AuthorDashboard} />
        <Route path="/reader-dashboard" component={ReaderDashboard} />
        <Route path="/publisher-dashboard" component={PublisherDashboard} />
        <Route path="/platform-admin" component={PlatformAdmin} />
        <Route path="/verify-book" component={BookVerification} />
        <Route path="/book-editor/:bookId" component={BookEditor} />
        <Route path="/book-editor" component={BookEditor} />
        <Route path="/book/:bookId/view" component={BookViewer} />
        <Route path="/profile" component={Profile} />
        <Route path="/featuring-now" component={FeaturingNow} />
        <Route path="/coming-soon" component={ComingSoon} />
        <Route path="/settings" component={Settings} />
        <Route path="/search" component={Search} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/live-sessions" component={LiveSessionsPage} />
        <Route path="/sessions" component={LiveSessionsPage} />
        <Route path="/messages" component={EnhancedMessaging} />
        <Route path="/forum" component={Forum} />
        <Route path="/submissions" component={BookSubmission} />
        <Route path="/book-submission" component={BookSubmission} />
        <Route path="/subscription" component={Subscription} />
        <Route path="/achievements" component={Achievements} />
        <Route path="/usage" component={() => <UsageDashboard />} />
        <Route path="/publishing-dashboard" component={PublishingDashboard} />
        <Route path="/self-publishing-marketplace" component={EnhancedPublisherDashboard} />
        <Route path="/create-book" component={CreateBook} />
        <Route path="/ai-writing" component={AiAssistant} />
        <Route path="/ai-assistant" component={AiAssistant} />
        <Route path="/writing-timer" component={WritingTimerPage} />
        <Route path="/writing-productivity" component={WritingProductivityDashboard} />
        <Route path="/writing-motivation" component={WritingMotivationDashboard} />
        <Route path="/writing-motivation-dashboard" component={WritingMotivationDashboard} />
        <Route path="/writer/motivation" component={WriterDashboardSimple} />
        <Route path="/writer/motivation-dashboard" component={WriterDashboardSimple} />
        <Route path="/writer/dashboard" component={WriterDashboardSimple} />
        <Route path="/writing-mood-tracking" component={WritingMoodTracking} />
        <Route path="/writer/mood-tracking" component={WritingMoodTracking} />
        <Route path="/writer/session-timer" component={WritingSessionTimer} />
        <Route path="/reading-motivation" component={ReadingMotivationDashboard} />
        <Route path="/reading-motivation-dashboard" component={ReadingMotivationDashboard} />
        <Route path="/reading-motivation-mobile" component={ReadingMotivationDashboardMobile} />
        <Route path="/reading-motivation-dashboard-mobile-new" component={ReadingMotivationDashboardMobileNew} />
        <Route path="/reader/motivation" component={ReaderMotivationSimple} />
        <Route path="/reader/motivation-dashboard" component={ReaderMotivationSimple} />
        <Route path="/author-gamification" component={AuthorGamification} />
        <Route path="/reader-gamification" component={ReaderGamification} />
        <Route path="/ai-editing" component={AiAssistant} />
        <Route path="/collaboration-demo" component={CollaborationDemo} />
        <Route path="/enhanced-features" component={EnhancedFeaturesDemo} />
        <Route path="/emoji-reactions" component={EmojiReactionsDemo} />
        <Route path="/effects-showcase" component={EffectsShowcase} />
        <Route path="/founding-members" component={FoundingMembersPage} />
        <Route path="/platform-settings" component={PlatformSettings} />
        <Route path="/platform-owner-analytics" component={PlatformOwnerAnalytics} />
        <Route path="/phase-one" component={PhaseOneFeaturesPage} />
        <Route path="/book-clubs" component={BookClubs} />
        <Route path="/book-clubs-management" component={BookClubsPage} />
        <Route path="/reading-analytics" component={ReadingAnalyticsPage} />
        <Route path="/analytics-dashboard" component={AnalyticsDashboard} />
        <Route path="/author-management" component={AuthorManagement} />
        <Route path="/collaboration" component={CollaborationHub} />
        <Route path="/collaboration-rewards" component={CollaborationRewards} />
        <Route path="/collaboration-leaderboard" component={CollaborationLeaderboard} />
        <Route path="/chapter-collaboration" component={ChapterCollaboration} />
        <Route path="/book-collaboration/:bookId?" component={BookCollaboration} />
        <Route path="/books" component={Books} />
        <Route path="/author-books" component={AuthorBooks} />
        <Route path="/books/:bookId/read" component={BookReader} />
        <Route path="/mobile-reader" component={MobileReader} />
        <Route path="/mobile-reader/:bookId" component={MobileReader} />
        <Route path="/offline-library" component={OfflineLibrary} />
        <Route path="/chat/:userId/:bookId?" component={Chat} />
        <Route path="/community/:bookId" component={Community} />
        <Route path="/onboarding" component={OnboardingFlow} />
        <Route path="/profile" component={Profile} />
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
        <Route path="/whats-new" component={WhatsNew} />
        <Route path="/collaboration-sessions" component={CollaborationSessions} />
        <Route path="/collaboration/:sessionId" component={RealTimeCollaboration} />
        <Route path="/advanced-payment" component={AdvancedPayment} />
        <Route path="/publisher-dashboard" component={PublisherDashboard} />
        <Route path="/ai-editing-suggestions" component={AIEditingSuggestions} />
        <Route path="/reader-author-interaction" component={ReaderAuthorInteraction} />
        <Route path="/book-generation" component={BookGeneration} />
        <Route path="/content-management" component={ContentManagement} />
        <Route path="/self-publishing-marketplace" component={SelfPublishingMarketplace} />
        <Route path="/my-analytics" component={MyAnalytics} />
        <Route path="/author-analytics" component={AuthorAnalytics} />
        <Route path="/reader-analytics" component={ReaderAnalytics} />
        <Route path="/collaboration-analytics" component={CollaborationAnalytics} />
        <Route path="/analytics" component={AnalyticsDashboard} />
        <Route path="/photo-books" component={PhotoBooks} />
        <Route path="/photo-story-creation" component={PhotoStoryCreation} />
        <Route path="/photo-collaboration" component={PhotoCollaboration} />
        <Route path="/journal-sharing" component={JournalSharing} />
        <Route path="/photo-story-sharing" component={PhotoStorySharing} />
        <Route path="/blog-analytics" component={BlogAnalytics} />
        <Route path="/journal-library" component={JournalLibrary} />
        <Route path="/collaborative-quotes" component={CollaborativeQuoteBookWorking} />
        <Route path="/quote-books" component={QuoteBooksManager} />
        <Route path="/quote-books/:id" component={CollaborativeQuoteBookWorking} />
        <Route path="/community" component={CommunitySection} />
        <Route path="/shared/quote-book/:id" component={SharedQuoteBook} />
        <Route path="/group-collections" component={PhotoCollaboration} />
        <Route path="/multimedia-templates" component={PhotoStoryCreation} />
        <Route path="/photo-story-gallery" component={PhotoBooks} />
        <Route path="/multimedia-tools" component={PhotoStoryCreation} />
        <Route component={NotFound} />
          </Switch>
        </AppLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
