import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import AuthorDashboard from "@/pages/author-dashboard";
import BookVerification from "@/pages/book-verification";
import BookEditor from "@/pages/book-editor";
import Chat from "@/pages/chat";
import Community from "@/pages/community";
import PlatformAdmin from "@/pages/platform-admin";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/author-dashboard" component={AuthorDashboard} />
          <Route path="/verify-book" component={BookVerification} />
          <Route path="/book-editor/:bookId" component={BookEditor} />
          <Route path="/chat/:userId/:bookId?" component={Chat} />
          <Route path="/community/:bookId" component={Community} />
          <Route path="/platform-admin" component={PlatformAdmin} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
