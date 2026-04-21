import { useState, useRef, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Camera, Upload, Type, Layout, Palette, Save, Eye, Share, X, Edit3, RotateCw, Filter, BookOpen, PenTool, Tag, Plus, Check, Clock, Calendar, ChevronLeft, ChevronRight, MapPin, Cloud, Smile, HelpCircle, FileText, Users, Star, Smartphone, ArrowDown, ArrowUp, QrCode, Copy, Download, ExternalLink, Facebook, Twitter, Instagram, Mail, Globe, Lock, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { QuickJournalSearch } from "@/components/quick-journal-search";
import AITagSuggestions from "@/components/ai-tag-suggestions";
import { format } from "date-fns";
import QRCode from "qrcode";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  caption: string;
  storyText: string;
  detailedDescription?: string;
  tags?: string[];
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
  const [storyTags, setStoryTags] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState("modern");
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);
  const [selectedPhoto, setSelectedPhoto] = useState<UploadedPhoto | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [chapters, setChapters] = useState<StoryChapter[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [newTag, setNewTag] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState("");
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [currentStoryId, setCurrentStoryId] = useState<number | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  
  const queryClient = useQueryClient();
  
  // Refs for smooth scrolling
  const stepRefs = {
    setup: useRef<HTMLDivElement>(null),
    template: useRef<HTMLDivElement>(null),
    chapters: useRef<HTMLDivElement>(null),
    photos: useRef<HTMLDivElement>(null),
    preview: useRef<HTMLDivElement>(null)
  };
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Debug state logging
  useEffect(() => {
    console.log('🔍 State Debug - storyTitle:', storyTitle, 'length:', storyTitle.length);
    console.log('🔍 State Debug - isPublishing:', isPublishing);
    console.log('🔍 State Debug - uploadedPhotos count:', uploadedPhotos.length);
    console.log('🔍 State Debug - chapters count:', chapters.length);
    console.log('🔍 State Debug - button should be disabled:', isPublishing || !storyTitle.trim());
  }, [storyTitle, isPublishing, uploadedPhotos.length, chapters.length]);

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
          { key: 'chapters', title: 'Create Chapters', description: 'Write your story content', icon: BookOpen },
          { key: 'photos', title: 'Add Photos', description: 'Upload and organize images', icon: Camera },
          { key: 'preview', title: 'Preview & Share', description: 'Review and publish', icon: Eye }
        ];
      
      case 'vintage':
        return [
          ...baseSteps,
          { key: 'chapters', title: 'Add Memories', description: 'Write nostalgic stories', icon: BookOpen },
          { key: 'photos', title: 'Select Photos', description: 'Choose images for vintage styling', icon: Camera },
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
      
      case 'quote_book':
        return [
          ...baseSteps,
          { key: 'chapters', title: 'Add Quotes', description: 'Collect meaningful quotes', icon: MessageSquare },
          { key: 'photos', title: 'Visual Elements', description: 'Add images to enhance quotes', icon: Camera },
          { key: 'preview', title: 'Quote Collection', description: 'Review your quote book', icon: Eye }
        ];
      
      default:
        return [
          ...baseSteps,
          { key: 'chapters', title: 'Create Chapters', description: 'Write your story', icon: BookOpen },
          { key: 'photos', title: 'Add Photos', description: 'Upload and organize', icon: Camera },
          { key: 'preview', title: 'Preview & Share', description: 'Review and publish', icon: Eye }
        ];
    }
  };

  const steps = getStepsForTemplate(selectedTemplate);

  // Step completion tracking
  const getStepCompletion = () => {
    const completion = {
      setup: !!(storyTitle && storyDescription),
      template: !!selectedTemplate,
      chapters: chapters.length > 0,
      photos: uploadedPhotos.length > 0,
      preview: !!(storyTitle && (uploadedPhotos.length > 0 || chapters.length > 0))
    };
    
    return completion;
  };

  const stepCompletion = getStepCompletion();
  const completedSteps = Object.values(stepCompletion).filter(Boolean).length;
  const totalSteps = steps.length;

  const templates = [
    {
      id: "modern",
      name: "Modern",
      description: "Clean, contemporary design with minimalist styling",
      preview: "📱"
    },
    {
      id: "vintage",
      name: "Vintage",
      description: "Classic scrapbook style with nostalgic elements",
      preview: "📔"
    },
    {
      id: "journal",
      name: "Journal",
      description: "Date-centric daily entries with timeline view",
      preview: "📅"
    },
    {
      id: "magazine",
      name: "Magazine",
      description: "Editorial layout with professional styling",
      preview: "📰"
    },
    {
      id: "quote_book",
      name: "Quote Book",
      description: "Collaborative collection of meaningful quotes and reflections",
      preview: "💬"
    }
  ];

  // Auto-save functionality
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (storyTitle || storyDescription || uploadedPhotos.length > 0 || chapters.length > 0) {
        setSaveStatus('saving');
        setTimeout(() => {
          setSaveStatus('saved');
          setLastSaved(new Date());
        }, 1000);
      }
    }, 3000);

    return () => clearTimeout(autoSaveTimer);
  }, [storyTitle, storyDescription, uploadedPhotos, chapters]);

  const handleFileUpload = useCallback((files: File[]) => {
    files.forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newPhoto: UploadedPhoto = {
            id: Date.now().toString() + Math.random(),
            file,
            preview: e.target?.result as string,
            caption: '',
            storyText: '',
            detailedDescription: '',
            tags: [],
            rotation: 0,
            filters: {
              brightness: 100,
              contrast: 100,
              saturation: 100,
              blur: 0
            }
          };
          setUploadedPhotos(prev => [...prev, newPhoto]);
        };
        reader.readAsDataURL(file);
      }
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  }, [handleFileUpload]);

  const addTag = (photoId: string) => {
    if (newTag.trim() && selectedPhoto?.id === photoId) {
      const updatedPhoto = {
        ...selectedPhoto,
        tags: [...(selectedPhoto.tags || []), newTag.trim()]
      };
      setSelectedPhoto(updatedPhoto);
      setUploadedPhotos(prev => 
        prev.map(photo => 
          photo.id === photoId ? updatedPhoto : photo
        )
      );
      setNewTag("");
    }
  };

  const removeTag = (photoId: string, tagToRemove: string) => {
    if (selectedPhoto?.id === photoId) {
      const updatedPhoto = {
        ...selectedPhoto,
        tags: selectedPhoto.tags?.filter(tag => tag !== tagToRemove) || []
      };
      setSelectedPhoto(updatedPhoto);
      setUploadedPhotos(prev => 
        prev.map(photo => 
          photo.id === photoId ? updatedPhoto : photo
        )
      );
    }
  };

  // Story-level tagging functions
  const addStoryTag = () => {
    if (newTag.trim() && !storyTags.includes(newTag.trim())) {
      setStoryTags(prev => [...prev, newTag.trim()]);
      setNewTag("");
      setSaveStatus('unsaved');
    }
  };

  const removeStoryTag = (tagToRemove: string) => {
    setStoryTags(prev => prev.filter(tag => tag !== tagToRemove));
    setSaveStatus('unsaved');
  };

  const handleTagKeyPress = (e: React.KeyboardEvent, isPhotoTag = false, photoId?: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isPhotoTag && photoId) {
        addTag(photoId);
      } else {
        addStoryTag();
      }
    }
  };

  // Create mutation for saving photo stories
  const saveStoryMutation = useMutation({
    mutationFn: async (storyData: any) => {
      const method = currentStoryId ? 'PUT' : 'POST';
      const url = currentStoryId ? `/api/photo-stories/${currentStoryId}` : '/api/photo-stories';
      
      console.log('💾 Save mutation:', method, url, 'currentStoryId:', currentStoryId);
      const response = await apiRequest(method, url, storyData);
      return response;
    },
    onSuccess: (savedStory: any) => {
      console.log('💾 Save successful:', savedStory?.id);
      setSaveStatus('saved');
      setLastSaved(new Date());
      setCurrentStoryId(savedStory.id);
      
      toast({
        title: "Story saved successfully",
        description: "Your photo story has been saved with all photos and descriptions."
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    },
    onError: (error) => {
      console.error('💾 Save failed:', error);
      setSaveStatus('unsaved');
      toast({
        title: "Save failed",
        description: "Failed to save your story. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSaveStory = async () => {
    if (!storyTitle.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your photo story",
        variant: "destructive"
      });
      return;
    }

    // Prevent multiple simultaneous save attempts
    if (saveStatus === 'saving') {
      console.log('🔍 Save already in progress, ignoring duplicate call');
      return;
    }

    setSaveStatus('saving');
    
    // Collect all photo tags for storage
    const photoTags = uploadedPhotos.reduce((acc: string[], photo) => {
      if (photo.tags) {
        acc.push(...photo.tags);
      }
      return acc;
    }, []);

    const storyData = {
      title: storyTitle,
      description: storyDescription,
      template: selectedTemplate,
      storyData: {
        photos: uploadedPhotos,
        chapters,
        settings: { theme: 'default' }
      },
      tags: [...storyTags, ...photoTags].filter((tag, index, arr) => arr.indexOf(tag) === index), // Combine story and photo tags, remove duplicates
      metadata: {
        photoCount: uploadedPhotos.length,
        chapterCount: chapters.length
      }
    };

    saveStoryMutation.mutate(storyData);
  };

  // Convert a File to a base64 data URL
  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // Export the photo story as a PDF using the magazine or vintage template
  const exportStoryAsPdf = async (template: 'magazine' | 'vintage') => {
    if (!storyTitle.trim()) {
      toast({ title: 'Title required', description: 'Please add a story title before exporting.', variant: 'destructive' });
      return;
    }
    if (uploadedPhotos.length === 0) {
      toast({ title: 'No photos', description: 'Add at least one photo before exporting.', variant: 'destructive' });
      return;
    }

    setIsExportingPdf(true);
    try {
      const photosPayload = await Promise.all(
        uploadedPhotos.map(async (p) => ({
          caption: p.caption || '',
          storyText: p.storyText || p.detailedDescription || '',
          dataUrl: await fileToDataUrl(p.file)
        }))
      );

      const response = await fetch('/api/photo-stories/export-pdf', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: storyTitle,
          description: storyDescription,
          template,
          photos: photosPayload
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Export failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safe = storyTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'photo-story';
      a.download = `${safe}-${template}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast({
        title: template === 'magazine' ? 'Magazine PDF ready' : 'Vintage album ready',
        description: 'Your photo story has been downloaded.'
      });
    } catch (err: any) {
      console.error('Photo story export error:', err);
      toast({ title: 'Export failed', description: err?.message || 'Could not generate PDF.', variant: 'destructive' });
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Auto-save functionality
  useEffect(() => {
    if (!uploadedPhotos.length || !storyTitle.trim()) return;
    
    const autoSaveTimer = setTimeout(() => {
      if (saveStatus !== 'saving') {
        handleSaveStory();
      }
    }, 5000); // Auto-save every 5 seconds

    return () => clearTimeout(autoSaveTimer);
  }, [uploadedPhotos, storyTitle, storyDescription, chapters, selectedTemplate]);

  // Create mutation for publishing photo stories
  const publishStoryMutation = useMutation({
    mutationFn: async (publishData: any) => {
      console.log('🚀 Frontend: Starting publish mutation with data:', publishData);
      try {
        const response = await apiRequest('POST', '/api/photo-stories/publish', publishData);
        console.log('🚀 Frontend: Publish response received:', response);
        const result = await response.json();
        console.log('🚀 Frontend: Parsed response:', result);
        return result;
      } catch (error) {
        console.error('🚀 Frontend: Publish mutation error:', error);
        throw error;
      }
    },
    onSuccess: (publishedStory: any) => {
      console.log('🚀 Frontend: Publish successful:', publishedStory?.id);
      setPublishedUrl(publishedStory.shareUrl);
      setQrCodeUrl(publishedStory.qrCodeUrl);
      setIsPublishing(false);
      
      toast({
        title: "Story Published!",
        description: "Your photo story is now live and ready to share.",
        duration: 5000
      });
      
      // Invalidate cache to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      queryClient.invalidateQueries({ queryKey: ['/api/published-stories'] });
    },
    onError: (error: any) => {
      console.error('🚀 Frontend: Publishing error:', error);
      setIsPublishing(false);
      
      const errorMessage = error?.message || "Failed to publish your story. Please try again.";
      toast({
        title: "Publishing failed",
        description: errorMessage,
        variant: "destructive",
        duration: 5000
      });
    }
  });

  const publishStory = async () => {
    console.log('🚀 Frontend: publishStory function called');
    console.log('🚀 Frontend: Story validation - title:', storyTitle?.trim(), 'photos:', uploadedPhotos.length, 'chapters:', chapters.length);
    
    // Prevent multiple simultaneous publish attempts
    if (isPublishing) {
      console.log('🚀 Frontend: Already publishing, ignoring duplicate call');
      return;
    }

    if (publishedUrl) {
      console.log('🚀 Frontend: Story already published, ignoring duplicate call');
      return;
    }
    
    if (!storyTitle.trim()) {
      console.log('🚀 Frontend: Validation failed - no title');
      toast({
        title: "Cannot publish",
        description: "Please add a title to your story before publishing.",
        variant: "destructive"
      });
      return;
    }

    if (uploadedPhotos.length === 0 && chapters.length === 0) {
      console.log('🚀 Frontend: Validation failed - no content');
      toast({
        title: "Cannot publish",
        description: "Please add at least one photo or chapter before publishing.",
        variant: "destructive"
      });
      return;
    }

    console.log('🚀 Frontend: Setting publishing state to true');
    setIsPublishing(true);
    
    try {
      console.log('🚀 Frontend: Current story ID:', currentStoryId);
      // Save story first if not saved
      if (!currentStoryId) {
        console.log('🚀 Frontend: No story ID, saving story first...');
        await handleSaveStory();
      }

      // Collect all photo tags for publishing
      const photoTags = uploadedPhotos.reduce((acc: string[], photo) => {
        if (photo.tags) {
          acc.push(...photo.tags);
        }
        return acc;
      }, []);

      const publishData = {
        title: storyTitle.trim(),
        description: storyDescription?.trim() || '',
        template: selectedTemplate,
        theme: 'gallery',
        storyData: {
          photos: uploadedPhotos.map(photo => ({
            id: photo.id,
            caption: photo.caption,
            storyText: photo.storyText,
            detailedDescription: photo.detailedDescription,
            tags: photo.tags || [],
            rotation: photo.rotation,
            filters: photo.filters
          })),
          chapters,
          settings: { 
            theme: selectedTemplate === 'vintage' ? 'sepia' : 'modern',
            template: selectedTemplate 
          }
        },
        tags: storyTags.concat(photoTags).filter((tag, index, arr) => tag && tag.trim() && arr.indexOf(tag) === index),
        isPublic: true,
        publishSettings: {
          allowComments: true,
          allowSharing: true,
          seoEnabled: true
        }
      };

      console.log('🚀 Frontend: Publishing with data:', {
        ...publishData,
        storyData: { ...publishData.storyData, photos: `${publishData.storyData.photos?.length || 0} photos` }
      });

      console.log('🚀 Frontend: Calling publishStoryMutation.mutate...');
      publishStoryMutation.mutate(publishData);
    } catch (error) {
      console.error('Publishing error:', error);
      toast({
        title: "Publishing failed",
        description: "Failed to prepare story for publishing. Please try again.",
        variant: "destructive"
      });
      setIsPublishing(false);
    }
  };

  const generateQRCode = async () => {
    if (!publishedUrl) {
      toast({
        title: "Story not published",
        description: "Please publish your story first to generate a QR code",
        variant: "destructive"
      });
      return;
    }

    setIsGeneratingQR(true);
    try {
      const shareUrl = `https://${publishedUrl}`;
      const qrDataUrl = await QRCode.toDataURL(shareUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'M'
      });
      
      setQrCodeDataUrl(qrDataUrl);
      
      toast({
        title: "QR Code Generated",
        description: "QR code is ready for sharing and download"
      });
    } catch (error) {
      toast({
        title: "QR Code Generation Failed",
        description: "Failed to generate QR code. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingQR(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Link copied to clipboard."
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy link to clipboard.",
        variant: "destructive"
      });
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeDataUrl) return;
    
    const link = document.createElement('a');
    link.download = `${storyTitle.replace(/\s+/g, '-').toLowerCase()}-qr-code.png`;
    link.href = qrCodeDataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "QR Code Downloaded",
      description: "QR code saved to your device"
    });
  };

  const copyQRToClipboard = async () => {
    if (!qrCodeDataUrl) return;
    
    try {
      const response = await fetch(qrCodeDataUrl);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob })
      ]);
      
      toast({
        title: "QR Code Copied",
        description: "QR code copied to clipboard"
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy QR code to clipboard",
        variant: "destructive"
      });
    }
  };

  const shareToSocial = (platform: string) => {
    const shareText = `Check out my photo story: "${storyTitle}"`;
    const shareUrl = `https://${publishedUrl}`;
    
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      instagram: shareUrl
    };
    
    if (platform === 'instagram') {
      copyToClipboard(shareUrl);
      toast({
        title: "Link copied for Instagram",
        description: "Paste this link in your Instagram story or bio"
      });
    } else {
      window.open(urls[platform as keyof typeof urls], '_blank', 'width=600,height=400');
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

        {/* Enhanced Progress indicator */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Progress</span>
            <span className="text-sm text-gray-500">{completedSteps} of {totalSteps} completed</span>
          </div>
          <Progress value={(completedSteps / totalSteps) * 100} className="h-2" />
          
          {/* Step completion indicators */}
          <div className="flex items-center gap-2 mt-3">
            {steps.map((step, index) => {
              const isCompleted = stepCompletion[step.key as keyof typeof stepCompletion];
              const isCurrent = index === currentStep;
              const StepIcon = step.icon;
              
              return (
                <div key={step.key} className="flex items-center gap-1">
                  <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium transition-all ${
                    isCompleted 
                      ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100' 
                      : isCurrent 
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-100'
                        : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <StepIcon className="w-3 h-3" />
                    )}
                  </div>
                  <span className={`text-xs font-medium ${
                    isCompleted 
                      ? 'text-green-700 dark:text-green-100' 
                      : isCurrent 
                        ? 'text-blue-700 dark:text-blue-100'
                        : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`w-4 h-px mx-1 ${
                      isCompleted ? 'bg-green-300' : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced Step navigation */}
        <div className="flex flex-wrap gap-2 mb-6">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isCompleted = stepCompletion[step.key as keyof typeof stepCompletion];
            const isCurrent = index === currentStep;
            
            return (
              <Button
                key={step.key}
                variant={
                  isCompleted ? "default" : 
                  isCurrent ? "secondary" : 
                  "outline"
                }
                size="sm"
                onClick={() => {
                  setCurrentStep(index);
                  stepRefs[step.key as keyof typeof stepRefs]?.current?.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                  });
                }}
                className={`flex items-center gap-2 transition-all ${
                  isCompleted ? 'bg-green-600 hover:bg-green-700 text-white' :
                  isCurrent ? 'bg-blue-600 hover:bg-blue-700 text-white' :
                  'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <StepIcon className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{step.title}</span>
                {isCompleted && <span className="text-xs opacity-75">✓</span>}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="space-y-8">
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
                <Input
                  placeholder="Enter your story title..."
                  value={storyTitle}
                  onChange={(e) => setStoryTitle(e.target.value)}
                  className="text-lg font-medium"
                />
              </div>
              <div>
                <Textarea
                  placeholder="Describe your story..."
                  value={storyDescription}
                  onChange={(e) => setStoryDescription(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>

              {/* AI Tag Suggestions */}
              {storyDescription && (
                <AITagSuggestions
                  contentType="photo_story"
                  contentId={0}
                  text={storyDescription}
                  currentTags={storyTags}
                  onTagsAccepted={(tags: string[]) => {
                    setStoryTags([...storyTags, ...tags]);
                  }}
                  autoSaveMode={false}
                  className="border-l-4 border-l-indigo-500"
                />
              )}
              
              {/* Story Tags Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  <label className="text-sm font-medium">Story Tags</label>
                </div>
                <div className="flex flex-wrap gap-2 min-h-[2rem] p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                  {storyTags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <X 
                        className="w-3 h-3 cursor-pointer hover:text-red-500" 
                        onClick={() => removeStoryTag(tag)}
                      />
                    </Badge>
                  ))}
                  {storyTags.length === 0 && (
                    <span className="text-sm text-gray-500 italic">No tags added yet</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add a tag (e.g., travel, family, memories)..."
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={(e) => handleTagKeyPress(e)}
                    className="flex-1"
                  />
                  <Button 
                    type="button"
                    onClick={addStoryTag}
                    disabled={!newTag.trim() || storyTags.includes(newTag.trim())}
                    size="sm"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500">
                  Tags help organize and discover your stories. Add themes, locations, or topics.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Template Selection */}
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
                {templates.map((template) => (
                  <div
                    key={template.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all ${
                      selectedTemplate === template.id
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
                    }`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <div className="text-2xl mb-2">{template.preview}</div>
                    <h3 className="font-medium mb-1">{template.name}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{template.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Chapters Section */}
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
                  
                  {/* Journal-specific date fields */}
                  {selectedTemplate === "journal" && (
                    <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800 mb-4">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3">Journal Entry Details</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Entry Date</label>
                          <Input
                            type="date"
                            value={chapter.date || ''}
                            onChange={(e) => {
                              setChapters(prev => prev.map(c => 
                                c.id === chapter.id ? { ...c, date: e.target.value } : c
                              ));
                            }}
                            className="w-full text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-2 block">End Date (Optional)</label>
                          <Input
                            type="date"
                            value={chapter.endDate || ''}
                            onChange={(e) => {
                              setChapters(prev => prev.map(c => 
                                c.id === chapter.id ? { ...c, endDate: e.target.value } : c
                              ));
                            }}
                            className="w-full text-sm"
                            placeholder="For multi-day entries"
                          />
                          <p className="text-xs text-gray-500 mt-1">Leave empty for single-day entries</p>
                        </div>
                      </div>
                    </div>
                  )}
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
              {/* Upload Area */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600'
                }`}
                onDrop={handleDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
              >
                <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium mb-2">Upload Photos</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop images here, or click to select files
                </p>
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  variant="outline"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Choose Files
                </Button>
              </div>

              {/* Uploaded Photos Grid */}
              {uploadedPhotos.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4">Uploaded Photos ({uploadedPhotos.length})</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {uploadedPhotos.map((photo) => (
                      <div key={photo.id} className="border rounded-lg overflow-hidden">
                        <div className="relative">
                          <img
                            src={photo.preview}
                            alt={photo.caption || 'Uploaded photo'}
                            className="w-full h-48 object-cover"
                            style={{
                              transform: `rotate(${photo.rotation}deg)`,
                              filter: `brightness(${photo.filters.brightness}%) contrast(${photo.filters.contrast}%) saturate(${photo.filters.saturation}%) blur(${photo.filters.blur}px)`
                            }}
                          />
                          <div className="absolute top-2 right-2 flex gap-1">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => setSelectedPhoto(photo)}
                                >
                                  <Edit3 className="w-3 h-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Edit Photo</DialogTitle>
                                </DialogHeader>
                                {selectedPhoto && selectedPhoto.id === photo.id && (
                                  <div className="space-y-4">
                                    <div className="relative">
                                      <img
                                        src={selectedPhoto.preview}
                                        alt="Preview"
                                        className="w-full max-h-64 object-contain rounded"
                                        style={{
                                          transform: `rotate(${selectedPhoto.rotation}deg)`,
                                          filter: `brightness(${selectedPhoto.filters.brightness}%) contrast(${selectedPhoto.filters.contrast}%) saturate(${selectedPhoto.filters.saturation}%) blur(${selectedPhoto.filters.blur}px)`
                                        }}
                                      />
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium mb-2 block">Caption</label>
                                        <Input
                                          placeholder="Add a caption..."
                                          value={selectedPhoto.caption}
                                          onChange={(e) => {
                                            const updatedPhoto = { ...selectedPhoto, caption: e.target.value };
                                            setSelectedPhoto(updatedPhoto);
                                            setUploadedPhotos(prev => 
                                              prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                            );
                                          }}
                                        />
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium mb-2 block">Actions</label>
                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              const updatedPhoto = { 
                                                ...selectedPhoto, 
                                                rotation: (selectedPhoto.rotation + 90) % 360 
                                              };
                                              setSelectedPhoto(updatedPhoto);
                                              setUploadedPhotos(prev => 
                                                prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                              );
                                            }}
                                          >
                                            <RotateCw className="w-3 h-3" />
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                              setUploadedPhotos(prev => prev.filter(p => p.id !== selectedPhoto.id));
                                              setSelectedPhoto(null);
                                            }}
                                          >
                                            <X className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      </div>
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
                                            prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                          );
                                        }}
                                        rows={4}
                                      />
                                    </div>

                                    <div>
                                      <label className="text-sm font-medium mb-2 block">Detailed Description (Optional)</label>
                                      <Textarea
                                        placeholder="Add detailed description, context, or metadata..."
                                        value={selectedPhoto.detailedDescription || ''}
                                        onChange={(e) => {
                                          const updatedPhoto = { ...selectedPhoto, detailedDescription: e.target.value };
                                          setSelectedPhoto(updatedPhoto);
                                          setUploadedPhotos(prev => 
                                            prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                          );
                                        }}
                                        rows={3}
                                      />
                                    </div>

                                    <div>
                                      <label className="text-sm font-medium mb-2 block">Tags (Optional)</label>
                                      <div className="flex flex-wrap gap-2 mb-2">
                                        {selectedPhoto.tags?.map((tag, index) => (
                                          <Badge key={index} variant="secondary" className="flex items-center gap-1">
                                            {tag}
                                            <X 
                                              className="w-3 h-3 cursor-pointer hover:text-red-500" 
                                              onClick={() => removeTag(selectedPhoto.id, tag)}
                                            />
                                          </Badge>
                                        ))}
                                      </div>
                                      <div className="flex gap-2">
                                        <Input
                                          placeholder="Add a tag..."
                                          value={newTag}
                                          onChange={(e) => setNewTag(e.target.value)}
                                          onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                              e.preventDefault();
                                              addTag(selectedPhoto.id);
                                            }
                                          }}
                                        />
                                        <Button
                                          size="sm"
                                          onClick={() => addTag(selectedPhoto.id)}
                                          disabled={!newTag.trim()}
                                        >
                                          <Tag className="w-4 h-4" />
                                        </Button>
                                      </div>
                                    </div>

                                    <div className="space-y-3">
                                      <label className="text-sm font-medium">Filters</label>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-xs text-gray-600">Brightness</label>
                                          <Slider
                                            value={[selectedPhoto.filters.brightness]}
                                            onValueChange={([value]) => {
                                              const updatedPhoto = { 
                                                ...selectedPhoto, 
                                                filters: { ...selectedPhoto.filters, brightness: value }
                                              };
                                              setSelectedPhoto(updatedPhoto);
                                              setUploadedPhotos(prev => 
                                                prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                              );
                                            }}
                                            max={200}
                                            min={50}
                                            step={1}
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs text-gray-600">Contrast</label>
                                          <Slider
                                            value={[selectedPhoto.filters.contrast]}
                                            onValueChange={([value]) => {
                                              const updatedPhoto = { 
                                                ...selectedPhoto, 
                                                filters: { ...selectedPhoto.filters, contrast: value }
                                              };
                                              setSelectedPhoto(updatedPhoto);
                                              setUploadedPhotos(prev => 
                                                prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                              );
                                            }}
                                            max={200}
                                            min={50}
                                            step={1}
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs text-gray-600">Saturation</label>
                                          <Slider
                                            value={[selectedPhoto.filters.saturation]}
                                            onValueChange={([value]) => {
                                              const updatedPhoto = { 
                                                ...selectedPhoto, 
                                                filters: { ...selectedPhoto.filters, saturation: value }
                                              };
                                              setSelectedPhoto(updatedPhoto);
                                              setUploadedPhotos(prev => 
                                                prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                              );
                                            }}
                                            max={200}
                                            min={0}
                                            step={1}
                                          />
                                        </div>
                                        <div>
                                          <label className="text-xs text-gray-600">Blur</label>
                                          <Slider
                                            value={[selectedPhoto.filters.blur]}
                                            onValueChange={([value]) => {
                                              const updatedPhoto = { 
                                                ...selectedPhoto, 
                                                filters: { ...selectedPhoto.filters, blur: value }
                                              };
                                              setSelectedPhoto(updatedPhoto);
                                              setUploadedPhotos(prev => 
                                                prev.map(p => p.id === selectedPhoto.id ? updatedPhoto : p)
                                              );
                                            }}
                                            max={10}
                                            min={0}
                                            step={0.1}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                        <div className="p-3">
                          <Input
                            placeholder="Add caption..."
                            value={photo.caption}
                            onChange={(e) => {
                              setUploadedPhotos(prev => 
                                prev.map(p => 
                                  p.id === photo.id ? { ...p, caption: e.target.value } : p
                                )
                              );
                            }}
                            className="text-sm"
                          />
                          {photo.tags && photo.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {photo.tags.map((tag, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
              <div className="space-y-6">
                {/* Save and Publish Actions */}
                <div className="flex flex-wrap gap-4">
                  <Button onClick={handleSaveStory} disabled={saveStatus === 'saving'}>
                    <Save className="w-4 h-4 mr-2" />
                    {saveStatus === 'saving' ? 'Saving...' : 'Save Story'}
                  </Button>
                  
                  <Button 
                    onClick={(e) => {
                      console.log('🚀 Frontend: Publish button clicked!');
                      console.log('🚀 Frontend: Button state - isPublishing:', isPublishing, 'storyTitle:', storyTitle);
                      console.log('🚀 Frontend: Event details:', e);
                      console.log('🚀 Frontend: Button disabled?', isPublishing || !storyTitle.trim());
                      console.log('🚀 Frontend: uploadedPhotos length:', uploadedPhotos.length);
                      console.log('🚀 Frontend: chapters length:', chapters.length);
                      e.preventDefault();
                      publishStory();
                    }} 
                    disabled={isPublishing || !storyTitle.trim()}
                    className={`${isPublishing || !storyTitle.trim() ? 'opacity-50 cursor-not-allowed' : ''}`}
                    variant={publishedUrl ? "secondary" : "default"}
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    {isPublishing ? 'Publishing...' : publishedUrl ? 'Published' : 'Publish Story'}
                  </Button>
                  
                  {publishedUrl && (
                    <Badge variant="outline" className="px-3 py-1">
                      <Globe className="w-3 h-3 mr-1" />
                      Live at {publishedUrl}
                    </Badge>
                  )}
                </div>

                {/* Enhanced Sharing Options */}
                {publishedUrl && (
                  <div className="border-2 border-green-200 dark:border-green-700 rounded-lg p-6 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
                    <h3 className="font-semibold text-lg mb-4 flex items-center text-green-700 dark:text-green-300">
                      <Share className="w-5 h-5 mr-2" />
                      🎉 Story Published! Share It Now
                    </h3>
                    
                    {/* Quick Share URL with prominent styling */}
                    <div className="space-y-4">
                      <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border shadow-sm">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                          Your story is live at:
                        </label>
                        <div className="flex gap-2">
                          <Input 
                            value={`https://${publishedUrl}`} 
                            readOnly 
                            className="flex-1 text-sm font-mono bg-gray-50 dark:bg-gray-900"
                          />
                          <Button 
                            size="sm" 
                            variant="default"
                            onClick={() => copyToClipboard(`https://${publishedUrl}`)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Copy className="w-4 h-4 mr-1" />
                            Copy Link
                          </Button>
                        </div>
                      </div>

                      {/* Social Media Sharing with clear CTAs */}
                      <div className="space-y-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Click to share on social media:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => shareToSocial('facebook')}
                            className="w-full justify-center border-blue-300 hover:bg-blue-50"
                          >
                            📘 Facebook
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => shareToSocial('twitter')}
                            className="w-full justify-center border-sky-300 hover:bg-sky-50"
                          >
                            🐦 Twitter
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => shareToSocial('linkedin')}
                            className="w-full justify-center border-blue-400 hover:bg-blue-50"
                          >
                            💼 LinkedIn
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => shareToSocial('whatsapp')}
                            className="w-full justify-center border-green-400 hover:bg-green-50"
                          >
                            📱 WhatsApp
                          </Button>
                        </div>
                      </div>

                      {/* QR Code Section */}
                      <div className="pt-4 border-t border-green-200 dark:border-green-700">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Generate QR code for easy sharing:
                          </p>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={generateQRCode}
                            disabled={isGeneratingQR}
                            className="border-purple-300 hover:bg-purple-50"
                          >
                            {isGeneratingQR ? (
                              <>
                                <div className="animate-spin w-3 h-3 border border-purple-600 border-t-transparent rounded-full mr-2"></div>
                                Generating...
                              </>
                            ) : (
                              <>
                                <QrCode className="w-4 h-4 mr-1" />
                                Create QR Code
                              </>
                            )}
                          </Button>
                        </div>
                        
                        {qrCodeUrl && (
                          <div className="text-center p-4 bg-white dark:bg-gray-800 rounded-lg border">
                            <img src={qrCodeUrl} alt="QR Code" className="mx-auto mb-2" />
                            <p className="text-xs text-gray-600 dark:text-gray-400">
                              Scan to view your story
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}



                {/* Export Options */}
                {selectedTemplate === "magazine" && (
                  <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                    <h3 className="font-medium mb-3 flex items-center">
                      <BookOpen className="w-4 h-4 mr-2" />
                      Magazine Export Options
                    </h3>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportStoryAsPdf('magazine')}
                        disabled={isExportingPdf || !storyTitle.trim() || uploadedPhotos.length === 0}
                        data-testid="button-export-magazine-pdf"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {isExportingPdf ? 'Generating...' : 'Export as Magazine PDF'}
                      </Button>
                    </div>
                  </div>
                )}

                {selectedTemplate === "vintage" && (
                  <div className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                    <h3 className="font-medium mb-3 flex items-center">
                      <Camera className="w-4 h-4 mr-2" />
                      Vintage Album Export Options
                    </h3>
                    <div className="space-y-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => exportStoryAsPdf('vintage')}
                        disabled={isExportingPdf || !storyTitle.trim() || uploadedPhotos.length === 0}
                        data-testid="button-export-vintage-pdf"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        {isExportingPdf ? 'Generating...' : 'Export as Vintage Album'}
                      </Button>
                    </div>
                  </div>
                )}

                {!publishedUrl && storyTitle && uploadedPhotos.length > 0 && (
                  <div className="text-center p-6 border-2 border-dashed border-amber-300 dark:border-amber-600 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                    <Globe className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                    <p className="text-amber-900 dark:text-amber-100 font-medium mb-1">Story Ready for Publishing</p>
                    <p className="text-sm text-amber-700 dark:text-amber-300 mb-3">
                      Your story is complete. Click "Publish Story" above to make it live and shareable.
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-400">
                      Once published, you'll get sharing options, QR codes, and direct links.
                    </p>
                  </div>
                )}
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