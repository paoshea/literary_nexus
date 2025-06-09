import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Camera, Upload, Type, Layout, Palette, Save, Eye, Share, X, Edit3, RotateCw, Filter, BookOpen, PenTool, Tag, Plus, Check, Clock, Calendar, ChevronLeft, ChevronRight, MapPin, Cloud, Smile, HelpCircle, FileText, Users, Star, Smartphone, ArrowDown, ArrowUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { QuickJournalSearch } from "@/components/quick-journal-search";
import { format } from "date-fns";

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  caption: string;
  storyText: string;
  rotation: number;
  filters: {
    brightness: number;
    contrast: number;
    saturation: number;
    blur: number;
  };
}

interface StoryChapter {
  id: string;
  title: string;
  content: string;
  photos: string[];
  order: number;
  date?: string;
  endDate?: string;
}

export default function PhotoStoryCreation() {
  const [storyTitle, setStoryTitle] = useState("");
  const [storyDescription, setStoryDescription] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<UploadedPhoto | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [chapters, setChapters] = useState<StoryChapter[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  // Refs for smooth scrolling
  const stepRefs = {
    setup: useRef<HTMLDivElement>(null),
    template: useRef<HTMLDivElement>(null),
    photos: useRef<HTMLDivElement>(null),
    chapters: useRef<HTMLDivElement>(null),
    preview: useRef<HTMLDivElement>(null)
  };
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Template-specific step configurations
  const getStepsForTemplate = (template: string) => {
    const baseSteps = [
      { key: 'setup', title: 'Story Setup', description: 'Basic info and title', icon: FileText },
      { key: 'template', title: 'Choose Template', description: 'Select your style', icon: Layout },
    ];

    switch (template) {
      case 'modern':
        return [
          ...baseSteps,
          { key: 'photos', title: 'Add Photos', description: 'Upload and organize images', icon: Camera },
          { key: 'chapters', title: 'Create Chapters', description: 'Write your story content', icon: BookOpen },
          { key: 'preview', title: 'Preview & Share', description: 'Review and publish', icon: Eye }
        ];
      
      case 'vintage':
        return [
          ...baseSteps,
          { key: 'photos', title: 'Select Photos', description: 'Choose images for vintage styling', icon: Camera },
          { key: 'chapters', title: 'Add Memories', description: 'Write nostalgic stories', icon: BookOpen },
          { key: 'preview', title: 'View Scrapbook', description: 'Review vintage layout', icon: Eye }
        ];
      
      case 'journal':
        return [
          ...baseSteps,
          { key: 'chapters', title: 'Journal Entries', description: 'Create daily entries first', icon: Calendar },
          { key: 'photos', title: 'Add Photos', description: 'Enhance entries with images', icon: Camera },
          { key: 'preview', title: 'Timeline View', description: 'Review chronological story', icon: Eye }
        ];
      
      case 'magazine':
        return [
          ...baseSteps,
          { key: 'chapters', title: 'Article Content', description: 'Write feature articles', icon: FileText },
          { key: 'photos', title: 'Editorial Photos', description: 'Add professional images', icon: Camera },
          { key: 'preview', title: 'Magazine Layout', description: 'Review editorial design', icon: Eye }
        ];
      
      default:
        return [
          ...baseSteps,
          { key: 'photos', title: 'Add Photos', description: 'Upload and organize', icon: Camera },
          { key: 'chapters', title: 'Create Chapters', description: 'Write your story', icon: BookOpen },
          { key: 'preview', title: 'Preview & Share', description: 'Review and publish', icon: Eye }
        ];
    }
  };

  const steps = getStepsForTemplate(selectedTemplate);

  // Smooth scroll to section
  const scrollToStep = (stepKey: keyof typeof stepRefs) => {
    const element = stepRefs[stepKey].current;
    if (element) {
      element.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start',
        inline: 'nearest'
      });
      setCurrentStep(steps.findIndex(s => s.key === stepKey));
    }
  };

  // Template-aware auto-advance logic
  const checkStepCompletion = () => {
    const currentStepKey = steps[currentStep]?.key;
    
    // Step 0: Setup completion
    if (currentStep === 0 && storyTitle && storyDescription) {
      setTimeout(() => scrollToStep('template'), 1000);
      return;
    }
    
    // Step 1: Template selection
    if (currentStep === 1 && selectedTemplate) {
      // For journal template, go to chapters first (content-driven)
      if (selectedTemplate === 'journal' || selectedTemplate === 'magazine') {
        setTimeout(() => scrollToStep('chapters'), 1000);
      } else {
        // For modern/vintage, go to photos first (visual-driven)
        setTimeout(() => scrollToStep('photos'), 1000);
      }
      return;
    }
    
    // Template-specific completion logic
    if (selectedTemplate === 'journal') {
      // Journal: Chapters → Photos → Preview
      if (currentStepKey === 'chapters' && chapters.length > 0) {
        setTimeout(() => scrollToStep('photos'), 1000);
      } else if (currentStepKey === 'photos' && uploadedPhotos.length > 0) {
        setTimeout(() => scrollToStep('preview'), 1000);
      }
    } else if (selectedTemplate === 'magazine') {
      // Magazine: Articles → Editorial Photos → Preview
      if (currentStepKey === 'chapters' && chapters.length > 0) {
        setTimeout(() => scrollToStep('photos'), 1000);
      } else if (currentStepKey === 'photos' && uploadedPhotos.length > 0) {
        setTimeout(() => scrollToStep('preview'), 1000);
      }
    } else {
      // Modern/Vintage: Photos → Chapters → Preview
      if (currentStepKey === 'photos' && uploadedPhotos.length > 0) {
        setTimeout(() => scrollToStep('chapters'), 1000);
      } else if (currentStepKey === 'chapters' && chapters.length > 0) {
        setTimeout(() => scrollToStep('preview'), 1000);
      }
    }
  };

  // Watch for step completion
  useEffect(() => {
    checkStepCompletion();
  }, [storyTitle, storyDescription, selectedTemplate, uploadedPhotos.length, chapters.length, currentStep]);

  // File upload handler
  const handleFileUpload = async (files: File[]) => {
    if (files.length === 0) return;

    for (const file of files) {
      if (file.type.startsWith('image/')) {
        const preview = URL.createObjectURL(file);
        const newPhoto: UploadedPhoto = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          file,
          preview,
          caption: '',
          storyText: '',
          rotation: 0,
          filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            blur: 0
          }
        };
        setUploadedPhotos(prev => [...prev, newPhoto]);
      }
    }
  };

  const removePhoto = (photoId: string) => {
    setUploadedPhotos(prev => prev.filter(photo => photo.id !== photoId));
    if (selectedPhoto?.id === photoId) {
      setSelectedPhoto(null);
    }
  };

  const saveStory = async () => {
    if (!storyTitle.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your photo story",
        variant: "destructive"
      });
      return;
    }

    setSaveStatus('saving');
    try {
      // Simulate save
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSaveStatus('saved');
      setLastSaved(new Date());
      
      toast({
        title: "Story saved successfully",
        description: "Your photo story has been saved with all photos and descriptions."
      });
    } catch (error) {
      setSaveStatus('unsaved');
      toast({
        title: "Save failed",
        description: "Failed to save your story. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Create Photo Story
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              Build immersive multimedia narratives with template-aware workflow
            </p>
          </div>
          <div className="lg:w-80">
            <QuickJournalSearch 
              placeholder="Search existing journals..."
              className="w-full"
              onStorySelect={(story) => {
                window.location.href = `/photo-story-creation?edit=${story.id}`;
              }}
            />
          </div>
        </div>

        {/* Mobile-Optimized Step Progress */}
        <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 -mx-2 sm:-mx-4 px-2 sm:px-4 py-3 mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
              Step {currentStep + 1} of {steps.length}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {steps[currentStep]?.description}
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-3">
            <div 
              className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>

          {/* Step Navigation - Mobile Scrollable */}
          <div className="flex overflow-x-auto pb-2 -mx-1 space-x-2 scrollbar-hide">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              const isClickable = index <= currentStep + 1;
              
              return (
                <button
                  key={step.key}
                  onClick={() => isClickable ? scrollToStep(step.key as keyof typeof stepRefs) : undefined}
                  className={`
                    flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-2 border-blue-300 dark:border-blue-600' 
                      : isCompleted
                        ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 border border-green-300 dark:border-green-600'
                        : isClickable
                          ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700'
                          : 'bg-gray-50 dark:bg-gray-900 text-gray-400 dark:text-gray-600 border border-gray-200 dark:border-gray-800 opacity-50'
                    }
                    ${!isClickable ? 'cursor-not-allowed' : 'cursor-pointer'}
                  `}
                  disabled={!isClickable}
                >
                  <Icon className="w-3 h-3" />
                  <span className="whitespace-nowrap">{step.title}</span>
                  {isCompleted && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>

          {/* Next Step Hint - Mobile */}
          <div className="flex items-center justify-between mt-3 sm:hidden">
            {currentStep > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => scrollToStep(steps[currentStep - 1].key as keyof typeof stepRefs)}
                className="flex items-center gap-1 text-xs"
              >
                <ArrowUp className="w-3 h-3" />
                Previous
              </Button>
            )}
            {currentStep < steps.length - 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => scrollToStep(steps[currentStep + 1].key as keyof typeof stepRefs)}
                className="flex items-center gap-1 text-xs ml-auto"
              >
                Next
                <ArrowDown className="w-3 h-3" />
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Sections with Scroll Anchors */}
      <div className="space-y-8 sm:space-y-12">
        {/* Story Setup Section */}
        <section ref={stepRefs.setup} className="scroll-mt-32">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Story Setup
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Story Title</label>
                <Input
                  placeholder="Enter your story title..."
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  className="text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Story Description</label>
                <Textarea
                  placeholder="Describe what your story is about..."
                  value={storyDescription}
                  onChange={(e) => setStoryDescription(e.target.value)}
                  className="text-sm sm:text-base min-h-[100px]"
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Template Selection Section */}
        <section ref={stepRefs.template} className="scroll-mt-32">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <Layout className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Choose Template
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { id: 'modern', name: 'Modern', desc: 'Clean, contemporary design', icon: Smartphone },
                  { id: 'vintage', name: 'Vintage', desc: 'Classic, nostalgic feel', icon: Star },
                  { id: 'journal', name: 'Journal', desc: 'Date-based entries', icon: Calendar },
                  { id: 'magazine', name: 'Magazine', desc: 'Editorial layout', icon: FileText }
                ].map((template) => {
                  const Icon = template.icon;
                  return (
                    <button
                      key={template.id}
                      onClick={() => setSelectedTemplate(template.id)}
                      className={`
                        p-4 rounded-lg border-2 text-left transition-all duration-200
                        ${selectedTemplate === template.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }
                      `}
                    >
                      <Icon className="w-6 h-6 mb-2 text-blue-600" />
                      <h3 className="font-medium text-sm">{template.name}</h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{template.desc}</p>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Photos Section */}
        <section ref={stepRefs.photos} className="scroll-mt-32">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                {selectedTemplate === 'vintage' ? 'Select Photos' : 
                 selectedTemplate === 'magazine' ? 'Editorial Photos' : 'Add Photos'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className={`
                  border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200
                  ${isDragging 
                    ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                `}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const files = Array.from(e.dataTransfer.files);
                  handleFileUpload(files);
                }}
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p className="text-lg font-medium mb-2">Drop photos here or click to upload</p>
                <p className="text-sm text-gray-500 mb-4">Supports JPG, PNG, WebP up to 10MB each</p>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                  className="mr-2"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Choose Files
                </Button>
              </div>
              
              {uploadedPhotos.length > 0 && (
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {uploadedPhotos.map((photo) => (
                    <div key={photo.id} className="relative group">
                      <img
                        src={photo.preview}
                        alt={photo.caption || 'Uploaded photo'}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        onClick={() => removePhoto(photo.id)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        {/* Chapters/Writing Section */}
        <section ref={stepRefs.chapters} className="scroll-mt-32">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                {selectedTemplate === 'journal' ? 'Journal Entries' :
                 selectedTemplate === 'magazine' ? 'Article Content' :
                 selectedTemplate === 'vintage' ? 'Add Memories' : 'Create Chapters'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => {
                  const newChapter: StoryChapter = {
                    id: Date.now().toString(),
                    title: selectedTemplate === 'journal' ? `Entry ${chapters.length + 1}` : `Chapter ${chapters.length + 1}`,
                    content: '',
                    photos: [],
                    order: chapters.length,
                    date: selectedTemplate === 'journal' ? new Date().toISOString().split('T')[0] : undefined
                  };
                  setChapters(prev => [...prev, newChapter]);
                }}
                className="mb-4"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add {selectedTemplate === 'journal' ? 'Entry' : 
                      selectedTemplate === 'magazine' ? 'Article' : 'Chapter'}
              </Button>
              
              {chapters.map((chapter) => (
                <div key={chapter.id} className="border rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Input
                      value={chapter.title}
                      onChange={(e) => {
                        setChapters(prev => prev.map(c => 
                          c.id === chapter.id ? { ...c, title: e.target.value } : c
                        ));
                      }}
                      className="font-medium"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setChapters(prev => prev.filter(c => c.id !== chapter.id));
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  <Textarea
                    placeholder={`Write your ${selectedTemplate === 'journal' ? 'entry' : 'chapter'} content...`}
                    value={chapter.content}
                    onChange={(e) => {
                      setChapters(prev => prev.map(c => 
                        c.id === chapter.id ? { ...c, content: e.target.value } : c
                      ));
                    }}
                    className="min-h-[150px]"
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Preview Section */}
        <section ref={stepRefs.preview} className="scroll-mt-32">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <Eye className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                {selectedTemplate === 'vintage' ? 'View Scrapbook' :
                 selectedTemplate === 'journal' ? 'Timeline View' :
                 selectedTemplate === 'magazine' ? 'Magazine Layout' : 'Preview & Share'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button onClick={saveStory} disabled={saveStatus === 'saving'}>
                  <Save className="w-4 h-4 mr-2" />
                  {saveStatus === 'saving' ? 'Saving...' : 'Save Story'}
                </Button>
                <Button variant="outline">
                  <Share className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
              
              {storyTitle && (
                <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <h3 className="font-medium text-lg mb-2">{storyTitle}</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">{storyDescription}</p>
                  <div className="text-sm text-gray-500">
                    {uploadedPhotos.length} photos • {chapters.length} {selectedTemplate === 'journal' ? 'entries' : 'chapters'}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => handleFileUpload(Array.from(e.target.files || []))}
        className="hidden"
      />

      {/* Auto-save status indicator */}
      <div className="fixed bottom-4 right-4 z-20">
        {saveStatus === 'saving' && (
          <div className="bg-blue-100 dark:bg-blue-900 border border-blue-300 dark:border-blue-600 text-blue-700 dark:text-blue-300 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
            <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
            Saving...
          </div>
        )}
        {saveStatus === 'saved' && lastSaved && (
          <div className="bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-600 text-green-700 dark:text-green-300 px-3 py-2 rounded-lg text-sm">
            Saved {format(lastSaved, 'HH:mm')}
          </div>
        )}
      </div>
    </div>
  );
}