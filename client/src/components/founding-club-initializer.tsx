// client/src/components/founding-club-initializer.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Users, 
  Crown, 
  BookOpen, 
  Quote, 
  Heart,
  Sparkles,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export function FoundingClubInitializer() {
  const [isInitialized, setIsInitialized] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const initializeClubMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/book-clubs/initialize-founding-club', {
        method: 'POST'
      });

      if (!res.ok) {
        // Try to parse error payload; fall back to status text
        let message = res.statusText || 'Failed to initialize founding club';
        try {
          const data = await res.json();
          message = data?.message || data?.error || message;
        } catch {
          // ignore JSON parse errors
        }
        throw new Error(message);
      }

      // Parse response JSON if available; otherwise return empty object
      try {
        return await res.json();
      } catch {
        return {};
      }
    },
    onSuccess: () => {
      setIsInitialized(true);
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/book-clubs'] });
      toast({
        title: "Success!",
        description: "Family Book of Quotes club has been created and all Founding Members have been notified."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to initialize founding club",
        variant: "destructive"
      });
    }
  });

  const handleInitialize = () => {
    initializeClubMutation.mutate();
  };

  return (
    <Card className="border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
            <Crown className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <CardTitle className="flex items-center gap-2">
              Initialize Family Book of Quotes Club
              <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                Founding Members Only
              </Badge>
            </CardTitle>
            <CardDescription>
              Create the special book club for all Founding Members with automatic enrollment and notifications
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {isInitialized && (
          <Alert className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20">
            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-800 dark:text-green-200">
              Family Book of Quotes club has been successfully initialized! All Founding Members have been automatically enrolled and notified.
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Club Features
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <Quote className="h-3 w-3 text-amber-600" />
                  <span>Quote creation and sharing</span>
                </li>
                <li className="flex items-center gap-2">
                  <Heart className="h-3 w-3 text-amber-600" />
                  <span>Reflection on existing quotes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Users className="h-3 w-3 text-amber-600" />
                  <span>Community discussions</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="h-3 w-3 text-amber-600" />
                  <span>Wisdom sharing platform</span>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Users className="h-4 w-4" />
                Automatic Actions
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span>Creates exclusive private club</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span>Enrolls all Founding Members</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span>Sends welcome notifications</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  <span>Sets up club guidelines</span>
                </li>
              </ul>
            </div>
          </div>

          <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20">
            <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription className="text-blue-800 dark:text-blue-200">
              <strong>Note:</strong> This action will automatically create the club and send notifications to all Founding Members. 
              They will be encouraged to create quotes and engage with the existing quote repository.
            </AlertDescription>
          </Alert>

          <div className="pt-4 border-t">
            <Button 
              onClick={handleInitialize}
              disabled={initializeClubMutation.isPending || isInitialized}
              size="lg"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
            >
              {initializeClubMutation.isPending ? (
                <>
                  <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                  Initializing Family Book Club...
                </>
              ) : isInitialized ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Club Successfully Initialized
                </>
              ) : (
                <>
                  <Crown className="h-4 w-4 mr-2" />
                  Initialize Family Book of Quotes Club
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
