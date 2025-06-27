import { useState } from 'react';
import { AITagSuggestions } from '@/components/ai-tag-suggestions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Lightbulb, BookOpen, FileText, Quote, Camera } from 'lucide-react';

export default function AITagSuggestionsDemo() {
  const [demoContent, setDemoContent] = useState({
    book: "In the shadowy depths of Victorian London, Detective Inspector Margaret Whitmore stood at the edge of Blackfriars Bridge, watching the Thames flow like ink beneath the gaslight. The fog rolled in thick from the East End, carrying with it whispers of another unsolved murder. This one was different though - the victim bore the same peculiar marking as three others before him: a small, intricate symbol carved into the flesh just below the left ear. Margaret had seen this symbol before, not in her case files, but in the ancient manuscript her grandfather had left her - a manuscript that spoke of dark rituals and forgotten gods.",
    chapter: "Chapter 3: The Ancient Symbol\n\nMargaret traced her finger along the edge of the symbol in the manuscript. The parchment was brittle with age, yellowed like autumn leaves. According to her grandfather's notes, this marking belonged to the Order of the Crimson Dawn, a secret society that had supposedly been disbanded centuries ago. Yet here it was, appearing on murder victims in modern London. She needed to understand the connection between past and present, between the occult and the very real murders plaguing her city.",
    quote: "The only way to deal with fear is to face it head on. You cannot let it control your decisions or dictate your future. Every step forward, no matter how small, is a victory over the darkness that tries to hold you back.",
    photo_story: "Standing at the edge of the cliff, Sarah watched the sunrise paint the sky in brilliant oranges and pinks. This moment represented everything she had worked toward - the courage to leave her corporate job, the strength to pursue her passion for photography, and the wisdom to trust her instincts. The vast ocean stretched endlessly before her, full of possibilities and new adventures waiting to be discovered."
  });

  const [currentTags, setCurrentTags] = useState<string[]>([]);
  const [autoSaveMode, setAutoSaveMode] = useState(false);

  const handleTagsAccepted = (tags: string[]) => {
    setCurrentTags(prev => Array.from(new Set([...prev, ...tags])));
  };

  const removeTag = (tagToRemove: string) => {
    setCurrentTags(prev => prev.filter(tag => tag !== tagToRemove));
  };

  const contentTypes = [
    { 
      id: 'book', 
      label: 'Book Content', 
      icon: BookOpen,
      description: 'Full novel or book manuscript content'
    },
    { 
      id: 'chapter', 
      label: 'Chapter Content', 
      icon: FileText,
      description: 'Individual chapter or section'
    },
    { 
      id: 'quote', 
      label: 'Inspirational Quote', 
      icon: Quote,
      description: 'Motivational or inspirational quotes'
    },
    { 
      id: 'photo_story', 
      label: 'Photo Story', 
      icon: Camera,
      description: 'Visual storytelling with narrative'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4 flex items-center gap-3">
          <Lightbulb className="h-8 w-8 text-yellow-500" />
          AI-Powered Real-Time Tag Suggestions
        </h1>
        <p className="text-gray-600 mb-6">
          Experience intelligent tag suggestions that evolve as you write. Our AI analyzes your content 
          in real-time and provides contextual, confidence-scored tag recommendations to improve 
          discoverability and organization.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">3-Phase</div>
                <div className="text-sm text-gray-600">Analysis System</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">2-Second</div>
                <div className="text-sm text-gray-600">Debounced Updates</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">Smart</div>
                <div className="text-sm text-gray-600">Auto-Save Mode</div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Tabs defaultValue="book" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {contentTypes.map((type) => (
            <TabsTrigger key={type.id} value={type.id} className="flex items-center gap-2">
              <type.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{type.label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {contentTypes.map((type) => (
          <TabsContent key={type.id} value={type.id} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <type.icon className="h-5 w-5" />
                  {type.label} Demo
                </CardTitle>
                <p className="text-sm text-gray-600">{type.description}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Content (edit to see real-time suggestions):
                  </label>
                  <Textarea
                    value={demoContent[type.id as keyof typeof demoContent]}
                    onChange={(e) => setDemoContent(prev => ({
                      ...prev,
                      [type.id]: e.target.value
                    }))}
                    rows={6}
                    className="w-full"
                    placeholder={`Start writing your ${type.label.toLowerCase()} content here...`}
                  />
                </div>

                {currentTags.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Current Tags:</label>
                    <div className="flex flex-wrap gap-2">
                      {currentTags.map((tag, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="cursor-pointer hover:bg-red-100"
                          onClick={() => removeTag(tag)}
                        >
                          {tag} ×
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <AITagSuggestions
              contentType={type.id as 'book' | 'chapter' | 'quote' | 'photo_story'}
              contentId={1}
              text={demoContent[type.id as keyof typeof demoContent]}
              currentTags={currentTags}
              onTagsAccepted={handleTagsAccepted}
              autoSaveMode={autoSaveMode}
              onAutoSaveModeChange={setAutoSaveMode}
              className="w-full"
            />
          </TabsContent>
        ))}
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>System Features</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Analysis Phases</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>Initial:</strong> Quick analysis for early content (0-100 words)</li>
                <li>• <strong>Development:</strong> Contextual refinement (100-500 words)</li>
                <li>• <strong>Completion:</strong> Comprehensive analysis (500+ words)</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Smart Features</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Confidence scoring for each suggestion</li>
                <li>• Category-based tag organization</li>
                <li>• Auto-save mode for high-confidence tags</li>
                <li>• Real-time processing with 2-second debounce</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}