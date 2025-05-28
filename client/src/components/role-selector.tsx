import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Building2, Check, ArrowRight } from "lucide-react";

interface RoleSelectorProps {
  onRoleSelect: (role: string) => void;
}

const roles = [
  {
    id: "reader",
    title: "Reader",
    subtitle: "Book Lover & Learner",
    icon: BookOpen,
    color: "blue",
    description: "Access verified books with AI assistance and direct author communication",
    features: ["Free book verification", "AI-powered assistance", "Author messaging", "Community discussions"],
    pricing: { free: "Free", premium: "$9/month" }
  },
  {
    id: "author",
    title: "Author", 
    subtitle: "Writer & Creator",
    icon: Users,
    color: "green",
    description: "Create interactive books and connect directly with your readers",
    features: ["Chapter-by-chapter creation", "Reader engagement tools", "Revenue sharing", "Live sessions"],
    pricing: { starter: "$19/month", professional: "$49/month" }
  },
  {
    id: "publisher",
    title: "Publisher",
    subtitle: "Organization & Enterprise",
    icon: Building2,
    color: "purple", 
    description: "Manage multiple authors with enterprise-grade tools and analytics",
    features: ["Multi-author management", "Custom branding", "Advanced analytics", "White-label solutions"],
    pricing: { business: "$99/month", enterprise: "$999/month" }
  }
];

export function RoleSelector({ onRoleSelect }: RoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold mb-4">Choose Your Journey</h2>
        <p className="text-xl text-gray-600">Select the role that best describes you to get started</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-8">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.id;
          
          return (
            <Card 
              key={role.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                isSelected ? `ring-2 ring-${role.color}-500 shadow-lg` : ''
              }`}
              onClick={() => setSelectedRole(role.id)}
            >
              <CardHeader className="text-center">
                <div className={`mx-auto w-16 h-16 bg-${role.color}-100 rounded-full flex items-center justify-center mb-4`}>
                  <Icon className={`h-8 w-8 text-${role.color}-600`} />
                </div>
                <CardTitle className="text-xl">{role.title}</CardTitle>
                <p className="text-sm text-gray-600">{role.subtitle}</p>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-gray-700">{role.description}</p>
                
                <div className="space-y-2">
                  {role.features.slice(0, 3).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                  {role.features.length > 3 && (
                    <p className="text-xs text-gray-500">+{role.features.length - 3} more features</p>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center text-sm">
                    <span>Starting at</span>
                    <Badge variant="outline">
                      {Object.values(role.pricing)[0]}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {selectedRole && (
        <div className="text-center">
          <Button 
            size="lg"
            onClick={() => onRoleSelect(selectedRole)}
            className="px-8"
          >
            Continue as {roles.find(r => r.id === selectedRole)?.title}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}