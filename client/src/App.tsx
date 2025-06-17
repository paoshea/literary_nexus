import React, { useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { ErrorBoundary } from "@/components/error-boundary";
import { DeploymentVerification } from "@/components/deployment-verification";

import { PageLoadingState } from "@/components/loading-states";
import { ThemeProvider } from "@/components/theme-provider";
import { DashboardRedirect } from "@/components/dashboard-redirect";
import { AppLayout } from "@/components/app-layout";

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
import EnhancedOnboardingFlow from "@/pages/enhanced-onboarding-flow";
import OnboardingShowcase from "@/pages/onboarding-showcase";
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
import Subscribe from "@/pages/subscribe";
import BookSubmission from "@/pages/book-submission";
import EnhancedMessaging from "@/pages/enhanced-messaging";
import PlatformSettings from "@/pages/platform-settings";
import PlatformOwnerAnalytics from "@/pages/platform-owner-analytics";
import FoundingMembersPage from "@/pages/founding-members";
import FeaturingNowNew from "@/pages/featuring-now-new";
import ComingSoon from "@/pages/coming-soon";
import AnalyticsDashboard from "@/pages/analytics-dashboard";
import SelfPublishingMarketplace from "@/pages/self-publishing-marketplace";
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
import RealTimeAnalytics from "@/pages/real-time-analytics";
import DataExportCenter from "@/pages/data-export-center";
import BookClubsPage from "@/pages/book-clubs-page";
import ReadingStats from "@/pages/reading-stats";
import AIWritingAssistant from "@/pages/ai-writing-assistant";
import AuthorAnalytics from "@/pages/author-analytics";
import WritingGoals from "@/pages/writing-goals";
import WritingChallenges from "@/pages/writing-challenges";
import CollaborationHub from "@/pages/collaboration-hub";
import CreateBook from "@/pages/create-book";
import FoundingMembersShowcase from "@/pages/founding-members-showcase";
import PredictiveAnalytics from "@/pages/predictive-analytics";
import CustomReportingDashboard from "@/pages/custom-reporting-dashboard";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  // Comprehensive deployment routing fix
  useEffect(() => {
    const deploymentKey = "deployment-fix-2025-06-17-v7";
    const currentPath = window.location.pathname;
    
    // Skip if already processed
    if (sessionStorage.getItem(deploymentKey)) return;
    
    // Fix for unauthenticated users seeing wrong pages
    if (!isLoading && !isAuthenticated) {
      // Ensure unauthenticated users see landing page
      if (currentPath === '/platform-admin' || 
          currentPath === '/dashboard' || 
          currentPath === '/home' ||
          currentPath.startsWith('/author-') ||
          currentPath.startsWith('/publisher-') ||
          currentPath.startsWith('/reader-')) {
        console.log('Redirecting unauthenticated user to landing page');
        window.location.replace('/');
        return;
      }
    }
    
    // Fix for authenticated users
    if (!isLoading && isAuthenticated && user) {
      // Non-admin users should not see platform admin
      if (currentPath === '/platform-admin' && user.platformRole !== 'platform_owner') {
        console.log('Redirecting non-admin user from platform admin');
        window.location.replace('/');
        return;
      }
    }
    
    // Clear stale authentication cache
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    sessionStorage.setItem(deploymentKey, 'completed');
  }, [isAuthenticated, isLoading, user]);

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
        <Route path="/founding-members" component={FoundingMembersShowcase} />
        <Route path="/onboarding-showcase" component={OnboardingShowcase} />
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
        <Route path="/" component={EnhancedOnboardingFlow} />
        <Route component={EnhancedOnboardingFlow} />
      </Switch>
    );
  }

  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/home" component={Home} />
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
        <Route path="/featuring-now" component={FeaturingNowNew} />
        <Route path="/coming-soon" component={ComingSoon} />
        <Route path="/onboarding-showcase" component={OnboardingShowcase} />
        <Route path="/settings" component={Settings} />
        <Route path="/search" component={Search} />
        <Route path="/notifications" component={Notifications} />
        <Route path="/live-sessions" component={LiveSessionsPage} />
        <Route path="/sessions" component={LiveSessionsPage} />
        <Route path="/messaging" component={MessagingPage} />
        <Route path="/enhanced-messaging" component={EnhancedMessaging} />
        <Route path="/submission-workflow" component={SubmissionWorkflowPage} />
        <Route path="/reading-analytics" component={ReadingAnalyticsPage} />
        <Route path="/subscribe" component={Subscribe} />
        <Route path="/subscribe/success" component={Subscribe} />
        <Route path="/platform-settings" component={PlatformSettings} />
        <Route path="/platform-owner-analytics" component={PlatformOwnerAnalytics} />
        <Route path="/founding-members" component={FoundingMembersPage} />
        <Route path="/reader-gamification" component={ReaderGamification} />
        <Route path="/author-gamification" component={AuthorGamification} />
        <Route path="/chat" component={Chat} />
        <Route path="/chat/:chatId" component={Chat} />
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
        <Route path="/forum" component={Forum} />
        <Route path="/enhanced-publisher-dashboard" component={EnhancedPublisherDashboard} />
        <Route path="/publisher-organizations" component={EnhancedPublisherDashboard} />
        <Route path="/self-publishing-marketplace" component={SelfPublishingMarketplace} />
        <Route path="/analytics" component={AnalyticsDashboard} />
        <Route path="/real-time-analytics" component={RealTimeAnalytics} />
        <Route path="/predictive-analytics" component={PredictiveAnalytics} />
        <Route path="/data-export-center" component={DataExportCenter} />
        <Route path="/custom-reporting-dashboard" component={CustomReportingDashboard} />
        <Route path="/marketplace" component={SelfPublishingMarketplace} />
        <Route path="/photo-books" component={PhotoBooks} />
        <Route path="/photo-stories" component={JournalLibrary} />
        <Route path="/photo-story-creation" component={PhotoStoryCreation} />
        <Route path="/collaborative-journals" component={PhotoCollaboration} />
        <Route path="/journal-sharing" component={JournalSharing} />
        <Route path="/photo-story-sharing" component={PhotoStorySharing} />
        <Route path="/blog-analytics" component={BlogAnalytics} />
        <Route path="/journal-library" component={JournalLibrary} />
        <Route path="/collaborative-quote-book" component={CollaborativeQuoteBook} />
        <Route path="/quote-book/:id" component={CollaborativeQuoteBookWorking} />
        <Route path="/collaborative-quotes" component={CollaborativeQuoteBookWorking} />
        <Route path="/quote-books" component={QuoteBooksManager} />
        <Route path="/quote-books/:id" component={CollaborativeQuoteBookWorking} />
        <Route path="/community" component={CommunitySection} />
        <Route path="/shared/quote-book/:id" component={SharedQuoteBook} />
        <Route path="/group-collections" component={PhotoCollaboration} />
        <Route path="/multimedia-templates" component={PhotoStoryCreation} />
        <Route path="/photo-story-gallery" component={PhotoBooks} />
        <Route path="/multimedia-tools" component={PhotoStoryCreation} />
        <Route path="/mobile-reader" component={MobileReader} />
        <Route path="/offline-library" component={OfflineLibrary} />
        <Route path="/book-clubs" component={BookClubsPage} />
        <Route path="/reading-stats" component={ReadingStats} />
        <Route path="/ai-assistant" component={AIWritingAssistant} />
        <Route path="/author-analytics" component={AuthorAnalytics} />
        <Route path="/writing-analytics" component={AuthorAnalytics} />
        <Route path="/writing-goals" component={WritingGoals} />
        <Route path="/writing-challenges" component={WritingChallenges} />
        <Route path="/collaboration-hub" component={CollaborationHub} />
        <Route path="/founding-members" component={FoundingMembersShowcase} />
        <Route path="/organizations" component={PublisherDashboard} />
        <Route path="/revenue-analytics" component={AnalyticsDashboard} />
        <Route path="/collaboration-analytics" component={AnalyticsDashboard} />
        <Route path="/preferences" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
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