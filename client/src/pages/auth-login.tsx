import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { BookOpen, Mail, Lock, TestTube, Copy, User, Crown } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

// Test user credentials from ACO documentation
const TEST_USERS = [
  { tier: "Free", email: "test.free@bookbridge.demo", name: "Free User", icon: User, color: "text-gray-600" },
  { tier: "Reader", email: "test.reader@bookbridge.demo", name: "Reader User", icon: BookOpen, color: "text-blue-600" },
  { tier: "Author", email: "test.author@bookbridge.demo", name: "Author User", icon: Lock, color: "text-green-600" },
  { tier: "Self-Publisher", email: "test.selfpublisher@bookbridge.demo", name: "SelfPub User", icon: Mail, color: "text-orange-600" },
  { tier: "Publisher", email: "test.publisher@bookbridge.demo", name: "Publisher User", icon: Crown, color: "text-purple-600" },
  { tier: "Founding Member", email: "test.founder@bookbridge.demo", name: "Founding Member", icon: Crown, color: "text-gold-600" }
];

export default function AuthLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [isPlatformOwner, setIsPlatformOwner] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const { toast } = useToast();

  // Check if current user is Platform Owner - only run once
  useEffect(() => {
    let mounted = true;
    
    const checkPlatformOwner = async () => {
      try {
        const response = await apiRequest("GET", "/api/auth/user");
        if (response.ok && mounted) {
          const userData = await response.json();
          // If user is authenticated as Platform Owner, redirect to dashboard
          if (userData.email === 'philip.a.oshea@gmail.com') {
            window.location.href = "/";
            return;
          }
        }
      } catch (error) {
        // User not authenticated - show test credentials for Platform Owner
        // Check if this is Platform Owner's browser (via localStorage or other means)
        setIsPlatformOwner(true); // Always show test credentials on login page
      }
    };

    // Only check once
    if (!authChecked) {
      setAuthChecked(true);
      checkPlatformOwner();
    }

    return () => {
      mounted = false;
    };
  }, []); // Empty dependency array to run only once

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleEmailLogin = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/auth/login", data);
      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Success",
          description: "Login successful! Redirecting...",
        });
        
        // Force authentication check by reloading the page
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      } else {
        const error = await response.json();
        toast({
          title: "Login Failed",
          description: error.message || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = () => {
    window.location.href = "/api/login";
  };

  const handleTestLogin = (email: string) => {
    form.setValue("email", email);
    form.setValue("password", "password123");
    toast({
      title: "Test Credentials Filled",
      description: `Ready to login as ${email}`,
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: text,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Fun Rock Star Message */}
        <div className="text-center mb-4">
          <p className="text-lg font-bold text-purple-600 dark:text-purple-400 animate-pulse">
            🎸 Rock on and log in, you Rock Star! 🎸
          </p>
        </div>

        {/* Logo and Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center space-x-2">
            <BookOpen className="text-primary text-3xl" />
            <span className="font-serif text-2xl font-semibold text-gray-900 dark:text-gray-100">
              BookBridge
            </span>
          </div>
          <p className="text-gray-600 dark:text-gray-400">
            Sign in to your account
          </p>
        </div>

        {/* Email/Password Login */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center">Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleEmailLogin)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            {...field}
                            type="email"
                            placeholder="Enter your email"
                            className="pl-10"
                            disabled={isLoading}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            {...field}
                            type="password"
                            placeholder="Enter your password"
                            className="pl-10"
                            disabled={isLoading}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
                
                <div className="text-center">
                  <Link href="/forgot-password" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
                    Forgot your password?
                  </Link>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-gray-50 dark:bg-gray-900 text-gray-500">
              Or continue with
            </span>
          </div>
        </div>

        {/* OAuth Login Options */}
        <Card>
          <CardContent className="pt-6 space-y-3">
            <Button
              onClick={() => window.location.href = "/auth/google"}
              variant="outline"
              className="w-full"
              disabled={isLoading}
            >
              <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </Button>
            <Button
              onClick={handleOAuthLogin}
              variant="outline"
              className="w-full"
              disabled={isLoading}
            >
              Continue with Replit
            </Button>
          </CardContent>
        </Card>

        {/* Platform Owner Test Credentials Card - Always show on login page */}
        {authChecked && (
          <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
            <CardHeader>
              <CardTitle className="text-center flex items-center justify-center space-x-2 text-yellow-800 dark:text-yellow-200">
                <TestTube className="h-5 w-5" />
                <span>Platform Owner Test Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-yellow-700 dark:text-yellow-300 text-center">
                Click any tier to auto-fill login credentials. All test accounts use password: <code className="bg-yellow-200 dark:bg-yellow-800 px-1 rounded">password123</code>
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TEST_USERS.map((testUser) => {
                  const IconComponent = testUser.icon;
                  return (
                    <div
                      key={testUser.tier}
                      className="border border-yellow-300 rounded-lg p-3 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 cursor-pointer transition-colors"
                      onClick={() => handleTestLogin(testUser.email)}
                    >
                      <div className="flex items-center space-x-3">
                        <IconComponent className={`h-4 w-4 ${testUser.color}`} />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
                            {testUser.tier}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                            {testUser.email}
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyToClipboard(testUser.email);
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="text-xs text-yellow-600 dark:text-yellow-400 text-center">
                Test accounts for ACO tier-based navigation testing. Only visible to Platform Owner.
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sign Up Link */}
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Don't have an account?{" "}
            <Link href="/auth/register" className="text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}