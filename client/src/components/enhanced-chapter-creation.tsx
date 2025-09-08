import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  BookOpen, 
  Calendar, 
  Image, 
  Type, 
  Palette, 
  Move,
  GripVertical,
  Trash2,
  Edit3,
  Copy,
  FileText,
  Mic,
  Download,
  Upload,
  Sparkles,
  AlignLeft,
  AlignCenter,
  AlignRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface StoryChapter {
  id: string;
  title: string;
  content: string;
  photos: string[];
  order: number;
  date?: string;
  endDate?: string;
  layout?: 'text-first' | 'image-first' | 'grid' | 'carousel';
  style: {
    textAlign: 'left' | 'center' | 'right';
    fontSize: 'small' | 'medium' | 'large';
    backgroundColor: string;
    textColor: string;
  };
  audioNotes?: string[];
  metadata?: {
    wordCount: number;
    estimatedReadTime: number;
    tags: string[];
  };
}

interface EnhancedChapterCreationProps {
  chapters: StoryChapter[];
  onChaptersChange: (chapters: StoryChapter[]) => void;
  selectedTemplate: string;
  uploadedPhotos: any[];
  className?: string;
}

const chapterLayouts: { id: string; name: string; description: string; icon: React.ElementType }[] = [
  { id: 'text-first', name: 'Text First', description: 'Text above images', icon: FileText },
  { id: 'image-first', name: 'Image First', description: 'Images above text', icon: Image },
  { id: 'grid', name: 'Grid Layout', description: 'Mixed text and images', icon: Palette },
  { id: 'carousel', name: 'Carousel', description: 'Scrollable image gallery', icon: Move }
];

const textStyles: {
  fontSize: { id: string; name: string; class: string }[];
  textAlign: { id: string; name: string; icon: React.ElementType }[];
} = {
  fontSize: [
    { id: 'small', name: 'Small', class: 'text-sm' },
    { id: 'medium', name: 'Medium', class: 'text-base' },
    { id: 'large', name: 'Large', class: 'text-lg' }
  ],
  textAlign: [
    { id: 'left', name: 'Left', icon: AlignLeft },
    { id: 'center', name: 'Center', icon: AlignCenter },
    { id: 'right', name: 'Right', icon: AlignRight }
  ]
};

export function EnhancedChapterCreation({
  chapters,
  onChaptersChange,
  selectedTemplate,
  uploadedPhotos,
  className
}: EnhancedChapterCreationProps) {
  const [newChapter, setNewChapter] = useState<Partial<StoryChapter>>({
    title: '',
    content: '',
    photos: [],
    layout: 'text-first',
    style: {
      textAlign: 'left',
      fontSize: 'medium',
      backgroundColor: '#ffffff',
      textColor: '#000000'
    }
  });
  const [isCreating, setIsCreating] = useState(false);
  const [editingChapter, setEditingChapter] = useState<string | null>(null);
  const [draggedChapter, setDraggedChapter] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createNewChapter = () => {
    if (!newChapter.title?.trim()) return;

    const chapter: StoryChapter = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: newChapter.title,
      content: newChapter.content || '',
      photos: newChapter.photos || [],
      order: chapters.length,
      layout: newChapter.layout || 'text-first',
      style: newChapter.style ?? {
        textAlign: 'left',
        fontSize: 'medium',
        backgroundColor: '#ffffff',
        textColor: '#000000'
      },
      date: selectedTemplate === 'journal' ? new Date().toISOString().split('T')[0] : undefined,
      metadata: {
        wordCount: (newChapter.content || '').split(/\s+/).filter(word => word.length > 0).length,
        estimatedReadTime: Math.ceil((newChapter.content || '').split(/\s+/).length / 200),
        tags: []
      }
    };

    onChaptersChange([...chapters, chapter]);
    setNewChapter({
      title: '',
      content: '',
      photos: [],
      layout: 'text-first',
      style: {
        textAlign: 'left',
        fontSize: 'medium',
        backgroundColor: '#ffffff',
        textColor: '#000000'
      }
    });
    setIsCreating(false);
  };

  const updateChapter = (chapterId: string, updates: Partial<StoryChapter>) => {
    const updatedChapters = chapters.map(chapter => 
      chapter.id === chapterId 
        ? { 
            ...chapter, 
            ...updates,
            style: { ...chapter.style, ...updates.style },
            metadata: {
              ...chapter.metadata,
              wordCount: updates.content ? updates.content.split(/\s+/).filter(word => word.length > 0).length : chapter.metadata?.wordCount || 0,
              estimatedReadTime: updates.content ? Math.ceil(updates.content.split(/\s+/).length / 200) : chapter.metadata?.estimatedReadTime || 0,
              tags: chapter.metadata?.tags || []
            }
          }
        : chapter
    );
    onChaptersChange(updatedChapters);
  };

  const deleteChapter = (chapterId: string) => {
    const updatedChapters = chapters.filter(chapter => chapter.id !== chapterId)
      .map((chapter, index) => ({ ...chapter, order: index }));
    onChaptersChange(updatedChapters);
  };

  const duplicateChapter = (chapterId: string) => {
    const originalChapter = chapters.find(c => c.id === chapterId);
    if (!originalChapter) return;

    const duplicatedChapter: StoryChapter = {
      ...originalChapter,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: `${originalChapter.title} (Copy)`,
      order: chapters.length
    };

    onChaptersChange([...chapters, duplicatedChapter]);
  };

  const reorderChapters = (startIndex: number, endIndex: number) => {
    const result = Array.from(chapters);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    
    const reorderedChapters = result.map((chapter, index) => ({
      ...chapter,
      order: index
    }));
    
    onChaptersChange(reorderedChapters);
  };

  const importChapterFromFile = async (file: File) => {
    const text = await file.text();
    const chapter: StoryChapter = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: file.name.replace(/\.[^/.]+$/, ""),
      content: text,
      photos: [],
      order: chapters.length,
      layout: 'text-first',
      style: {
        textAlign: 'left',
        fontSize: 'medium',
        backgroundColor: '#ffffff',
        textColor: '#000000'
      },
      metadata: {
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
        estimatedReadTime: Math.ceil(text.split(/\s+/).length / 200),
        tags: []
      }
    };

    onChaptersChange([...chapters, chapter]);
  };

  const getTemplateSpecificPlaceholder = () => {
    switch (selectedTemplate) {
      case 'journal':
        return 'What happened today? How did it make you feel?';
      case 'vintage':
        return 'Share a cherished memory or nostalgic moment...';
      case 'magazine':
        return 'Write your feature article or story section...';
      default:
        return 'Write your chapter content here...';
    }
  };

  const getTemplateSpecificTitle = () => {
    switch (selectedTemplate) {
      case 'journal':
        return 'Journal Entry';
      case 'vintage':
        return 'Memory';
      case 'magazine':
        return 'Article Section';
      default:
        return 'Chapter';
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Chapter Creation Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {getTemplateSpecificTitle()}s ({chapters.length})
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Create structured content with customizable layouts and styling
          </p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.docx"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) importChapterFromFile(file);
            }}
          />
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
          
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add {getTemplateSpecificTitle()}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New {getTemplateSpecificTitle()}</DialogTitle>
              </DialogHeader>
              
              <Tabs defaultValue="content" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="layout">Layout</TabsTrigger>
                  <TabsTrigger value="style">Style</TabsTrigger>
                </TabsList>
                
                <TabsContent value="content" className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="chapter-title">Title</Label>
                    <Input
                      id="chapter-title"
                      value={newChapter.title || ''}
                      onChange={(e) => setNewChapter({ ...newChapter, title: e.target.value })}
                      placeholder={`Enter ${getTemplateSpecificTitle().toLowerCase()} title...`}
                    />
                  </div>
                  
                  {selectedTemplate === 'journal' && (
                    <div className="space-y-2">
                      <Label htmlFor="chapter-date">Date</Label>
                      <Input
                        id="chapter-date"
                        type="date"
                        value={newChapter.date || new Date().toISOString().split('T')[0]}
                        onChange={(e) => setNewChapter({ ...newChapter, date: e.target.value })}
                      />
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="chapter-content">Content</Label>
                    <Textarea
                      id="chapter-content"
                      value={newChapter.content || ''}
                      onChange={(e) => setNewChapter({ ...newChapter, content: e.target.value })}
                      placeholder={getTemplateSpecificPlaceholder()}
                      rows={8}
                      className="min-h-[200px]"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>
                        Words: {(newChapter.content || '').split(/\s+/).filter(word => word.length > 0).length}
                      </span>
                      <span>
                        Estimated read time: {Math.ceil((newChapter.content || '').split(/\s+/).length / 200)} min
                      </span>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="layout" className="space-y-4">
                  <div className="space-y-2">
                    <Label>Layout Style</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {chapterLayouts.map(layout => {
                        const LayoutIcon = layout.icon;
                        return (
                          <button
                            key={layout.id}
                            onClick={() => setNewChapter({ ...newChapter, layout: layout.id as any })}
                            className={cn(
                              "p-3 border rounded-lg text-left transition-colors",
                              newChapter.layout === layout.id
                                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                : "border-gray-300 dark:border-gray-600 hover:border-gray-400"
                            )}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <LayoutIcon className="w-4 h-4" />
                              <span className="font-medium text-sm">{layout.name}</span>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              {layout.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Photo Selection</Label>
                    <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
                      {uploadedPhotos.map(photo => (
                        <button
                          key={photo.id}
                          onClick={() => {
                            const photos = newChapter.photos || [];
                            const isSelected = photos.includes(photo.id);
                            setNewChapter({
                              ...newChapter,
                              photos: isSelected 
                                ? photos.filter(id => id !== photo.id)
                                : [...photos, photo.id]
                            });
                          }}
                          className={cn(
                            "relative aspect-square rounded overflow-hidden border-2 transition-colors",
                            (newChapter.photos || []).includes(photo.id)
                              ? "border-blue-500"
                              : "border-gray-300 dark:border-gray-600"
                          )}
                        >
                          <img
                            src={photo.preview}
                            alt="Chapter photo option"
                            className="w-full h-full object-cover"
                          />
                          {(newChapter.photos || []).includes(photo.id) && (
                            <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">
                                  {(newChapter.photos || []).indexOf(photo.id) + 1}
                                </span>
                              </div>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="style" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Text Alignment</Label>
                      <div className="flex gap-1">
                        {textStyles.textAlign.map(align => {
                          const AlignIcon = align.icon;
                          return (
                            <button
                              key={align.id}
                              onClick={() => setNewChapter(prev => ({
                                ...prev,
                                style: {
                                  fontSize: prev.style?.fontSize || 'medium',
                                  backgroundColor: prev.style?.backgroundColor || '#ffffff',
                                  textColor: prev.style?.textColor || '#000000',
                                  textAlign: align.id as 'left' | 'center' | 'right',
                                }
                              }))}
                              className={cn(
                                "p-2 border rounded transition-colors",
                                newChapter.style?.textAlign === align.id
                                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                                  : "border-gray-300 dark:border-gray-600"
                              )}
                            >
                              <AlignIcon className="w-4 h-4" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Font Size</Label>
                      <Select
                        value={newChapter.style?.fontSize || 'medium'}
                        onValueChange={(value) => setNewChapter(prev => ({
                          ...prev,
                          style: {
                            textAlign: prev.style?.textAlign || 'left',
                            backgroundColor: prev.style?.backgroundColor || '#ffffff',
                            textColor: prev.style?.textColor || '#000000',
                            fontSize: value as 'small' | 'medium' | 'large',
                          }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {textStyles.fontSize.map(size => (
                            <SelectItem key={size.id} value={size.id}>
                              <span className={size.class}>{size.name}</span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bg-color">Background Color</Label>
                      <div className="flex gap-2">
                        <input
                          id="bg-color"
                          type="color"
                          value={newChapter.style?.backgroundColor || '#ffffff'}
                          onChange={(e) => setNewChapter(prev => ({
                            ...prev,
                            style: {
                              textAlign: prev.style?.textAlign || 'left',
                              fontSize: prev.style?.fontSize || 'medium',
                              textColor: prev.style?.textColor || '#000000',
                              backgroundColor: e.target.value,
                            }
                          }))}
                          className="w-12 h-8 border rounded"
                        />
                        <Input
                          value={newChapter.style?.backgroundColor || '#ffffff'}
                          onChange={(e) => setNewChapter(prev => ({
                            ...prev,
                            style: {
                              textAlign: prev.style?.textAlign || 'left',
                              fontSize: prev.style?.fontSize || 'medium',
                              textColor: prev.style?.textColor || '#000000',
                              backgroundColor: e.target.value,
                            }
                          }))}
                          placeholder="#ffffff"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="text-color">Text Color</Label>
                      <div className="flex gap-2">
                        <input
                          id="text-color"
                          type="color"
                          value={newChapter.style?.textColor || '#000000'}
                          onChange={(e) => setNewChapter(prev => ({
                            ...prev,
                            style: {
                              textAlign: prev.style?.textAlign || 'left',
                              fontSize: prev.style?.fontSize || 'medium',
                              backgroundColor: prev.style?.backgroundColor || '#ffffff',
                              textColor: e.target.value,
                            }
                          }))}
                          className="w-12 h-8 border rounded"
                        />
                        <Input
                          value={newChapter.style?.textColor || '#000000'}
                          onChange={(e) => setNewChapter(prev => ({
                            ...prev,
                            style: {
                              textAlign: prev.style?.textAlign || 'left',
                              fontSize: prev.style?.fontSize || 'medium',
                              backgroundColor: prev.style?.backgroundColor || '#ffffff',
                              textColor: e.target.value,
                            }
                          }))}
                          placeholder="#000000"
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
                <Button onClick={createNewChapter} disabled={!newChapter.title?.trim()}>
                  Create {getTemplateSpecificTitle()}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Chapters List */}
      <div className="space-y-4">
        {chapters.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center">
              <BookOpen className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No {getTemplateSpecificTitle().toLowerCase()}s yet
              </h4>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Start building your story by creating your first {getTemplateSpecificTitle().toLowerCase()}
              </p>
              <Button onClick={() => setIsCreating(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First {getTemplateSpecificTitle()}
              </Button>
            </CardContent>
          </Card>
        ) : (
          chapters
            .sort((a, b) => a.order - b.order)
            .map((chapter, index) => (
              <Card key={chapter.id} className="group">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="flex items-center gap-2 mt-1">
                        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                        <Badge variant="secondary" className="text-xs">
                          {index + 1}
                        </Badge>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                            {chapter.title}
                          </h4>
                          {chapter.date && (
                            <Badge variant="outline" className="text-xs">
                              <Calendar className="w-3 h-3 mr-1" />
                              {new Date(chapter.date).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>{chapter.metadata?.wordCount || 0} words</span>
                          <span>{chapter.metadata?.estimatedReadTime || 0} min read</span>
                          <span>{chapter.photos?.length || 0} photos</span>
                          <Badge variant="outline" className="text-xs">
                            {chapterLayouts.find(l => l.id === chapter.layout)?.name || 'Text First'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditingChapter(chapter.id)}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => duplicateChapter(chapter.id)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteChapter(chapter.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {chapter.content && (
                      <div className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
                        {chapter.content}
                      </div>
                    )}
                    
                    {chapter.photos && chapter.photos.length > 0 && (
                      <div className="flex gap-2 overflow-x-auto">
                        {chapter.photos.slice(0, 4).map((photoId, idx) => {
                          const photo = uploadedPhotos.find(p => p.id === photoId);
                          return photo ? (
                            <div key={photoId} className="flex-shrink-0 relative">
                              <img
                                src={photo.preview}
                                alt={`Chapter ${index + 1} photo ${idx + 1}`}
                                className="w-16 h-16 object-cover rounded border"
                              />
                              {idx === 3 && chapter.photos.length > 4 && (
                                <div className="absolute inset-0 bg-black/50 rounded flex items-center justify-center">
                                  <span className="text-white text-xs font-medium">
                                    +{chapter.photos.length - 4}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>

      {/* Quick Actions */}
      {chapters.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-4 border-t">
          <Button variant="outline" size="sm" onClick={() => setIsCreating(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Another
          </Button>
          <Button variant="outline" size="sm">
            <Sparkles className="w-4 h-4 mr-2" />
            AI Suggestions
          </Button>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Export All
          </Button>
        </div>
      )}
    </div>
  );
}