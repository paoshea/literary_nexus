import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Image, 
  Sparkles, 
  Eye, 
  Grid, 
  Layers, 
  Camera,
  ArrowRight,
  ArrowDown,
  Palette,
  Type,
  Layout
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  caption?: string;
  storyText?: string;
  detailedDescription?: string;
  tags?: string[];
  rotation?: number;
  filters?: {
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
  };
}

interface PhotoPlacementGuidanceProps {
  uploadedPhotos: UploadedPhoto[];
  selectedTemplate: string;
  onPhotoUpdate: (photoId: string, updates: Partial<UploadedPhoto>) => void;
  className?: string;
}

const templateLayouts = {
  modern: {
    name: 'Modern Grid',
    description: 'Clean grid layout with balanced spacing',
    layouts: [
      { id: 'hero-grid', name: 'Hero + Grid', preview: '🖼️📱📱', description: 'Large hero image with smaller grid below' },
      { id: 'masonry', name: 'Masonry', preview: '🖼️📱\n📱🖼️', description: 'Pinterest-style staggered layout' },
      { id: 'card-grid', name: 'Card Grid', preview: '📱📱📱', description: 'Uniform cards with consistent spacing' }
    ]
  },
  vintage: {
    name: 'Vintage Scrapbook',
    description: 'Nostalgic layouts with decorative elements',
    layouts: [
      { id: 'polaroid', name: 'Polaroid Stack', preview: '📸📸📸', description: 'Overlapping polaroid-style photos' },
      { id: 'scrapbook', name: 'Scrapbook', preview: '📝📸\n📸📝', description: 'Mixed text and photos with frames' },
      { id: 'album', name: 'Photo Album', preview: '📖📸📸', description: 'Traditional album layout with corners' }
    ]
  },
  journal: {
    name: 'Journal Timeline',
    description: 'Chronological layout with date emphasis',
    layouts: [
      { id: 'timeline', name: 'Timeline', preview: '📅➡️📸', description: 'Date-ordered vertical timeline' },
      { id: 'diary', name: 'Diary Pages', preview: '📝\n📸', description: 'Text above, photos below like diary entries' },
      { id: 'calendar', name: 'Calendar View', preview: '📅📸📸', description: 'Calendar grid with photo highlights' }
    ]
  },
  magazine: {
    name: 'Editorial Layout',
    description: 'Professional magazine-style arrangements',
    layouts: [
      { id: 'feature', name: 'Feature Article', preview: '📰📸', description: 'Large image with text wrap' },
      { id: 'gallery', name: 'Photo Gallery', preview: '📸📸📸\n📸📸📸', description: 'Grid gallery with captions' },
      { id: 'spread', name: 'Magazine Spread', preview: '📸📝📸', description: 'Full-width photo with text overlay' }
    ]
  }
};

const aiSuggestions = [
  { type: 'caption', icon: Type, title: 'AI Caption Suggestions', description: 'Generate captions based on image content' },
  { type: 'tags', icon: Sparkles, title: 'Smart Tagging', description: 'Automatic tags from image analysis' },
  { type: 'layout', icon: Layout, title: 'Layout Optimization', description: 'Suggest best photo arrangements' },
  { type: 'color', icon: Palette, title: 'Color Harmony', description: 'Recommend color-coordinated groupings' }
];

export function PhotoPlacementGuidance({
  uploadedPhotos,
  selectedTemplate,
  onPhotoUpdate,
  className
}: PhotoPlacementGuidanceProps) {
  const [selectedLayout, setSelectedLayout] = useState('');
  const [aiSuggestionsEnabled, setAiSuggestionsEnabled] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<UploadedPhoto | null>(null);
  const [previewMode, setPreviewMode] = useState<'grid' | 'timeline' | 'magazine'>('grid');

  const currentTemplate = templateLayouts[selectedTemplate as keyof typeof templateLayouts] || templateLayouts.modern;

  useEffect(() => {
    if (currentTemplate.layouts.length > 0) {
      setSelectedLayout(currentTemplate.layouts[0].id);
    }
  }, [selectedTemplate]);

  const generateAiCaption = async (photo: UploadedPhoto) => {
    // Mock AI caption generation - in real implementation, this would call an AI service
    const mockCaptions = [
      'A beautiful moment captured in time',
      'The perfect lighting creates an amazing atmosphere',
      'This scene tells a story of adventure and discovery',
      'Natural beauty at its finest',
      'A memory worth preserving forever'
    ];
    
    const caption = mockCaptions[Math.floor(Math.random() * mockCaptions.length)];
    onPhotoUpdate(photo.id, { caption });
  };

  const generateAiTags = async (photo: UploadedPhoto) => {
    // Mock AI tag generation
    const mockTags = ['nature', 'beautiful', 'outdoor', 'scenic', 'peaceful', 'vibrant', 'memorable'];
    const selectedTags = mockTags.slice(0, 3 + Math.floor(Math.random() * 3));
    onPhotoUpdate(photo.id, { tags: selectedTags });
  };

  const optimizeLayout = () => {
    // Mock layout optimization
    console.log('Optimizing layout for', uploadedPhotos.length, 'photos in', selectedTemplate, 'template');
  };

  const PhotoPreviewGrid = ({ layout }: { layout: string }) => {
    const gridClass = layout === 'hero-grid' 
      ? 'grid grid-cols-2 gap-2' 
      : layout === 'masonry'
      ? 'columns-2 space-y-2'
      : 'grid grid-cols-3 gap-2';

    return (
      <div className={cn("w-full h-32 bg-gray-50 dark:bg-gray-800 rounded border p-2", gridClass)}>
        {uploadedPhotos.slice(0, layout === 'hero-grid' ? 4 : 6).map((photo, index) => (
          <div 
            key={photo.id} 
            className={cn(
              "relative rounded overflow-hidden",
              layout === 'hero-grid' && index === 0 ? 'row-span-2' : '',
              layout === 'masonry' ? 'break-inside-avoid' : 'aspect-square'
            )}
          >
            <img
              src={photo.preview}
              alt={`Preview ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {layout === 'hero-grid' && index === 0 && (
              <div className="absolute bottom-1 left-1">
                <Badge variant="secondary" className="text-xs">Hero</Badge>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Photo Placement & Layout
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {uploadedPhotos.length} photos • {currentTemplate.name} template
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAiSuggestionsEnabled(!aiSuggestionsEnabled)}
            className={aiSuggestionsEnabled ? 'bg-blue-50 border-blue-300' : ''}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            AI Assist
          </Button>
          <Button variant="outline" size="sm" onClick={optimizeLayout}>
            <Layout className="w-4 h-4 mr-2" />
            Optimize
          </Button>
        </div>
      </div>

      {uploadedPhotos.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center">
            <Camera className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No photos uploaded yet
            </h4>
            <p className="text-gray-600 dark:text-gray-400">
              Upload photos to see layout previews and placement guidance
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="layouts" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="layouts">Layout Options</TabsTrigger>
            <TabsTrigger value="preview">Live Preview</TabsTrigger>
            <TabsTrigger value="enhance">Photo Enhancement</TabsTrigger>
          </TabsList>
          
          <TabsContent value="layouts" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {currentTemplate.layouts.map(layout => (
                <Card 
                  key={layout.id} 
                  className={cn(
                    "cursor-pointer transition-all",
                    selectedLayout === layout.id 
                      ? "ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                      : "hover:shadow-md"
                  )}
                  onClick={() => setSelectedLayout(layout.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">{layout.name}</CardTitle>
                      <div className="text-2xl">{layout.preview.split('\n')[0]}</div>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {layout.description}
                    </p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <PhotoPreviewGrid layout={layout.id} />
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Layout Recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <Eye className="w-4 h-4 text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                      Perfect for {uploadedPhotos.length} photos
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      {selectedLayout === 'hero-grid' 
                        ? 'Use your best photo as the hero image and arrange others in a supporting grid'
                        : selectedLayout === 'timeline'
                        ? 'Arrange photos chronologically to tell your story over time'
                        : 'This layout works great for showcasing multiple photos with equal emphasis'
                      }
                    </p>
                  </div>
                </div>
                
                {uploadedPhotos.length > 6 && (
                  <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded">
                    <Grid className="w-4 h-4 text-amber-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                        Consider multiple pages
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300">
                        With {uploadedPhotos.length} photos, splitting into chapters or pages will improve readability
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="preview" className="space-y-4">
            <div className="flex justify-center gap-2 mb-4">
              <Button
                variant={previewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPreviewMode('grid')}
              >
                <Grid className="w-4 h-4 mr-2" />
                Grid View
              </Button>
              <Button
                variant={previewMode === 'timeline' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPreviewMode('timeline')}
              >
                <ArrowDown className="w-4 h-4 mr-2" />
                Timeline
              </Button>
              <Button
                variant={previewMode === 'magazine' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPreviewMode('magazine')}
              >
                <Layers className="w-4 h-4 mr-2" />
                Magazine
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Live Preview - {currentTemplate.name}</CardTitle>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  See how your photos will appear in the final story
                </p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {previewMode === 'grid' && (
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {uploadedPhotos.map((photo, index) => (
                        <div key={photo.id} className="relative group">
                          <div className="aspect-square rounded overflow-hidden">
                            <img
                              src={photo.preview}
                              alt={photo.caption || `Photo ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {photo.caption && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">
                              {photo.caption}
                            </p>
                          )}
                          <Badge className="absolute top-1 right-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            {index + 1}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {previewMode === 'timeline' && (
                    <div className="space-y-6">
                      {uploadedPhotos.map((photo, index) => (
                        <div key={photo.id} className="flex gap-4">
                          <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-8"></div>
                          <div className="flex-1">
                            <div className="w-32 h-32 rounded overflow-hidden mb-2">
                              <img
                                src={photo.preview}
                                alt={photo.caption || `Photo ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            {photo.caption && (
                              <p className="text-sm text-gray-700 dark:text-gray-300">
                                {photo.caption}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {previewMode === 'magazine' && (
                    <div className="space-y-8">
                      {uploadedPhotos.map((photo, index) => (
                        <div key={photo.id} className={cn(
                          "flex gap-6",
                          index % 2 === 0 ? "flex-row" : "flex-row-reverse"
                        )}>
                          <div className="w-1/2">
                            <div className="aspect-video rounded overflow-hidden">
                              <img
                                src={photo.preview}
                                alt={photo.caption || `Photo ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                          <div className="w-1/2 flex items-center">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                                {photo.caption || `Feature ${index + 1}`}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {photo.storyText || 'This photo captures an important moment in the story, adding visual depth and emotional connection to the narrative.'}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="enhance" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AI Suggestions Panel */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    AI Enhancement Tools
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {aiSuggestions.map(suggestion => {
                    const SuggestionIcon = suggestion.icon;
                    return (
                      <div key={suggestion.type} className="flex items-start gap-3 p-3 border rounded">
                        <SuggestionIcon className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {suggestion.title}
                          </h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">
                            {suggestion.description}
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline"
                            disabled={!aiSuggestionsEnabled}
                            onClick={() => {
                              if (suggestion.type === 'caption' && selectedPhoto) {
                                generateAiCaption(selectedPhoto);
                              } else if (suggestion.type === 'tags' && selectedPhoto) {
                                generateAiTags(selectedPhoto);
                              } else if (suggestion.type === 'layout') {
                                optimizeLayout();
                              }
                            }}
                          >
                            Apply to {selectedPhoto ? 'Selected' : 'All'}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
              
              {/* Photo Selection Panel */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Select Photo to Enhance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                    {uploadedPhotos.map(photo => (
                      <button
                        key={photo.id}
                        onClick={() => setSelectedPhoto(photo)}
                        className={cn(
                          "relative aspect-square rounded overflow-hidden border-2 transition-colors",
                          selectedPhoto?.id === photo.id
                            ? "border-blue-500 ring-2 ring-blue-200"
                            : "border-gray-300 dark:border-gray-600 hover:border-gray-400"
                        )}
                      >
                        <img
                          src={photo.preview}
                          alt="Enhancement option"
                          className="w-full h-full object-cover"
                        />
                        {selectedPhoto?.id === photo.id && (
                          <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center">
                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                              <Eye className="w-3 h-3 text-white" />
                            </div>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                  
                  {selectedPhoto && (
                    <div className="mt-4 space-y-3">
                      <div>
                        <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Caption</label>
                        <input
                          type="text"
                          value={selectedPhoto.caption || ''}
                          onChange={(e) => onPhotoUpdate(selectedPhoto.id, { caption: e.target.value })}
                          placeholder="Add a caption..."
                          className="w-full mt-1 px-3 py-2 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      
                      {selectedPhoto.tags && selectedPhoto.tags.length > 0 && (
                        <div>
                          <label className="text-xs font-medium text-gray-700 dark:text-gray-300">Tags</label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedPhoto.tags.map(tag => (
                              <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}