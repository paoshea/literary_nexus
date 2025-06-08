import { Badge } from "@/components/ui/badge";
import { Bot, Brain, Users, Target, Sparkles } from "lucide-react";

interface NexusPersonalityBadgeProps {
  personality: string;
  showIcon?: boolean;
  variant?: "default" | "secondary" | "outline";
  size?: "sm" | "default" | "lg";
}

const personalityConfig = {
  mentor: {
    name: "The Mentor",
    icon: Brain,
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    description: "Wise & Supportive"
  },
  collaborator: {
    name: "The Collaborator", 
    icon: Users,
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    description: "Friendly & Creative"
  },
  analyst: {
    name: "The Analyst",
    icon: Target,
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    description: "Precise & Detailed"
  },
  storyteller: {
    name: "The Storyteller",
    icon: Sparkles,
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    description: "Imaginative & Inspiring"
  }
};

export function NexusPersonalityBadge({ 
  personality, 
  showIcon = true, 
  variant = "default",
  size = "default" 
}: NexusPersonalityBadgeProps) {
  const config = personalityConfig[personality as keyof typeof personalityConfig];
  
  if (!config) return null;

  const IconComponent = config.icon;
  
  return (
    <Badge 
      variant={variant}
      className={`${config.color} ${size === 'sm' ? 'text-xs px-2 py-1' : size === 'lg' ? 'text-base px-3 py-2' : ''}`}
    >
      {showIcon && <IconComponent className={`${size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} mr-1`} />}
      {config.name}
    </Badge>
  );
}