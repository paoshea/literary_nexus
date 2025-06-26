import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Circle, ArrowRight, Users, Crown } from 'lucide-react';
import { useLocation } from 'wouter';
import { PersonaTrait } from '@shared/schema';

interface TraitCategory {
  name: string;
  description: string;
  traits: PersonaTrait[];
}

export default function NexusOneSelectTraits() {
  const [location, setLocation] = useLocation();
  const [selectedTraits, setSelectedTraits] = useState<Set<number>>(new Set());
  const queryClient = useQueryClient();

  // Fetch traits data
  const { data: traits = [], isLoading, error } = useQuery<PersonaTrait[]>({
    queryKey: ['/api/nexus-one/traits'],
  });

  // Group traits by category
  const traitCategories: TraitCategory[] = [
    {
      name: 'Intellectual & Psychological',
      description: 'Core mental and emotional capabilities',
      traits: traits.filter((trait) => trait.category === 'intellectual')
    },
    {
      name: 'Social & Relational', 
      description: 'Interpersonal connection abilities',
      traits: traits.filter((trait) => trait.category === 'social')
    },
    {
      name: 'Behavioral & Moral',
      description: 'Character and ethical foundations',
      traits: traits.filter((trait) => trait.category === 'behavioral')
    },
    {
      name: 'Presentation & Style',
      description: 'How character expresses themselves',
      traits: traits.filter((trait) => trait.category === 'presentation')
    }
  ];

  const handleTraitToggle = (traitId: number) => {
    const newSelected = new Set(selectedTraits);
    
    if (newSelected.has(traitId)) {
      newSelected.delete(traitId);
    } else {
      // Limit to maximum 5 selections
      if (newSelected.size < 5) {
        newSelected.add(traitId);
      }
    }
    
    setSelectedTraits(newSelected);
  };

  const handleNext = () => {
    if (selectedTraits.size >= 3) {
      // Store complete trait objects in localStorage for the session
      const selectedTraitObjects = Array.from(selectedTraits).map(traitId => 
        traits?.find(trait => trait.id === traitId)
      ).filter(Boolean);
      localStorage.setItem('nexus-one-selected-traits', JSON.stringify(selectedTraitObjects));
      setLocation('/nexus-one/select-style');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 dark:from-teal-950 dark:via-gray-900 dark:to-blue-950 pt-20 sm:pt-16">
        <div className="max-w-7xl mx-auto p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600 mx-auto"></div>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Loading traits...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 dark:from-teal-950 dark:via-gray-900 dark:to-blue-950 pt-20 sm:pt-16">
        <div className="max-w-7xl mx-auto p-6">
          <div className="text-center">
            <p className="text-lg text-red-600 dark:text-red-400">Error loading traits. Please try again.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-blue-50 dark:from-teal-950 dark:via-gray-900 dark:to-blue-950 pt-20 sm:pt-16">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-teal-500 to-blue-600 rounded-xl shadow-lg">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-blue-600 bg-clip-text text-transparent">
                Nexus-One Character Builder
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mt-1">
                Step 1: Select Personality Traits
              </p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-teal-200 dark:border-teal-800">
            <div className="flex items-center gap-3 mb-3">
              <Crown className="h-5 w-5 text-teal-600 dark:text-teal-400" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Choose 3-5 Core Traits
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Select the personality traits that best represent your character. Each trait is inspired by an iconic figure 
              who embodies that quality. Choose between 3-5 traits to create a balanced, compelling persona.
            </p>
            
            {/* Progress Indicator */}
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Selected: {selectedTraits.size} / 5 traits
              </span>
              <span className="text-sm text-teal-600 dark:text-teal-400">
                STEP 1 OF 4
              </span>
            </div>
            <Progress value={(selectedTraits.size / 5) * 100} className="h-2" />
          </div>
        </div>

        {/* Trait Categories */}
        <div className="space-y-8">
          {traitCategories.map((category) => (
            <div key={category.name}>
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {category.name}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {category.description}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.traits.map((trait) => {
                  const isSelected = selectedTraits.has(trait.id);
                  const canSelect = selectedTraits.size < 5 || isSelected;
                  
                  return (
                    <Card 
                      key={trait.id}
                      className={`cursor-pointer transition-all duration-200 ${
                        isSelected 
                          ? 'ring-2 ring-teal-500 border-teal-300 shadow-lg scale-105' 
                          : canSelect
                            ? 'hover:shadow-md hover:scale-102 border-gray-200 dark:border-gray-700'
                            : 'opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => canSelect && handleTraitToggle(trait.id)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">{trait.emoji}</div>
                            <div className="flex-1">
                              <CardTitle className="text-lg flex items-center gap-2">
                                {trait.name}
                                {isSelected ? (
                                  <CheckCircle className="h-5 w-5 text-teal-600" />
                                ) : (
                                  <Circle className="h-5 w-5 text-gray-400" />
                                )}
                              </CardTitle>
                              <p className="text-sm text-teal-600 dark:text-teal-400 font-medium mt-1">
                                Inspired by {trait.iconicFigureName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {trait.description}
                        </p>
                        
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                          <p className="text-xs italic text-gray-500 dark:text-gray-400">
                            "{trait.inspirationalQuote}"
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 flex justify-between items-center">
          <Button
            variant="outline"
            onClick={() => setLocation('/vip-lounge')}
            className="flex items-center gap-2"
          >
            Back to VIP Lounge
          </Button>
          
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {selectedTraits.size < 3 
                ? `Select ${3 - selectedTraits.size} more traits to continue`
                : 'Ready to proceed!'
              }
            </div>
            <Button
              onClick={handleNext}
              disabled={selectedTraits.size < 3}
              className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-700 hover:to-blue-700"
            >
              Next: Communication Style
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}