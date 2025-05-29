import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BookOpen, Users, Building2, Check, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

const roles = [
  {
    id: "reader",
    title: "Reader",
    subtitle: "Book Lover & Learner",
    icon: BookOpen,
    color: "blue",
    description: "Access verified books with AI assistance and direct author communication",
    features: [
      "Free book verification",
      "AI-powered reading assistance", 
      "Direct author messaging",
      "Community discussions",
      "Reading progress tracking",
      "Personalized recommendations"
    ],
    pricing: "Free to start, Premium at $9/month"
  },
  {
    id: "author", 
    title: "Author",
    subtitle: "Writer & Creator",
    icon: Users,
    color: "green",
    description: "Create interactive books and connect directly with your readers",
    features: [
      "Chapter-by-chapter book creation",
      "Real-time reader engagement",
      "AI writing assistance",
      "Revenue sharing opportunities",
      "Live author sessions",
      "Reader analytics and insights"
    ],
    pricing: "Starting at $19/month"
  },
  {
    id: "publisher",
    title: "Publisher",
    subtitle: "Organization & Enterprise",
    icon: Building2,
    color: "purple",
    description: "Manage multiple authors with enterprise-grade tools and analytics",
    features: [
      "Multi-author organization management",
      "Enterprise-grade analytics",
      "Custom branding and domains",
      "Advanced monetization tools",
      "Bulk content management",
      "White-label solutions"
    ],
    pricing: "Starting at $99/month"
  }
];

export default function OnboardingFlow() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const setupRoleMutation = useMutation({
    mutationFn: (roleData: { role: string; isAuthor?: boolean; platformRole?: string }) =>
      apiRequest("POST", "/api/user/setup-role", roleData),
    onSuccess: () => {
      toast({
        title: "Welcome aboard!",
        description: "Your account has been set up successfully. Let's get started!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      // Navigate to appropriate dashboard based on role
      setTimeout(() => {
        if (selectedRole === 'author') {
          setLocation('/author-dashboard');
        } else if (selectedRole === 'publisher') {
          setLocation('/publisher-dashboard');
        } else if (selectedRole === 'reader') {
          setLocation('/reader-dashboard');
        } else {
          setLocation('/');
        }
      }, 1000); // Small delay to ensure user data is updated
    },
    onError: (error: any) => {
      toast({
        title: "Setup Error",
        description: error.message || "Failed to set up your account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    setStep(2);
  };

  const handleConfirmSetup = () => {
    if (!selectedRole) return;

    const roleData = {
      role: selectedRole,
      isAuthor: selectedRole === 'author',
      platformRole: selectedRole === 'publisher' ? 'publisher' : 'user'
    };

    setupRoleMutation.mutate(roleData);
  };

  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-6 py-16">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4">
              Welcome to <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Hi {user?.firstName}! Let's set up your personalized experience. 
              Choose the role that best describes how you'd like to use our platform.
            </p>
          </div>

          <div className="max-w-6xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                
                return (
                  <Card 
                    key={role.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105 ${
                      isSelected ? `ring-2 ring-${role.color}-500 shadow-xl scale-105` : ''
                    }`}
                    onClick={() => handleRoleSelect(role.id)}
                  >
                    <CardHeader className="text-center pb-4">
                      <div className={`mx-auto w-20 h-20 bg-gradient-to-br from-${role.color}-500 to-${role.color}-600 rounded-full flex items-center justify-center mb-4 shadow-lg`}>
                        <Icon className="h-10 w-10 text-white" />
                      </div>
                      <CardTitle className="text-2xl">{role.title}</CardTitle>
                      <p className="text-gray-600">{role.subtitle}</p>
                    </CardHeader>
                    
                    <CardContent className="space-y-6">
                      <p className="text-gray-700 text-center">{role.description}</p>
                      
                      <div className="space-y-3">
                        <h4 className="font-semibold text-sm text-gray-900">Key Features:</h4>
                        {role.features.slice(0, 4).map((feature, index) => (
                          <div key={index} className="flex items-center gap-3">
                            <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm text-gray-700">{feature}</span>
                          </div>
                        ))}
                        {role.features.length > 4 && (
                          <p className="text-xs text-gray-500 pl-7">+{role.features.length - 4} more features</p>
                        )}
                      </div>

                      <div className="pt-4 border-t text-center">
                        <Badge variant="outline" className="text-sm">
                          {role.pricing}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2 && selectedRole) {
    const selectedRoleData = roles.find(r => r.id === selectedRole)!;
    const Icon = selectedRoleData.icon;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-6">
          <Card className="shadow-2xl">
            <CardHeader className="text-center pb-6">
              <div className={`mx-auto w-20 h-20 bg-gradient-to-br from-${selectedRoleData.color}-500 to-${selectedRoleData.color}-600 rounded-full flex items-center justify-center mb-6 shadow-lg`}>
                <Icon className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-3xl mb-2">Perfect Choice!</CardTitle>
              <p className="text-gray-600 text-lg">
                You've selected <strong>{selectedRoleData.title}</strong>
              </p>
            </CardHeader>
            
            <CardContent className="space-y-8">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-semibold mb-4">What happens next:</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">1</span>
                    </div>
                    <span className="text-sm">Set up your personalized dashboard</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">2</span>
                    </div>
                    <span className="text-sm">
                      {selectedRole === 'reader' && "Start verifying your first book"}
                      {selectedRole === 'author' && "Begin creating your first interactive book"}
                      {selectedRole === 'publisher' && "Set up your organization and invite authors"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">3</span>
                    </div>
                    <span className="text-sm">Connect with the community and start exploring</span>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <p className="text-gray-600">
                  Ready to transform your relationship with books?
                </p>
                <div className="flex gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    disabled={setupRoleMutation.isPending}
                  >
                    Go Back
                  </Button>
                  <Button 
                    size="lg"
                    onClick={handleConfirmSetup}
                    disabled={setupRoleMutation.isPending}
                    className="px-8"
                  >
                    {setupRoleMutation.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Setting up...
                      </>
                    ) : (
                      <>
                        Complete Setup
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}