import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Brain, CheckCircle, Sparkles, User, MessageSquare, Settings, Star } from 'lucide-react';

interface PersonaTrait {
  id: number;
  name: string;
  description: string;
  category: string;
  iconicFigureName: string;
  inspirationalQuote: string;
  emoji: string;
}

interface CommunicationStyle {
  id: number;
  name: string;
  description: string;
  category: string;
  characteristics: string[];
  examplePhrases: string[];
  tone: string;
  formalityLevel: string;
  emoji: string;
}

interface PersonaCustomization {
  name: string;
  description: string;
  creativityLevel: number;
  formalityPreference: string;
  responseLength: string;
  specialInterests: string[];
  conversationStyle: string;
  expertise: string[];
  personalityQuirks: string;
  communicationGoals: string;
}

interface CompletePersona {
  name: string;
  description: string;
  selectedTraits: PersonaTrait[];
  communicationStyle: CommunicationStyle;
  customization: PersonaCustomization;
}

const creativityLabels = {
  1: 'Conservative & Structured',
  2: 'Balanced & Reliable', 
  3: 'Moderately Creative',
  4: 'Highly Creative',
  5: 'Visionary & Experimental'
};

export default function NexusOneFinalize() {
  const [, setLocation] = useLocation();
  const [personaName, setPersonaName] = useState('');
  const [completePersona, setCompletePersona] = useState<CompletePersona | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Load stored data from previous steps
  useEffect(() => {
    const loadStoredData = () => {
      try {
        const traitsData = localStorage.getItem('nexus-one-selected-traits');
        const styleData = localStorage.getItem('nexus-one-selected-style');
        const customizationData = localStorage.getItem('nexus-one-persona-customization');

        if (!traitsData || !styleData || !customizationData) {
          toast({
            title: "Missing Data",
            description: "Please complete all previous steps first.",
            variant: "destructive"
          });
          setLocation('/nexus-one/select-traits');
          return;
        }

        const selectedTraits = JSON.parse(traitsData);
        const selectedStyle = JSON.parse(styleData);
        const customization = JSON.parse(customizationData);

        setCompletePersona({
          name: customization.name,
          description: customization.description,
          selectedTraits,
          communicationStyle: selectedStyle,
          customization
        });

        setPersonaName(customization.name);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading stored data:', error);
        toast({
          title: "Error",
          description: "Failed to load persona data. Please start over.",
          variant: "destructive"
        });
        setLocation('/nexus-one/select-traits');
      }
    };

    loadStoredData();
  }, [toast, setLocation]);

  // Mutation to save the complete persona
  const savePersonaMutation = useMutation({
    mutationFn: async (persona: CompletePersona) => {
      const response = await fetch('/api/nexus-one/save-persona', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(persona),
      });

      if (!response.ok) {
        throw new Error('Failed to save persona');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your Nexus-One persona has been created successfully.",
      });
      
      // Clear stored data
      localStorage.removeItem('nexus-one-selected-traits');
      localStorage.removeItem('nexus-one-selected-style');
      localStorage.removeItem('nexus-one-persona-customization');
      
      // Redirect to VIP Lounge
      setLocation('/vip-lounge');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save your persona. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
    if (!completePersona) return;
    
    const finalPersona = {
      ...completePersona,
      name: personaName || completePersona.name
    };

    savePersonaMutation.mutate(finalPersona);
  };

  const handleStartOver = () => {
    localStorage.removeItem('nexus-one-selected-traits');
    localStorage.removeItem('nexus-one-selected-style');
    localStorage.removeItem('nexus-one-persona-customization');
    setLocation('/nexus-one/select-traits');
  };

  if (isLoading || !completePersona) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 p-4 pt-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">Loading your persona...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 p-4 pt-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Step 4: Finalize Your Nexus-One Persona
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Review your complete AI assistant persona and save it to your VIP collection
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Traits</span>
          </div>
          <div className="w-12 h-0.5 bg-green-500"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Style</span>
          </div>
          <div className="w-12 h-0.5 bg-green-500"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Customize</span>
          </div>
          <div className="w-12 h-0.5 bg-green-500"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-semibold">✓</div>
            <span className="text-sm font-medium text-green-600 dark:text-green-400">Finalize</span>
          </div>
        </div>

        {/* Persona Name Input */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-violet-600" />
              Persona Name
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              value={personaName}
              onChange={(e) => setPersonaName(e.target.value)}
              placeholder="Enter a name for your Nexus-One persona"
              className="text-lg font-medium"
            />
          </CardContent>
        </Card>

        {/* Persona Review */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Selected Traits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-violet-600" />
                Selected Traits ({completePersona.selectedTraits.length})
              </CardTitle>
              <CardDescription>
                Personality traits that define your AI assistant
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {completePersona.selectedTraits.map((trait) => (
                  <div key={trait.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                    <span className="text-lg">{trait.emoji}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{trait.name}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {trait.category ? trait.category.replace('_', ' ') : 'Unknown'}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{trait.description || 'No description available'}</p>
                      {trait.iconicFigureName && (
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 italic">
                          Inspired by {trait.iconicFigureName}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Communication Style */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-violet-600" />
                Communication Style
              </CardTitle>
              <CardDescription>
                How your AI assistant will communicate
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-start gap-3 p-4 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                <span className="text-2xl">{completePersona.communicationStyle?.emoji || '💬'}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{completePersona.communicationStyle?.name || 'Unknown Style'}</h4>
                    <Badge variant="outline">{completePersona.communicationStyle?.category || 'General'}</Badge>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {completePersona.communicationStyle?.description || 'No description available'}
                  </p>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Characteristics:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(completePersona.communicationStyle?.characteristics || []).map((char, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {char}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Example phrases:</p>
                      <div className="mt-1 space-y-1">
                        {(completePersona.communicationStyle?.examplePhrases || []).slice(0, 2).map((phrase, index) => (
                          <p key={index} className="text-xs text-gray-600 dark:text-gray-400 italic">
                            "{phrase}"
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Customization Summary */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-violet-600" />
              Persona Customization
            </CardTitle>
            <CardDescription>
              Your detailed preferences and settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm mb-2">Basic Information</h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p><span className="font-medium">Description:</span> {completePersona.customization.description}</p>
                    <p><span className="font-medium">Creativity Level:</span> {creativityLabels[completePersona.customization.creativityLevel as keyof typeof creativityLabels]}</p>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">Communication Preferences</h4>
                  <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                    <p><span className="font-medium">Formality:</span> {completePersona.customization.formalityPreference.replace('-', ' ')}</p>
                    <p><span className="font-medium">Response Length:</span> {completePersona.customization.responseLength}</p>
                    <p><span className="font-medium">Conversation Style:</span> {completePersona.customization.conversationStyle}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-sm mb-2">Special Interests</h4>
                  <div className="flex flex-wrap gap-1">
                    {completePersona.customization.specialInterests.map((interest, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-sm mb-2">Expertise Areas</h4>
                  <div className="flex flex-wrap gap-1">
                    {completePersona.customization.expertise.map((skill, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {(completePersona.customization.personalityQuirks || completePersona.customization.communicationGoals) && (
              <>
                <Separator className="my-4" />
                <div className="space-y-3">
                  {completePersona.customization.personalityQuirks && (
                    <div>
                      <h4 className="font-medium text-sm mb-1">Personality Quirks</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {completePersona.customization.personalityQuirks}
                      </p>
                    </div>
                  )}
                  {completePersona.customization.communicationGoals && (
                    <div>
                      <h4 className="font-medium text-sm mb-1">Communication Goals</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {completePersona.customization.communicationGoals}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-between items-center">
          <div className="flex gap-3">
            <Link href="/nexus-one/customize-persona">
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Customize
              </Button>
            </Link>
            
            <Button variant="outline" onClick={handleStartOver}>
              Start Over
            </Button>
          </div>

          <Button 
            onClick={handleSave}
            disabled={!personaName.trim() || savePersonaMutation.isPending}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
          >
            {savePersonaMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Saving...
              </>
            ) : (
              <>
                <Star className="h-4 w-4" />
                Save Nexus-One Persona
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}