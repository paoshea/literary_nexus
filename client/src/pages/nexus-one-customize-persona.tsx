import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, Brain, MessageSquare, Settings, Sparkles } from 'lucide-react';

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

const creativityLabels = {
  1: 'Conservative & Structured',
  2: 'Balanced & Reliable', 
  3: 'Moderately Creative',
  4: 'Highly Creative',
  5: 'Visionary & Experimental'
};

const formalityOptions = [
  { value: 'very-formal', label: 'Very Formal (Academic/Professional)' },
  { value: 'formal', label: 'Formal (Business Communication)' },
  { value: 'balanced', label: 'Balanced (Adaptable Style)' },
  { value: 'casual', label: 'Casual (Friendly & Relaxed)' },
  { value: 'very-casual', label: 'Very Casual (Conversational)' }
];

const responseLengthOptions = [
  { value: 'concise', label: 'Concise (Brief & Direct)' },
  { value: 'moderate', label: 'Moderate (Balanced Detail)' },
  { value: 'detailed', label: 'Detailed (Thorough Explanations)' },
  { value: 'comprehensive', label: 'Comprehensive (In-depth Analysis)' }
];

const conversationStyleOptions = [
  { value: 'socratic', label: 'Socratic (Question-based Learning)' },
  { value: 'collaborative', label: 'Collaborative (Co-creation)' },
  { value: 'mentoring', label: 'Mentoring (Guidance-focused)' },
  { value: 'analytical', label: 'Analytical (Data-driven)' },
  { value: 'creative', label: 'Creative (Inspirational)' },
  { value: 'supportive', label: 'Supportive (Encouraging)' }
];

const interestCategories = [
  'Literature & Writing', 'Science & Technology', 'Philosophy & Ethics', 
  'Arts & Creativity', 'Business & Strategy', 'Psychology & Human Behavior',
  'History & Culture', 'Health & Wellness', 'Education & Learning',
  'Innovation & Future Trends', 'Social Issues & Change', 'Nature & Environment'
];

const expertiseAreas = [
  'Content Creation', 'Strategic Planning', 'Problem Solving', 'Research & Analysis',
  'Creative Brainstorming', 'Communication Skills', 'Leadership Development',
  'Project Management', 'Technical Writing', 'Educational Design',
  'Market Research', 'Innovation Strategy', 'Team Collaboration', 'Data Analysis'
];

export default function NexusOneCustomizePersona() {
  const [, setLocation] = useLocation();
  const [persona, setPersona] = useState<PersonaCustomization>({
    name: '',
    description: '',
    creativityLevel: 3,
    formalityPreference: 'balanced',
    responseLength: 'moderate',
    specialInterests: [],
    conversationStyle: 'collaborative',
    expertise: [],
    personalityQuirks: '',
    communicationGoals: ''
  });

  const handleInterestToggle = (interest: string) => {
    setPersona(prev => ({
      ...prev,
      specialInterests: prev.specialInterests.includes(interest)
        ? prev.specialInterests.filter(i => i !== interest)
        : [...prev.specialInterests, interest].slice(0, 5) // Max 5 interests
    }));
  };

  const handleExpertiseToggle = (skill: string) => {
    setPersona(prev => ({
      ...prev,
      expertise: prev.expertise.includes(skill)
        ? prev.expertise.filter(s => s !== skill)
        : [...prev.expertise, skill].slice(0, 4) // Max 4 expertise areas
    }));
  };

  const handleNext = () => {
    // Store persona customization in localStorage
    localStorage.setItem('nexus-one-persona-customization', JSON.stringify(persona));
    setLocation('/nexus-one/finalize');
  };

  const canProceed = persona.name.trim() && persona.description.trim() && 
                    persona.specialInterests.length > 0 && persona.expertise.length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 p-4 pt-20">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Brain className="h-8 w-8 text-violet-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Step 3: Customize Your Nexus-One Persona
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Fine-tune your AI assistant's personality, communication style, and areas of expertise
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
          <div className="w-12 h-0.5 bg-violet-500"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-violet-500 text-white flex items-center justify-center text-sm font-semibold">3</div>
            <span className="text-sm font-medium text-violet-600 dark:text-violet-400">Customize</span>
          </div>
          <div className="w-12 h-0.5 bg-gray-200 dark:bg-gray-700"></div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 flex items-center justify-center text-sm font-semibold">4</div>
            <span className="text-sm text-gray-600 dark:text-gray-400">Finalize</span>
          </div>
        </div>

        {/* Customization Form */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-violet-600" />
                Basic Information
              </CardTitle>
              <CardDescription>
                Define your AI assistant's identity and purpose
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="persona-name">Persona Name</Label>
                <Input
                  id="persona-name"
                  placeholder="e.g., Creative Catalyst, Strategic Advisor"
                  value={persona.name}
                  onChange={(e) => setPersona(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="persona-description">Description</Label>
                <Textarea
                  id="persona-description"
                  placeholder="Describe your ideal AI assistant's role and personality..."
                  value={persona.description}
                  onChange={(e) => setPersona(prev => ({ ...prev, description: e.target.value }))}
                  className="mt-1 min-h-[100px]"
                />
              </div>

              <div>
                <Label>Creativity Level: {creativityLabels[persona.creativityLevel as keyof typeof creativityLabels]}</Label>
                <Slider
                  value={[persona.creativityLevel]}
                  onValueChange={(value) => setPersona(prev => ({ ...prev, creativityLevel: value[0] }))}
                  max={5}
                  min={1}
                  step={1}
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* Communication Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-violet-600" />
                Communication Style
              </CardTitle>
              <CardDescription>
                How your AI assistant should communicate
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Formality Level</Label>
                <Select value={persona.formalityPreference} onValueChange={(value) => setPersona(prev => ({ ...prev, formalityPreference: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {formalityOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Response Length</Label>
                <Select value={persona.responseLength} onValueChange={(value) => setPersona(prev => ({ ...prev, responseLength: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {responseLengthOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Conversation Style</Label>
                <Select value={persona.conversationStyle} onValueChange={(value) => setPersona(prev => ({ ...prev, conversationStyle: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conversationStyleOptions.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Special Interests */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-600" />
                Special Interests
              </CardTitle>
              <CardDescription>
                Select up to 5 areas of focus ({persona.specialInterests.length}/5)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {interestCategories.map(interest => (
                  <Badge
                    key={interest}
                    variant={persona.specialInterests.includes(interest) ? "default" : "outline"}
                    className={`cursor-pointer text-center justify-center py-2 ${
                      persona.specialInterests.includes(interest) 
                        ? 'bg-violet-500 hover:bg-violet-600' 
                        : 'hover:bg-violet-50 dark:hover:bg-violet-900/20'
                    }`}
                    onClick={() => handleInterestToggle(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Expertise Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-violet-600" />
                Expertise Areas
              </CardTitle>
              <CardDescription>
                Select up to 4 key expertise areas ({persona.expertise.length}/4)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {expertiseAreas.map(skill => (
                  <Badge
                    key={skill}
                    variant={persona.expertise.includes(skill) ? "default" : "outline"}
                    className={`cursor-pointer text-center justify-center py-2 ${
                      persona.expertise.includes(skill)
                        ? 'bg-indigo-500 hover:bg-indigo-600'
                        : 'hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                    }`}
                    onClick={() => handleExpertiseToggle(skill)}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Customization */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Advanced Customization</CardTitle>
            <CardDescription>
              Optional: Add personality quirks and communication goals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="personality-quirks">Personality Quirks</Label>
              <Textarea
                id="personality-quirks"
                placeholder="e.g., Uses analogies from nature, always asks follow-up questions, enjoys wordplay..."
                value={persona.personalityQuirks}
                onChange={(e) => setPersona(prev => ({ ...prev, personalityQuirks: e.target.value }))}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="communication-goals">Communication Goals</Label>
              <Textarea
                id="communication-goals"
                placeholder="e.g., Help me think through complex problems, provide encouragement during creative blocks..."
                value={persona.communicationGoals}
                onChange={(e) => setPersona(prev => ({ ...prev, communicationGoals: e.target.value }))}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Link href="/nexus-one/select-style">
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Communication Style
            </Button>
          </Link>

          <Button 
            onClick={handleNext}
            disabled={!canProceed}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700"
          >
            Continue to Finalization
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}