import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  Users, 
  Target, 
  Sparkles, 
  Lightbulb, 
  MessageSquare, 
  FileText, 
  BookOpen,
  ChevronRight,
  Info
} from "lucide-react";

interface PersonalityTip {
  id: string;
  title: string;
  description: string;
  example: string;
  useCase: string;
}

const personalityTips = {
  mentor: {
    name: "The Mentor",
    icon: Brain,
    color: "purple",
    tips: [
      {
        id: "deep-analysis",
        title: "Deep Character Analysis",
        description: "Ask for comprehensive character backstory development",
        example: "\"Help me understand the psychological motivations behind my protagonist's actions in chapter 3\"",
        useCase: "Character development and plot consistency"
      },
      {
        id: "narrative-structure",
        title: "Narrative Structure Guidance",
        description: "Get insights on story pacing and narrative flow",
        example: "\"How can I improve the pacing in my second act to maintain reader engagement?\"",
        useCase: "Story structure and pacing optimization"
      },
      {
        id: "thematic-depth",
        title: "Thematic Exploration",
        description: "Explore deeper themes and symbolic elements",
        example: "\"What themes am I unconsciously weaving through this storyline?\"",
        useCase: "Adding depth and meaning to your work"
      }
    ]
  },
  collaborator: {
    name: "The Collaborator",
    icon: Users,
    color: "blue",
    tips: [
      {
        id: "brainstorming",
        title: "Creative Brainstorming",
        description: "Generate multiple creative solutions and ideas",
        example: "\"Let's brainstorm 10 different ways this scene could unfold\"",
        useCase: "Overcoming writer's block and exploring options"
      },
      {
        id: "dialogue-creation",
        title: "Dynamic Dialogue",
        description: "Co-create realistic and engaging conversations",
        example: "\"Help me write a heated argument between these two characters\"",
        useCase: "Writing natural, compelling dialogue"
      },
      {
        id: "world-building",
        title: "Collaborative World-Building",
        description: "Build rich, detailed fictional worlds together",
        example: "\"Let's design the culture and customs of this fantasy kingdom\"",
        useCase: "Creating immersive settings and environments"
      }
    ]
  },
  analyst: {
    name: "The Analyst",
    icon: Target,
    color: "green",
    tips: [
      {
        id: "technical-review",
        title: "Technical Writing Review",
        description: "Get precise feedback on grammar, style, and structure",
        example: "\"Analyze the sentence structure and flow in this paragraph\"",
        useCase: "Polishing prose and improving technical quality"
      },
      {
        id: "market-analysis",
        title: "Genre Analysis",
        description: "Understand genre conventions and market expectations",
        example: "\"How does my thriller compare to current market trends?\"",
        useCase: "Aligning work with genre expectations"
      },
      {
        id: "data-driven-insights",
        title: "Performance Metrics",
        description: "Get specific, measurable feedback on your writing",
        example: "\"Provide readability scores and specific improvement metrics\"",
        useCase: "Quantitative assessment and targeted improvements"
      }
    ]
  },
  storyteller: {
    name: "The Storyteller",
    icon: Sparkles,
    color: "yellow",
    tips: [
      {
        id: "narrative-magic",
        title: "Narrative Enchantment",
        description: "Infuse magical storytelling elements into your work",
        example: "\"Transform this ordinary scene into something mystical and captivating\"",
        useCase: "Adding wonder and narrative flair"
      },
      {
        id: "metaphorical-thinking",
        title: "Metaphorical Insights",
        description: "Receive advice through creative metaphors and analogies",
        example: "\"Explain plot structure using the metaphor of a musical composition\"",
        useCase: "Understanding concepts through creative comparisons"
      },
      {
        id: "inspirational-guidance",
        title: "Inspirational Storytelling",
        description: "Get motivated through narrative-driven advice",
        example: "\"Tell me a story about overcoming writer's block\"",
        useCase: "Finding motivation and creative inspiration"
      }
    ]
  }
};

interface AiPersonalityTipsProps {
  currentPersonality: string;
  onTryTip: (tip: PersonalityTip) => void;
}

export function AiPersonalityTips({ currentPersonality, onTryTip }: AiPersonalityTipsProps) {
  const [expandedTip, setExpandedTip] = useState<string | null>(null);
  
  const personality = personalityTips[currentPersonality as keyof typeof personalityTips];
  
  if (!personality) return null;

  const IconComponent = personality.icon;
  const colorClasses = {
    purple: "border-purple-200 bg-purple-50 dark:bg-purple-950 dark:border-purple-800",
    blue: "border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800",
    green: "border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800",
    yellow: "border-yellow-200 bg-yellow-50 dark:bg-yellow-950 dark:border-yellow-800"
  };

  return (
    <Card className={`${colorClasses[personality.color as keyof typeof colorClasses]} border-2`}>
      <CardHeader className="pb-3 md:pb-4">
        <div className="flex items-center gap-2 md:gap-3">
          <div className={`p-1.5 md:p-2 rounded-lg bg-${personality.color}-500 flex-shrink-0`}>
            <IconComponent className="w-4 h-4 md:w-5 md:h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base md:text-lg leading-tight">
              Tips for {personality.name}
            </CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Maximize your AI interactions with personality-specific techniques
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3 md:space-y-4">
        <Alert className="border border-opacity-60">
          <Info className="w-3.5 h-3.5 md:w-4 md:h-4" />
          <AlertDescription className="text-xs md:text-sm">
            Your Nexus personality affects how responses are delivered. Use these tips to get the most relevant help.
          </AlertDescription>
        </Alert>

        <div className="space-y-2 md:space-y-3">
          {personality.tips.map((tip) => (
            <Card 
              key={tip.id} 
              className="cursor-pointer transition-all hover:shadow-md border"
              onClick={() => setExpandedTip(expandedTip === tip.id ? null : tip.id)}
            >
              <CardHeader className="pb-2 md:pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 md:gap-2 min-w-0 flex-1">
                    <Lightbulb className="w-3.5 h-3.5 md:w-4 md:h-4 text-amber-500 flex-shrink-0" />
                    <CardTitle className="text-xs md:text-sm truncate">{tip.title}</CardTitle>
                  </div>
                  <ChevronRight 
                    className={`w-3.5 h-3.5 md:w-4 md:h-4 transition-transform flex-shrink-0 ${
                      expandedTip === tip.id ? 'rotate-90' : ''
                    }`} 
                  />
                </div>
                <CardDescription className="text-xs">
                  {tip.description}
                </CardDescription>
              </CardHeader>
              
              {expandedTip === tip.id && (
                <CardContent className="pt-0 space-y-3">
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                    <p className="text-xs font-medium mb-1">Example Prompt:</p>
                    <p className="text-xs italic text-muted-foreground">
                      {tip.example}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {tip.useCase}
                    </Badge>
                    <Button 
                      size="sm" 
                      onClick={(e) => {
                        e.stopPropagation();
                        onTryTip(tip);
                      }}
                      className="text-xs h-7"
                    >
                      Try This
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
          <div className="flex items-start gap-2">
            <MessageSquare className="w-4 h-4 mt-0.5 text-blue-500" />
            <div className="text-xs">
              <p className="font-medium mb-1">Pro Tip:</p>
              <p className="text-muted-foreground">
                The more specific your prompts, the better {personality.name} can assist you. 
                Include context about your genre, target audience, and specific goals.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}