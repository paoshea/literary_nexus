import { useAuth } from "@/hooks/useAuth";
import AuthorAnalytics from "./author-analytics";
import ReaderAnalytics from "./reader-analytics";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function MyAnalytics() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to view your analytics dashboard.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Route authors to Author Analytics
  if (user?.isAuthor) {
    return <AuthorAnalytics />;
  }

  // All other users get Reader Analytics
  return <ReaderAnalytics />;
}