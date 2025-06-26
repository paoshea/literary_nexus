import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle, Circle } from "lucide-react";

interface CommunicationStyle {
  id: number;
  name: string;
  description: string;
  characteristics: string[];
  examplePhrases: string[];
  tone: string;
  formalityLevel: string;
  emoji: string;
  isActive: boolean;
}

interface StyleCategory {
  name: string;
  description: string;
  styles: CommunicationStyle[];
}

export default function NexusOneSelectStyle() {
  const [location, setLocation] = useLocation();
  const [selectedStyle, setSelectedStyle] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // Fetch communication styles data
  const { data: styles = [], isLoading, error } = useQuery<CommunicationStyle[]>({
    queryKey: ['/api/nexus-one/communication-styles'],
  });

  // Group styles by tone/formality
  const styleCategories: StyleCategory[] = [
    {
      name: 'Professional & Authoritative',
      description: 'Commanding presence with expertise',
      styles: styles.filter((style) => style.tone === 'professional' || style.formalityLevel === 'formal')
    },
    {
      name: 'Creative & Inspirational', 
      description: 'Artistic and motivational communication',
      styles: styles.filter((style) => style.tone === 'creative' || style.tone === 'inspirational')
    },
    {
      name: 'Warm & Conversational',
      description: 'Friendly and approachable interaction',
      styles: styles.filter((style) => style.tone === 'warm' || style.formalityLevel === 'casual')
    },
    {
      name: 'Direct & Analytical',
      description: 'Clear, logical, and precise communication',
      styles: styles.filter((style) => style.tone === 'analytical' || style.tone === 'direct')
    }
  ];

  const handleStyleSelect = (styleId: number) => {
    setSelectedStyle(styleId);
  };

  const handleNext = () => {
    if (selectedStyle) {
      // Store complete style object in localStorage
      const selectedStyleObject = communicationStyles?.find(style => style.id === selectedStyle);
      localStorage.setItem('nexus-one-selected-style', JSON.stringify(selectedStyleObject));
      setLocation('/nexus-one/customize-persona');
    }
  };

  const handleBack = () => {
    setLocation('/nexus-one/select-traits');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50 dark:from-teal-950 dark:via-gray-900 dark:to-purple-950 pt-20 sm:pt-16">
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading communication styles...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50 dark:from-teal-950 dark:via-gray-900 dark:to-purple-950 pt-20 sm:pt-16">
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-12">
            <p className="text-red-600 dark:text-red-400">Error loading communication styles</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-purple-50 dark:from-teal-950 dark:via-gray-900 dark:to-purple-950 pt-20 sm:pt-16">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-teal-500 to-purple-600 rounded-xl shadow-lg">
              <div className="text-2xl">🗣️</div>
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-purple-600 bg-clip-text text-transparent">
                Step 2: Communication Style
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mt-1">
                Choose how your AI persona communicates
              </p>
            </div>
          </div>
          
          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
              ✓
            </div>
            <div className="w-12 h-1 bg-teal-600 rounded"></div>
            <div className="w-8 h-8 bg-teal-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
              2
            </div>
            <div className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded"></div>
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              3
            </div>
            <div className="w-12 h-1 bg-gray-300 dark:bg-gray-600 rounded"></div>
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-600 text-gray-500 rounded-full flex items-center justify-center text-sm font-medium">
              4
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-teal-200 dark:border-teal-800">
            <p className="text-gray-600 dark:text-gray-400">
              Select one communication style that defines how your AI persona will interact. This determines 
              their tone, formality level, and conversational approach.
            </p>
          </div>
        </div>

        {/* Communication Style Categories */}
        <div className="space-y-8">
          {styleCategories.map((category) => (
            <div key={category.name} className="space-y-4">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {category.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {category.description}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {category.styles.map((style) => {
                  const isSelected = selectedStyle === style.id;
                  
                  return (
                    <Card 
                      key={style.id}
                      className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                        isSelected 
                          ? 'ring-2 ring-teal-500 shadow-lg border-teal-200 dark:border-teal-700' 
                          : 'hover:border-teal-300 dark:hover:border-teal-600'
                      }`}
                      onClick={() => handleStyleSelect(style.id)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{style.emoji}</div>
                            <div className="flex-1">
                              <CardTitle className="text-lg flex items-center gap-2">
                                {style.name}
                                {isSelected ? (
                                  <CheckCircle className="h-5 w-5 text-teal-600" />
                                ) : (
                                  <Circle className="h-5 w-5 text-gray-400" />
                                )}
                              </CardTitle>
                              <div className="flex gap-2 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {style.tone}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {style.formalityLevel}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                          {style.description}
                        </p>
                        
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                              Key Characteristics:
                            </h4>
                            <div className="flex flex-wrap gap-1">
                              {style.characteristics.map((characteristic, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {characteristic}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                              Example Phrases:
                            </h4>
                            <div className="space-y-1">
                              {style.examplePhrases.slice(0, 2).map((phrase, idx) => (
                                <p key={idx} className="text-xs italic text-gray-500 dark:text-gray-400">
                                  "{phrase}"
                                </p>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-200 dark:border-gray-700">
          <Button
            onClick={handleBack}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Traits
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
              Step 2 of 4: Communication Style Selection
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {selectedStyle ? 'Style selected' : 'Choose one communication style to continue'}
            </p>
          </div>
          
          <Button
            onClick={handleNext}
            disabled={!selectedStyle}
            className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-purple-600 hover:from-teal-700 hover:to-purple-700"
          >
            Next: Generate Persona
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}