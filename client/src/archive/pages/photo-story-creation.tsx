import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Upload, Type, Layout, Palette, Save, Eye, Share, X, Edit3, RotateCw, Filter, BookOpen, PenTool, Tag, Plus, Check, Clock, Calendar, ChevronLeft, ChevronRight, MapPin, Cloud, Smile, HelpCircle, FileText, Users, Star, Smartphone, ArrowDown, ArrowUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { QuickJournalSearch } from "@/components/quick-journal-search";
import { CurrentlyWritingSection } from "@/components/currently-writing-section";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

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

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  endDate?: string;
  photos: string[];
  location?: string;
  mood?: string;
  weather?: string;
}

export default function PhotoStoryCreation() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  // Check for edit mode from URL parameters
  const urlParams = new URLSearchParams(window.location.search);
  const editStoryId = urlParams.get('edit');
  const isEditMode = !!editStoryId;
  
  const [storyTitle, setStoryTitle] = useState("");
  const [storyDescription, setStoryDescription] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<UploadedPhoto | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [storyTags, setStoryTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [chapters, setChapters] = useState<StoryChapter[]>([]);
  const [currentChapter, setCurrentChapter] = useState<StoryChapter | null>(null);
  const [overallStoryText, setOverallStoryText] = useState("");
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [currentJournalEntry, setCurrentJournalEntry] = useState<JournalEntry | null>(null);
  const [journalDate, setJournalDate] = useState(new Date().toISOString().split('T')[0]);
  const [journalEndDate, setJournalEndDate] = useState("");
  const [journalLocation, setJournalLocation] = useState("");
  const [journalMood, setJournalMood] = useState("");
  const [journalWeather, setJournalWeather] = useState("");
  const [showJournalPreview, setShowJournalPreview] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedPreviewDate, setSelectedPreviewDate] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoadingStory, setIsLoadingStory] = useState(false);
  
  // Refs for smooth scrolling
  const stepRefs = {
    setup: useRef<HTMLDivElement>(null),
    template: useRef<HTMLDivElement>(null),
    photos: useRef<HTMLDivElement>(null),
    chapters: useRef<HTMLDivElement>(null),
    preview: useRef<HTMLDivElement>(null)
  };
  
  // Template-specific state
  const [modernLayoutStyle, setModernLayoutStyle] = useState("grid");
  const [modernImageProminence, setModernImageProminence] = useState("high");
  const [vintagePhotoFilter, setVintagePhotoFilter] = useState("sepia");
  const [vintageFrameStyle, setVintageFrameStyle] = useState("classic");
  const [vintageBackgroundTexture, setVintageBackgroundTexture] = useState("paper");
  const [vintageFontStyle, setVintageFontStyle] = useState("handwriting");
  const [magazineColumnLayout, setMagazineColumnLayout] = useState("two-column");
  const [magazineSectionType, setMagazineSectionType] = useState("feature");
  const [magazinePullQuote, setMagazinePullQuote] = useState("");
  const [magazineSectionHeader, setMagazineSectionHeader] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Load existing story data if in edit mode
  useEffect(() => {
    if (isEditMode && editStoryId && isAuthenticated) {
      setIsLoadingStory(true);
      loadExistingStory(editStoryId);
    }
  }, [isEditMode, editStoryId, isAuthenticated]);

  const loadExistingStory = async (storyId: string) => {
    try {
      const response = await apiRequest('GET', `/api/photo-stories/${storyId}`);
      const storyData = await response.json();
      
      // Populate form fields
      setStoryTitle(storyData.title || '');
      setStoryDescription(storyData.description || '');
      setSelectedTemplate(storyData.template || 'modern');
      
      // Parse and load story data
      let parsedStoryData = storyData.storyData;
      if (typeof parsedStoryData === 'string') {
        try {
          parsedStoryData = JSON.parse(parsedStoryData);
        } catch (e) {
          parsedStoryData = { chapters: [], photos: [] };
        }
      }
      
      // Load chapters
      if (parsedStoryData?.chapters && Array.isArray(parsedStoryData.chapters)) {
        setChapters(parsedStoryData.chapters);
      }
      
      // Load tags
      if (Array.isArray(storyData.tags)) {
        setStoryTags(storyData.tags);
      }
      
      setSaveStatus('saved');
      setLastSaved(new Date(storyData.updatedAt || storyData.createdAt));
      
      toast({
        title: "Story loaded",
        description: `Editing: ${storyData.title || 'Untitled Story'}`
      });
      
    } catch (error) {
      console.error('Error loading story:', error);
      toast({
        title: "Failed to load story",
        description: "Could not load the story for editing",
        variant: "destructive"
      });
    } finally {
      setIsLoadingStory(false);
    }
  };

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

  // Journal helper functions
  const getNextSuggestedDate = () => {
    if (chapters.length === 0) return new Date().toISOString().split('T')[0];
    const dates = chapters.filter(c => c.date).map(c => new Date(c.date!));
    if (dates.length === 0) return new Date().toISOString().split('T')[0];
    
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    latestDate.setDate(latestDate.getDate() + 1);
    return latestDate.toISOString().split('T')[0];
  };

  const getJournalStreak = () => {
    if (chapters.length === 0) return 0;
    const dates = chapters.filter(c => c.date && c.content.trim().length > 0)
      .map(c => new Date(c.date!))
      .sort((a, b) => b.getTime() - a.getTime());
    
    if (dates.length === 0) return 0;
    
    let streak = 1;
    for (let i = 1; i < dates.length; i++) {
      const dayDiff = Math.floor((dates[i-1].getTime() - dates[i].getTime()) / (1000 * 60 * 60 * 24));
      if (dayDiff === 1) streak++;
      else break;
    }
    return streak;
  };

  const getDaysSinceLastEntry = () => {
    if (chapters.length === 0) return 0;
    const dates = chapters.filter(c => c.date && c.content.trim().length > 0)
      .map(c => new Date(c.date!));
    
    if (dates.length === 0) return 0;
    
    const latestDate = new Date(Math.max(...dates.map(d => d.getTime())));
    const today = new Date();
    return Math.floor((today.getTime() - latestDate.getTime()) / (1000 * 60 * 60 * 24));
  };

  const addQuickJournalEntry = () => {
    const suggestedDate = getNextSuggestedDate();
    const newChapter: StoryChapter = {
      id: Math.random().toString(36).substr(2, 9),
      title: `Entry for ${new Date(suggestedDate).toLocaleDateString()}`,
      content: "",
      photos: [],
      order: chapters.length,
      date: suggestedDate,
      endDate: ""
    };
    setChapters([...chapters, newChapter]);
    setCurrentChapter(newChapter);
    
    toast({
      title: "New journal entry created",
      description: `Ready to write about ${new Date(suggestedDate).toLocaleDateString()}`
    });
  };

  // Show onboarding when Journal template is first selected
  useEffect(() => {
    if (selectedTemplate === "journal" && chapters.length === 0 && !localStorage.getItem('journal_onboarding_seen')) {
      setShowOnboarding(true);
    }
  }, [selectedTemplate, chapters.length]);

  const templates = [
    { 
      id: "modern", 
      name: "Modern", 
      preview: "Clean grid layout with prominent images",
      description: "Minimalist design optimized for social sharing",
      features: ["Grid/card layout", "Social sharing", "Clean navigation", "Lightweight text"],
      useCase: "Travel showcases, portfolios, modern storytelling"
    },
    { 
      id: "vintage", 
      name: "Vintage", 
      preview: "Nostalgic sepia-toned scrapbook style",
      description: "Built-in photo filters and decorative frames",
      features: ["Photo filters", "Scrapbook layouts", "Handwriting fonts", "Aged textures"],
      useCase: "Family collections, nostalgic memories, heritage stories"
    },
    { 
      id: "journal", 
      name: "Journal", 
      preview: "Date-centric diary with daily entries",
      description: "Day-by-day structure with streak tracking",
      features: ["Date navigation", "Daily prompts", "Mood tracking", "Calendar view"],
      useCase: "Daily reflections, trip journals, personal growth"
    },
    { 
      id: "magazine", 
      name: "Magazine", 
      preview: "Editorial-style with multi-column layouts",
      description: "Professional format with pull quotes and sections",
      features: ["Multi-column", "Pull quotes", "Section headers", "Print-ready"],
      useCase: "Project storytelling, cause advocacy, professional narratives"
    }
  ];

  const handleFileUpload = async (files: FileList) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const newPhotos: UploadedPhoto[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          toast({
            title: "Invalid file type",
            description: `${file.name} is not an image file`,
            variant: "destructive"
          });
          continue;
        }

        const preview = URL.createObjectURL(file);
        const photo: UploadedPhoto = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          preview,
          caption: "",
          storyText: "",
          rotation: 0,
          filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            blur: 0
          }
        };
        
        newPhotos.push(photo);
        setUploadProgress(((i + 1) / files.length) * 100);
      }

      setUploadedPhotos(prev => [...prev, ...newPhotos]);
      toast({
        title: "Photos uploaded successfully",
        description: `Added ${newPhotos.length} photos to your story`
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload photos. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  // Auto-save functionality
  const debouncedAutoSave = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (autoSaveEnabled) {
            performAutoSave();
          }
        }, 2000); // 2 second delay
      };
    })(),
    [autoSaveEnabled]
  );

  const performAutoSave = async () => {
    if (saveStatus === 'saving') return;
    
    setSaveStatus('saving');
    try {
      const storyData = {
        title: storyTitle,
        description: storyDescription,
        template: selectedTemplate,
        tags: storyTags,
        storyData: JSON.stringify({
          overallStoryText,
          photos: uploadedPhotos.map(photo => ({
            id: photo.id,
            caption: photo.caption,
            storyText: photo.storyText,
            rotation: photo.rotation,
            filters: photo.filters
          })),
          chapters,
          journalData: selectedTemplate === "journal" ? {
            journalDate,
            journalEndDate,
            journalLocation,
            journalMood,
            journalWeather
          } : null
        }),
        wordCount: overallStoryText.split(' ').filter(w => w.length > 0).length + 
                   uploadedPhotos.reduce((acc, p) => acc + p.storyText.split(' ').filter(w => w.length > 0).length, 0)
      };

      // Save to server (create or update)
      if (isEditMode && editStoryId) {
        // Update existing story
        await apiRequest('PUT', `/api/photo-stories/${editStoryId}`, storyData);
      } else {
        // Create new story (but only if there's actual content)
        if (storyTitle.trim() || uploadedPhotos.length > 0 || chapters.length > 0) {
          const response = await apiRequest('POST', '/api/photo-stories', storyData);
          const createdStory = await response.json();
          
          // Switch to edit mode for future saves
          if (createdStory?.id) {
            window.history.replaceState(null, '', `/photo-story-creation?edit=${createdStory.id}`);
          }
        }
      }

      // Enhanced local storage with version control
      const existingData = localStorage.getItem('photoStory_autoSave');
      if (existingData) {
        const backupKey = `photoStory_backup_${Date.now()}`;
        localStorage.setItem(backupKey, existingData);
        
        // Keep only last 3 backups
        const allKeys = Object.keys(localStorage).filter(key => key.startsWith('photoStory_backup_'));
        if (allKeys.length > 3) {
          allKeys.sort().slice(0, -3).forEach(key => localStorage.removeItem(key));
        }
      }

      localStorage.setItem('photoStory_autoSave', JSON.stringify(storyData));
      
      setSaveStatus('saved');
      setLastSaved(new Date());
    } catch (error) {
      setSaveStatus('unsaved');
      console.error('Auto-save error:', error);
      toast({
        title: "Auto-save failed",
        description: "Your changes couldn't be saved automatically. Please save manually.",
        variant: "destructive"
      });
    }
  };

  const loadAutoSavedData = () => {
    try {
      const saved = localStorage.getItem('photoStory_autoSave');
      if (saved) {
        const data = JSON.parse(saved);
        setStoryTitle(data.title || '');
        setStoryDescription(data.description || '');
        setSelectedTemplate(data.template || 'modern');
        setStoryTags(data.tags || []);
        setOverallStoryText(data.overallStoryText || '');
        setChapters(data.chapters || []);
        if (data.journalData) {
          setJournalDate(data.journalData.journalDate || new Date().toISOString().split('T')[0]);
          setJournalEndDate(data.journalData.journalEndDate || '');
          setJournalLocation(data.journalData.journalLocation || '');
          setJournalMood(data.journalData.journalMood || '');
          setJournalWeather(data.journalData.journalWeather || '');
        }
        setLastSaved(data.lastModified ? new Date(data.lastModified) : null);
        
        toast({
          title: "Draft restored",
          description: "Your previous work has been restored from auto-save."
        });
      }
    } catch (error) {
      console.error('Failed to load auto-saved data:', error);
    }
  };

  // Auto-save triggers
  useEffect(() => {
    setSaveStatus('unsaved');
    debouncedAutoSave();
  }, [storyTitle, storyDescription, selectedTemplate, storyTags, overallStoryText, debouncedAutoSave]);

  useEffect(() => {
    setSaveStatus('unsaved');
    debouncedAutoSave();
  }, [journalDate, journalEndDate, journalLocation, journalMood, journalWeather, debouncedAutoSave]);

  useEffect(() => {
    setSaveStatus('unsaved');
    debouncedAutoSave();
  }, [uploadedPhotos, debouncedAutoSave]);

  useEffect(() => {
    setSaveStatus('unsaved');
    debouncedAutoSave();
  }, [chapters, debouncedAutoSave]);

  // Load auto-saved data on component mount (skip if in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      loadAutoSavedData();
    }
  }, [isEditMode]);

  // Keyboard shortcuts for saving
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveStory();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === 'unsaved') {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return 'You have unsaved changes. Are you sure you want to leave?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [saveStatus]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const addTag = () => {
    if (newTag.trim() && !storyTags.includes(newTag.trim())) {
      setStoryTags([...storyTags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setStoryTags(storyTags.filter(tag => tag !== tagToRemove));
  };

  const addChapter = () => {
    const newChapter: StoryChapter = {
      id: Math.random().toString(36).substr(2, 9),
      title: selectedTemplate === "journal" ? `Entry ${chapters.length + 1}` : `Chapter ${chapters.length + 1}`,
      content: "",
      photos: [],
      order: chapters.length,
      ...(selectedTemplate === "journal" && {
        date: new Date().toISOString().split('T')[0],
        endDate: ""
      })
    };
    setChapters([...chapters, newChapter]);
    setCurrentChapter(newChapter);
  };

  const updateChapter = (chapterId: string, updates: Partial<StoryChapter>) => {
    setChapters(prev => 
      prev.map(chapter => 
        chapter.id === chapterId ? { ...chapter, ...updates } : chapter
      )
    );
    if (currentChapter?.id === chapterId) {
      setCurrentChapter({ ...currentChapter, ...updates });
    }
  };

  const updatePhotoFilter = (photoId: string, filterType: keyof UploadedPhoto['filters'], value: number) => {
    setUploadedPhotos(prev => 
      prev.map(photo => 
        photo.id === photoId 
          ? { ...photo, filters: { ...photo.filters, [filterType]: value } }
          : photo
      )
    );
  };

  const rotatePhoto = (photoId: string) => {
    setUploadedPhotos(prev => 
      prev.map(photo => 
        photo.id === photoId 
          ? { ...photo, rotation: (photo.rotation + 90) % 360 }
          : photo
      )
    );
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
      // Use the same save logic as auto-save but with user feedback
      await performAutoSave();
      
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
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {isEditMode ? 'Edit Photo Story' : 'Create Photo Story'}
              </h1>
              {isEditMode && (
                <Badge variant="secondary" className="text-xs">
                  <Edit3 className="w-3 h-3 mr-1" />
                  Editing
                </Badge>
              )}
              {isLoadingStory && (
                <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full" />
              )}
            </div>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              {isEditMode 
                ? 'Update your multimedia narrative with photos, text, and interactive elements'
                : 'Build immersive multimedia narratives combining photos, text, and interactive elements'
              }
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
                    date: selectedTemplate === 'journal' ? journalDate : undefined
                  };
                  setChapters(prev => [...prev, newChapter]);
                  setCurrentChapter(newChapter);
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

      {/* Onboarding Dialog */}
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-lg sm:text-xl">
                    <Type className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                    Story Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Title</label>
                    <Input
                      placeholder="Enter your photo story title..."
                      value={storyTitle}
                      onChange={(e) => setStoryTitle(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Description</label>
                    <Textarea
                      placeholder="Describe your story..."
                      value={storyDescription}
                      onChange={(e) => setStoryDescription(e.target.value)}
                      rows={4}
                    />
                  </div>

                  {/* Modern template features */}
                  {selectedTemplate === "modern" && (
                    <div className="space-y-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                      <h3 className="font-medium text-green-900 dark:text-green-100 mb-3">Modern Layout Settings</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Layout Style</label>
                          <select 
                            value={modernLayoutStyle}
                            onChange={(e) => setModernLayoutStyle(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="grid">Grid Layout</option>
                            <option value="masonry">Masonry Grid</option>
                            <option value="linear">Linear Flow</option>
                            <option value="card">Card Layout</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Image Prominence</label>
                          <select 
                            value={modernImageProminence}
                            onChange={(e) => setModernImageProminence(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="high">Image-First</option>
                            <option value="balanced">Balanced</option>
                            <option value="minimal">Text-Focused</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-green-700 dark:text-green-300 flex items-center">
                          <Share className="w-3 h-3 mr-1" />
                          Optimized for clean, minimal presentation and social media sharing
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Vintage template features */}
                  {selectedTemplate === "vintage" && (
                    <div className="space-y-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                      <h3 className="font-medium text-amber-900 dark:text-amber-100 mb-3">Vintage Style Settings</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Photo Filter</label>
                          <select 
                            value={vintagePhotoFilter}
                            onChange={(e) => setVintagePhotoFilter(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="sepia">Sepia Tone</option>
                            <option value="vintage">Vintage Film</option>
                            <option value="polaroid">Polaroid Style</option>
                            <option value="faded">Faded Colors</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Frame Style</label>
                          <select 
                            value={vintageFrameStyle}
                            onChange={(e) => setVintageFrameStyle(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="classic">Classic Border</option>
                            <option value="ornate">Ornate Frame</option>
                            <option value="scrapbook">Scrapbook Style</option>
                            <option value="torn">Torn Edges</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Background Texture</label>
                          <select 
                            value={vintageBackgroundTexture}
                            onChange={(e) => setVintageBackgroundTexture(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="paper">Aged Paper</option>
                            <option value="canvas">Canvas</option>
                            <option value="linen">Linen</option>
                            <option value="parchment">Parchment</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Font Style</label>
                          <select 
                            value={vintageFontStyle}
                            onChange={(e) => setVintageFontStyle(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="handwriting">Handwriting</option>
                            <option value="typewriter">Typewriter</option>
                            <option value="serif">Classic Serif</option>
                            <option value="script">Script</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-amber-700 dark:text-amber-300 flex items-center">
                          <Camera className="w-3 h-3 mr-1" />
                          Perfect for nostalgic memories and family heritage stories
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Magazine template features */}
                  {selectedTemplate === "magazine" && (
                    <div className="space-y-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                      <h3 className="font-medium text-purple-900 dark:text-purple-100 mb-3">Magazine Layout Settings</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Column Layout</label>
                          <select 
                            value={magazineColumnLayout}
                            onChange={(e) => setMagazineColumnLayout(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="two-column">Two Column</option>
                            <option value="three-column">Three Column</option>
                            <option value="mixed">Mixed Layout</option>
                            <option value="feature">Feature Style</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Section Type</label>
                          <select 
                            value={magazineSectionType}
                            onChange={(e) => setMagazineSectionType(e.target.value)}
                            className="w-full p-2 border rounded-md text-sm"
                          >
                            <option value="feature">Feature Story</option>
                            <option value="interview">Interview</option>
                            <option value="highlights">Highlights</option>
                            <option value="editorial">Editorial</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Pull Quote</label>
                          <Input
                            value={magazinePullQuote}
                            onChange={(e) => setMagazinePullQuote(e.target.value)}
                            placeholder="Add a compelling quote to highlight..."
                            className="w-full text-sm"
                          />
                          <p className="text-xs text-gray-500 mt-1">Featured quotes will be styled prominently</p>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-2 block">Section Header</label>
                          <Input
                            value={magazineSectionHeader}
                            onChange={(e) => setMagazineSectionHeader(e.target.value)}
                            placeholder="e.g., Feature Story, Behind the Scenes..."
                            className="w-full text-sm"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-purple-700 dark:text-purple-300 flex items-center">
                          <FileText className="w-3 h-3 mr-1" />
                          Professional editorial format with print-ready output
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Journal-specific date fields */}
                  {selectedTemplate === "journal" && (
                    <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                      <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-3">Journal Entry Details</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Entry Date</label>
                          <Input
                            type="date"
                            value={journalDate}
                            onChange={(e) => setJournalDate(e.target.value)}
                            className="w-full text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">End Date (Optional)</label>
                          <Input
                            type="date"
                            value={journalEndDate}
                            onChange={(e) => setJournalEndDate(e.target.value)}
                            className="w-full text-sm"
                            placeholder="For multi-day entries"
                          />
                          <p className="text-xs text-gray-500 mt-1">Leave empty for single-day entries</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Location</label>
                          <Input
                            placeholder="Where did this happen?"
                            value={journalLocation}
                            onChange={(e) => setJournalLocation(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Mood</label>
                          <Input
                            placeholder="How were you feeling?"
                            value={journalMood}
                            onChange={(e) => setJournalMood(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">Weather</label>
                          <Input
                            placeholder="What was the weather like?"
                            value={journalWeather}
                            onChange={(e) => setJournalWeather(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-xs text-blue-700 dark:text-blue-300 flex items-center">
                          <Calendar className="w-3 h-3 mr-1" />
                          Journal entries can span single days or date ranges. Perfect for travel logs, daily reflections, or event documentation.
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowOnboarding(true)}
                          className="text-xs h-auto p-1"
                        >
                          <HelpCircle className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* Tags Section */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Tags</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {storyTags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {tag}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-4 w-4 p-0 hover:bg-transparent"
                            onClick={() => removeTag(tag)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add a tag..."
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                        className="flex-1"
                      />
                      <Button onClick={addTag} size="sm">
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Tags help readers discover your story. Try: travel, family, adventure, memories
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Layout className="w-5 h-5 mr-2" />
                    Choose Template
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4">
                    {templates.map((template) => (
                      <div
                        key={template.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all ${
                          selectedTemplate === template.id
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                            : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                        }`}
                        onClick={() => setSelectedTemplate(template.id)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-medium text-lg">{template.name}</h3>
                          {selectedTemplate === template.id && (
                            <Check className="w-5 h-5 text-blue-600" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{template.description}</p>
                        
                        <div className="mb-3">
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Features:</p>
                          <div className="flex flex-wrap gap-1">
                            {template.features.map((feature, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="border-t pt-2">
                          <p className="text-xs text-gray-500 italic">Best for: {template.useCase}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Auto-save status */}
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
                      <div className="flex items-center">
                        {saveStatus === 'saving' && (
                          <>
                            <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-spin" />
                            <span className="text-xs sm:text-sm">Saving...</span>
                          </>
                        )}
                        {saveStatus === 'saved' && (
                          <>
                            <Check className="w-3 h-3 sm:w-4 sm:h-4 mr-2 text-green-600" />
                            <span className="text-xs sm:text-sm text-green-600">All changes saved</span>
                          </>
                        )}
                        {saveStatus === 'unsaved' && (
                          <>
                            <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-2 text-orange-600" />
                            <span className="text-xs sm:text-sm text-orange-600">Unsaved changes</span>
                          </>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAutoSaveEnabled(!autoSaveEnabled)}
                        className="text-xs p-1 h-auto self-end sm:self-center"
                      >
                        {autoSaveEnabled ? 'Auto-save ON' : 'Auto-save OFF'}
                      </Button>
                    </div>
                    {lastSaved && (
                      <p className="text-xs text-gray-500 mt-1">
                        Last saved: {lastSaved.toLocaleTimeString()}
                        <span className="hidden sm:inline"> • Press Ctrl+S to save manually</span>
                      </p>
                    )}
                    {!lastSaved && storyTitle && (
                      <p className="text-xs text-gray-500 mt-1">
                        <span className="hidden sm:inline">Press Ctrl+S to save manually</span>
                        <span className="sm:hidden">Tap Save to save manually</span>
                      </p>
                    )}
                  </div>

                  <Button className="w-full" onClick={saveStory} disabled={saveStatus === 'saving'}>
                    <Save className="w-4 h-4 mr-2" />
                    {saveStatus === 'saving' ? 'Saving...' : 'Save Story'}
                  </Button>

                  {selectedTemplate === "journal" && chapters.length > 0 && (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open('/journal-sharing', '_blank')}
                    >
                      <Share className="w-4 h-4 mr-2" />
                      Share as Blog
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open('/photo-story-sharing', '_blank')}
                  >
                    <Share className="w-4 h-4 mr-2" />
                    Share Story
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Story Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Photos</span>
                    <Badge variant="outline">{uploadedPhotos.length}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Chapters</span>
                    <Badge variant="outline">{chapters.length}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Tags</span>
                    <Badge variant="outline">{storyTags.length}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Photos Tab */}
        <TabsContent value="photos" className="mt-4 sm:mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center">
                      <Camera className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                      <span className="text-lg sm:text-xl">Photos & Media</span>
                    </div>
                    <Badge variant="outline" className="self-start sm:self-center">
                      {uploadedPhotos.length} photos
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div 
                    className={`border-2 border-dashed rounded-lg p-4 sm:p-6 lg:p-8 text-center transition-colors ${
                      isDragging 
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                  >
                    <Upload className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-base sm:text-lg font-medium mb-2">Upload Your Photos</h3>
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-3 sm:mb-4 px-2">
                      <span className="hidden sm:inline">Drag and drop photos here, or click to browse</span>
                      <span className="sm:hidden">Tap to select photos from your device</span>
                    </p>
                    <Button 
                      onClick={() => fileInputRef.current?.click()} 
                      disabled={isUploading}
                      className="w-full sm:w-auto"
                      size="sm"
                    >
                      <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                      <span className="text-sm">{isUploading ? "Uploading..." : "Browse Files"}</span>
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
                    />
                    {isUploading && (
                      <div className="mt-4">
                        <Progress value={uploadProgress} className="w-full" />
                        <p className="text-sm text-gray-500 mt-2">{Math.round(uploadProgress)}% uploaded</p>
                      </div>
                    )}
                  </div>
                  
                  {uploadedPhotos.length > 0 && (
                    <div className="mt-4 sm:mt-6">
                      <h4 className="text-sm font-medium mb-3">Uploaded Photos</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                        {uploadedPhotos.map((photo) => (
                          <div key={photo.id} className="relative group">
                            <img
                              src={photo.preview}
                              alt="Uploaded photo"
                              className="w-full h-16 sm:h-20 object-cover rounded cursor-pointer transition-opacity group-hover:opacity-75 touch-manipulation"
                              style={{
                                transform: `rotate(${photo.rotation}deg)`,
                                filter: `brightness(${photo.filters.brightness}%) contrast(${photo.filters.contrast}%) saturate(${photo.filters.saturation}%) blur(${photo.filters.blur}px)`
                              }}
                              onClick={() => setSelectedPhoto(photo)}
                            />
                            {/* Mobile-first touch controls */}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity sm:opacity-100 sm:bg-black/20 sm:opacity-0">
                              <div className="flex space-x-1">
                                <Button 
                                  size="sm" 
                                  variant="secondary" 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    rotatePhoto(photo.id);
                                  }}
                                  className="h-6 w-6 p-0 sm:h-8 sm:w-8"
                                >
                                  <RotateCw className="w-2 h-2 sm:w-3 sm:h-3" />
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="destructive" 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removePhoto(photo.id);
                                  }}
                                  className="h-6 w-6 p-0 sm:h-8 sm:w-8"
                                >
                                  <X className="w-2 h-2 sm:w-3 sm:h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Photo Tools</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full">
                    <Filter className="w-4 h-4 mr-2" />
                    Batch Edit
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview Layout
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Writing Tab */}
        <TabsContent value="writing" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <PenTool className="w-5 h-5 mr-2" />
                    Story Writing
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Overall Story Text</label>
                      <Textarea
                        placeholder="Write the main narrative of your photo story here..."
                        value={overallStoryText}
                        onChange={(e) => setOverallStoryText(e.target.value)}
                        rows={12}
                        className="resize-none"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {overallStoryText.length} characters • {overallStoryText.split(' ').filter(w => w.length > 0).length} words
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {uploadedPhotos.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Photo Stories</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {uploadedPhotos.map((photo) => (
                        <div key={photo.id} className="border rounded-lg p-4">
                          <div className="flex gap-4">
                            <img
                              src={photo.preview}
                              alt="Photo"
                              className="w-24 h-24 object-cover rounded"
                              style={{
                                transform: `rotate(${photo.rotation}deg)`,
                                filter: `brightness(${photo.filters.brightness}%) contrast(${photo.filters.contrast}%) saturate(${photo.filters.saturation}%) blur(${photo.filters.blur}px)`
                              }}
                            />
                            <div className="flex-1 space-y-3">
                              <div>
                                <label className="text-sm font-medium mb-1 block">Caption</label>
                                <Input
                                  placeholder="Add a caption..."
                                  value={photo.caption}
                                  onChange={(e) => {
                                    setUploadedPhotos(prev => 
                                      prev.map(p => 
                                        p.id === photo.id ? { ...p, caption: e.target.value } : p
                                      )
                                    );
                                  }}
                                />
                              </div>
                              <div>
                                <label className="text-sm font-medium mb-1 block">Story Text</label>
                                <Textarea
                                  placeholder="Write the story for this photo..."
                                  value={photo.storyText}
                                  onChange={(e) => {
                                    setUploadedPhotos(prev => 
                                      prev.map(p => 
                                        p.id === photo.id ? { ...p, storyText: e.target.value } : p
                                      )
                                    );
                                  }}
                                  rows={3}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Writing Tools</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Story Templates
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Edit3 className="w-4 h-4 mr-2" />
                    Grammar Check
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Writing Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Words</span>
                    <Badge variant="outline">
                      {overallStoryText.split(' ').filter(w => w.length > 0).length + 
                       uploadedPhotos.reduce((acc, photo) => acc + photo.storyText.split(' ').filter(w => w.length > 0).length, 0)}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Photo Stories</span>
                    <Badge variant="outline">{uploadedPhotos.filter(p => p.storyText.trim()).length}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Captions</span>
                    <Badge variant="outline">{uploadedPhotos.filter(p => p.caption.trim()).length}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Chapters Tab */}
        <TabsContent value="chapters" className="mt-4 sm:mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      {selectedTemplate === "journal" ? "Journal Entries" : "Story Chapters"}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      {selectedTemplate === "journal" && (
                        <Button onClick={addQuickJournalEntry} size="sm" variant="outline" className="w-full sm:w-auto">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                          <span className="text-xs sm:text-sm">Quick Entry</span>
                        </Button>
                      )}
                      <Button onClick={addChapter} size="sm" className="w-full sm:w-auto">
                        <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                        <span className="text-xs sm:text-sm">
                          {selectedTemplate === "journal" ? "Add Entry" : "Add Chapter"}
                        </span>
                      </Button>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {chapters.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">
                        {selectedTemplate === "journal" 
                          ? "No journal entries yet. Create your first entry to document your experiences."
                          : "No chapters yet. Create your first chapter to organize your story."
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {chapters.map((chapter) => (
                        <div key={chapter.id} className="border rounded-lg p-4">
                          <div className="space-y-3">
                            <Input
                              placeholder={selectedTemplate === "journal" ? "Entry title..." : "Chapter title..."}
                              value={chapter.title}
                              onChange={(e) => updateChapter(chapter.id, { title: e.target.value })}
                            />
                            
                            {/* Journal-specific date fields */}
                            {selectedTemplate === "journal" && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
                                <div>
                                  <label className="text-xs font-medium mb-1 block text-blue-900 dark:text-blue-100">Entry Date</label>
                                  <Input
                                    type="date"
                                    value={chapter.date || new Date().toISOString().split('T')[0]}
                                    onChange={(e) => updateChapter(chapter.id, { date: e.target.value })}
                                    className="text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-medium mb-1 block text-blue-900 dark:text-blue-100">End Date (Optional)</label>
                                  <Input
                                    type="date"
                                    value={chapter.endDate || ""}
                                    onChange={(e) => updateChapter(chapter.id, { endDate: e.target.value })}
                                    className="text-sm"
                                    placeholder="For multi-day entries"
                                  />
                                </div>
                              </div>
                            )}
                            
                            <Textarea
                              placeholder={selectedTemplate === "journal" ? "Write about your experience..." : "Write your chapter content here..."}
                              value={chapter.content}
                              onChange={(e) => updateChapter(chapter.id, { content: e.target.value })}
                              rows={6}
                            />
                            <div className="flex justify-between items-center text-sm text-gray-500">
                              <div className="flex items-center gap-4">
                                <span>{chapter.content.split(' ').filter(w => w.length > 0).length} words</span>
                                {selectedTemplate === "journal" && chapter.date && (
                                  <span className="text-blue-600 dark:text-blue-400">
                                    {new Date(chapter.date).toLocaleDateString()}
                                    {chapter.endDate && ` - ${new Date(chapter.endDate).toLocaleDateString()}`}
                                  </span>
                                )}
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setChapters(prev => prev.filter(c => c.id !== chapter.id));
                                  if (currentChapter?.id === chapter.id) {
                                    setCurrentChapter(null);
                                  }
                                }}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>{selectedTemplate === "journal" ? "Journal Tools" : "Chapter Tools"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {selectedTemplate === "journal" && (
                    <>
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setShowJournalPreview(true)}
                      >
                        <Calendar className="w-4 h-4 mr-2" />
                        Calendar View
                      </Button>
                      {getDaysSinceLastEntry() > 1 && (
                        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg border border-orange-200 dark:border-orange-800">
                          <p className="text-sm text-orange-800 dark:text-orange-200">
                            You haven't journaled for {getDaysSinceLastEntry()} days
                          </p>
                          <Button 
                            size="sm" 
                            onClick={addQuickJournalEntry}
                            className="mt-2 w-full"
                          >
                            Write Today's Entry
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                  <Button variant="outline" className="w-full">
                    <Edit3 className="w-4 h-4 mr-2" />
                    {selectedTemplate === "journal" ? "Reorder Entries" : "Reorder Chapters"}
                  </Button>
                  <Button variant="outline" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />
                    {selectedTemplate === "journal" ? "Preview Journal" : "Preview Book"}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{selectedTemplate === "journal" ? "Journal Progress" : "Chapter Progress"}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">
                      {selectedTemplate === "journal" ? "Total Entries" : "Total Chapters"}
                    </span>
                    <Badge variant="outline">{chapters.length}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Total Words</span>
                    <Badge variant="outline">
                      {chapters.reduce((acc, chapter) => acc + chapter.content.split(' ').filter(w => w.length > 0).length, 0)}
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">
                      {selectedTemplate === "journal" ? "Detailed Entries" : "Completed"}
                    </span>
                    <Badge variant="outline">{chapters.filter(c => c.content.trim().length > 100).length}</Badge>
                  </div>
                  {selectedTemplate === "journal" && chapters.length > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Date Range</span>
                        <Badge variant="outline" className="text-xs">
                          {(() => {
                            const dates = chapters.filter(c => c.date).map(c => new Date(c.date!));
                            if (dates.length === 0) return "No dates";
                            const earliest = new Date(Math.min(...dates.map(d => d.getTime())));
                            const latest = new Date(Math.max(...dates.map(d => d.getTime())));
                            return dates.length === 1 
                              ? earliest.toLocaleDateString()
                              : `${earliest.toLocaleDateString()} - ${latest.toLocaleDateString()}`;
                          })()}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">With Dates</span>
                        <Badge variant="outline">{chapters.filter(c => c.date).length}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Current Streak</span>
                        <Badge variant="outline" className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300">
                          {getJournalStreak()} days
                        </Badge>
                      </div>
                      {getDaysSinceLastEntry() > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm text-gray-600">Days Since Last</span>
                          <Badge variant="outline" className="bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-300">
                            {getDaysSinceLastEntry()} days
                          </Badge>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Journal Onboarding Dialog */}
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
        <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-blue-600" />
              Welcome to Journal Mode
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 sm:space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg">
              <h3 className="font-medium mb-2 text-blue-900 dark:text-blue-100 text-sm sm:text-base">Perfect for:</h3>
              <ul className="space-y-1 text-xs sm:text-sm text-blue-800 dark:text-blue-200">
                <li>• Daily reflections and memories</li>
                <li>• Travel logs with photos and experiences</li>
                <li>• Event documentation with date ranges</li>
                <li>• Personal growth tracking over time</li>
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="border rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <Calendar className="w-4 h-4 mr-2 text-green-600" />
                  <span className="font-medium text-sm">Smart Dates</span>
                </div>
                <p className="text-xs text-gray-600">Each entry can have specific dates or date ranges for multi-day experiences</p>
              </div>
              
              <div className="border rounded-lg p-3">
                <div className="flex items-center mb-2">
                  <MapPin className="w-4 h-4 mr-2 text-purple-600" />
                  <span className="font-medium text-sm">Rich Context</span>
                </div>
                <p className="text-xs text-gray-600">Add location, mood, and weather to capture the full experience</p>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 p-3 sm:p-4 rounded-lg">
              <h3 className="font-medium mb-2 text-sm sm:text-base">Recommended Workflow:</h3>
              <ol className="space-y-1 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
                <li>1. Set your journal's title and description</li>
                <li>2. Use "Quick Entry" to add entries for specific dates</li>
                <li>3. Add photos and write about your experiences</li>
                <li>4. Use Calendar View to see your progress</li>
                <li>5. Export when ready to share or print</li>
              </ol>
            </div>

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0">
              <Button 
                variant="outline" 
                className="w-full sm:w-auto"
                onClick={() => {
                  localStorage.setItem('journal_onboarding_seen', 'true');
                  setShowOnboarding(false);
                }}
              >
                Skip for now
              </Button>
              <Button 
                className="w-full sm:w-auto"
                onClick={() => {
                  localStorage.setItem('journal_onboarding_seen', 'true');
                  setShowOnboarding(false);
                  addQuickJournalEntry();
                }}
              >
                Create First Entry
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Journal Calendar Preview Dialog */}
      <Dialog open={showJournalPreview} onOpenChange={setShowJournalPreview}>
        <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] sm:max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <Calendar className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Journal Calendar View
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {chapters.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No journal entries yet. Start writing to see your progress here.
                </p>
                <Button onClick={() => { setShowJournalPreview(false); addQuickJournalEntry(); }}>
                  Create First Entry
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Your Journal Timeline</h3>
                  <Badge variant="outline">{chapters.length} entries</Badge>
                </div>
                
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {chapters
                    .filter(c => c.date)
                    .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
                    .map((chapter) => (
                      <div key={chapter.id} className="border rounded-lg p-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-sm">{chapter.title}</span>
                              <Badge variant="outline" className="text-xs">
                                {new Date(chapter.date!).toLocaleDateString()}
                                {chapter.endDate && ` - ${new Date(chapter.endDate).toLocaleDateString()}`}
                              </Badge>
                            </div>
                            <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                              {chapter.content.substring(0, 100)}
                              {chapter.content.length > 100 && '...'}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-gray-500">
                                {chapter.content.split(' ').filter(w => w.length > 0).length} words
                              </span>
                              {chapter.photos.length > 0 && (
                                <span className="text-xs text-gray-500">
                                  {chapter.photos.length} photos
                                </span>
                              )}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setCurrentChapter(chapter);
                              setShowJournalPreview(false);
                            }}
                          >
                            <Edit3 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
                
                <Button 
                  onClick={() => { setShowJournalPreview(false); addQuickJournalEntry(); }}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Entry
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Photo Editor Dialog */}
      {selectedPhoto && (
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Edit Photo</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden mb-4">
                  <img
                    src={selectedPhoto.preview}
                    alt="Selected photo"
                    className="w-full h-full object-contain"
                    style={{
                      transform: `rotate(${selectedPhoto.rotation}deg)`,
                      filter: `brightness(${selectedPhoto.filters.brightness}%) contrast(${selectedPhoto.filters.contrast}%) saturate(${selectedPhoto.filters.saturation}%) blur(${selectedPhoto.filters.blur}px)`
                    }}
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Caption</label>
                    <Input
                      placeholder="Add a caption..."
                      value={selectedPhoto.caption}
                      onChange={(e) => {
                        const updatedPhoto = { ...selectedPhoto, caption: e.target.value };
                        setSelectedPhoto(updatedPhoto);
                        setUploadedPhotos(prev => 
                          prev.map(photo => 
                            photo.id === selectedPhoto.id ? updatedPhoto : photo
                          )
                        );
                      }}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Story Text</label>
                    <Textarea
                      placeholder="Write the story for this photo..."
                      value={selectedPhoto.storyText}
                      onChange={(e) => {
                        const updatedPhoto = { ...selectedPhoto, storyText: e.target.value };
                        setSelectedPhoto(updatedPhoto);
                        setUploadedPhotos(prev => 
                          prev.map(photo => 
                            photo.id === selectedPhoto.id ? updatedPhoto : photo
                          )
                        );
                      }}
                      rows={4}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Adjustments</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-xs font-medium mb-2 block">
                        Brightness: {selectedPhoto.filters.brightness}%
                      </label>
                      <Slider
                        value={[selectedPhoto.filters.brightness]}
                        onValueChange={([value]) => updatePhotoFilter(selectedPhoto.id, 'brightness', value)}
                        max={200}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium mb-2 block">
                        Contrast: {selectedPhoto.filters.contrast}%
                      </label>
                      <Slider
                        value={[selectedPhoto.filters.contrast]}
                        onValueChange={([value]) => updatePhotoFilter(selectedPhoto.id, 'contrast', value)}
                        max={200}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    
                    <div>
                      <label className="text-xs font-medium mb-2 block">
                        Saturation: {selectedPhoto.filters.saturation}%
                      </label>
                      <Slider
                        value={[selectedPhoto.filters.saturation]}
                        onValueChange={([value]) => updatePhotoFilter(selectedPhoto.id, 'saturation', value)}
                        max={200}
                        min={0}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    onClick={() => rotatePhoto(selectedPhoto.id)}
                  >
                    <RotateCw className="w-4 h-4 mr-1" />
                    Rotate
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={() => {
                      removePhoto(selectedPhoto.id);
                      setSelectedPhoto(null);
                    }}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                  <Button onClick={() => setSelectedPhoto(null)}>
                    Done
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}