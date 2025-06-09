import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Upload, Type, Layout, Palette, Save, Eye, Share, X, Edit3, Move, RotateCw, ZoomIn, ZoomOut, Filter, Layers, BookOpen, PenTool, Tag, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation: number;
  caption: string;
  storyText: string;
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
}

export default function PhotoStoryCreation() {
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
  const [storyMode, setStoryMode] = useState<'photos' | 'writing' | 'chapters'>('photos');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const templates = [
    { id: "modern", name: "Modern", preview: "Clean and minimalist design" },
    { id: "vintage", name: "Vintage", preview: "Classic sepia-toned layout" },
    { id: "journal", name: "Journal", preview: "Handwritten diary style" },
    { id: "magazine", name: "Magazine", preview: "Editorial-style layout" }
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
          position: { x: 50, y: 50 },
          size: { width: 300, height: 200 },
          rotation: 0,
          caption: "",
          storyText: "",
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
      title: `Chapter ${chapters.length + 1}`,
      content: "",
      photos: [],
      order: chapters.length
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

  const saveStory = async () => {
    if (!storyTitle.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your photo story",
        variant: "destructive"
      });
      return;
    }

    try {
      // Here you would typically save to backend
      toast({
        title: "Story saved",
        description: "Your photo story has been saved as a draft"
      });
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Failed to save your story. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Create Photo Story
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Build immersive multimedia narratives combining photos, text, and interactive elements
        </p>
      </div>

      {/* Story Creation Tabs */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="details">Story Details</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="writing">Writing</TabsTrigger>
          <TabsTrigger value="chapters">Chapters</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Story Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Type className="w-5 h-5 mr-2" />
                    Story Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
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

              {/* Template Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Layout className="w-5 h-5 mr-2" />
                    Choose Template
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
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
                        <h3 className="font-medium mb-1">{template.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{template.preview}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar for Details Tab */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full" onClick={saveStory}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Story
                  </Button>
                  <Button variant="outline" className="w-full">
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

        <TabsContent value="photos" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Photo Upload Area */}
              <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Camera className="w-5 h-5 mr-2" />
                  Photos & Media
                </div>
                <Badge variant="outline">{uploadedPhotos.length} photos</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragging 
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" 
                    : "border-gray-300 dark:border-gray-600"
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Upload Your Photos</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop photos here, or click to browse
                </p>
                <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                  <Upload className="w-4 h-4 mr-2" />
                  {isUploading ? "Uploading..." : "Browse Files"}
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
              
              {/* Uploaded Photos Grid */}
              {uploadedPhotos.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium mb-3">Uploaded Photos</h4>
                  <div className="grid grid-cols-3 gap-3">
                    {uploadedPhotos.map((photo) => (
                      <div key={photo.id} className="relative group">
                        <img
                          src={photo.preview}
                          alt="Uploaded photo"
                          className="w-full h-20 object-cover rounded cursor-pointer transition-opacity group-hover:opacity-75"
                          style={{
                            transform: `rotate(${photo.rotation}deg)`,
                            filter: `brightness(${photo.filters.brightness}%) contrast(${photo.filters.contrast}%) saturate(${photo.filters.saturation}%) blur(${photo.filters.blur}px)`
                          }}
                          onClick={() => setSelectedPhoto(photo)}
                        />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="flex space-x-1">
                            <Button size="sm" variant="secondary" onClick={() => rotatePhoto(photo.id)}>
                              <RotateCw className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => removePhoto(photo.id)}>
                              <X className="w-3 h-3" />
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

          {/* Story Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="w-5 h-5 mr-2" />
                Story Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Your photo story preview will appear here
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Tools */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" onClick={saveStory}>
                <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Eye className="w-4 h-4 mr-2" />
                    Preview Story
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl">
                  <DialogHeader>
                    <DialogTitle>Story Preview</DialogTitle>
                  </DialogHeader>
                  <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
                    <h2 className="text-2xl font-bold mb-2">{storyTitle || "Untitled Story"}</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{storyDescription}</p>
                    <div className="grid grid-cols-2 gap-4">
                      {uploadedPhotos.map((photo) => (
                        <div key={photo.id} className="relative">
                          <img
                            src={photo.preview}
                            alt="Story photo"
                            className="w-full h-48 object-cover rounded-lg"
                            style={{
                              transform: `rotate(${photo.rotation}deg)`,
                              filter: `brightness(${photo.filters.brightness}%) contrast(${photo.filters.contrast}%) saturate(${photo.filters.saturation}%) blur(${photo.filters.blur}px)`
                            }}
                          />
                          {photo.caption && (
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 rounded-b-lg">
                              <p className="text-sm">{photo.caption}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <Button variant="outline" className="w-full">
                <Share className="w-4 h-4 mr-2" />
                Share Story
              </Button>
            </CardContent>
          </Card>

          {/* Design Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Palette className="w-5 h-5 mr-2" />
                Design Tools
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Color Theme</label>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full cursor-pointer border-2 border-white shadow-md"></div>
                  <div className="w-8 h-8 bg-green-500 rounded-full cursor-pointer border-2 border-white shadow-md"></div>
                  <div className="w-8 h-8 bg-purple-500 rounded-full cursor-pointer border-2 border-white shadow-md"></div>
                  <div className="w-8 h-8 bg-orange-500 rounded-full cursor-pointer border-2 border-white shadow-md"></div>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Story Type</label>
                <div className="space-y-2">
                  <Badge variant="outline" className="cursor-pointer">Travel</Badge>
                  <Badge variant="outline" className="cursor-pointer">Family</Badge>
                  <Badge variant="outline" className="cursor-pointer">Events</Badge>
                  <Badge variant="outline" className="cursor-pointer">Business</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tips */}
          <Card>
            <CardHeader>
              <CardTitle>Pro Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                <li>• Use high-resolution images for best quality</li>
                <li>• Tell a story with a clear beginning, middle, and end</li>
                <li>• Mix wide shots with close-ups for visual variety</li>
                <li>• Add captions to provide context</li>
                <li>• Use consistent color themes throughout</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Photo Editor Dialog */}
      {selectedPhoto && (
        <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
          <DialogContent className="max-w-6xl">
            <DialogHeader>
              <DialogTitle>Edit Photo</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Photo Preview */}
              <div className="lg:col-span-2">
                <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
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
                <div className="mt-4">
                  <label className="text-sm font-medium mb-2 block">Photo Caption</label>
                  <Input
                    placeholder="Add a caption to your photo..."
                    value={selectedPhoto.caption}
                    onChange={(e) => {
                      setUploadedPhotos(prev => 
                        prev.map(photo => 
                          photo.id === selectedPhoto.id 
                            ? { ...photo, caption: e.target.value }
                            : photo
                        )
                      );
                      setSelectedPhoto({ ...selectedPhoto, caption: e.target.value });
                    }}
                  />
                </div>
              </div>

              {/* Editing Controls */}
              <div className="space-y-6">
                {/* Basic Controls */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Basic Adjustments</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => rotatePhoto(selectedPhoto.id)}
                    >
                      <RotateCw className="w-4 h-4 mr-2" />
                      Rotate 90°
                    </Button>
                  </CardContent>
                </Card>

                {/* Filter Controls */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm flex items-center">
                      <Filter className="w-4 h-4 mr-2" />
                      Filters & Effects
                    </CardTitle>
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
                    
                    <div>
                      <label className="text-xs font-medium mb-2 block">
                        Blur: {selectedPhoto.filters.blur}px
                      </label>
                      <Slider
                        value={[selectedPhoto.filters.blur]}
                        onValueChange={([value]) => updatePhotoFilter(selectedPhoto.id, 'blur', value)}
                        max={10}
                        min={0}
                        step={0.1}
                        className="w-full"
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Filter Presets */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Quick Filters</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        updatePhotoFilter(selectedPhoto.id, 'brightness', 100);
                        updatePhotoFilter(selectedPhoto.id, 'contrast', 100);
                        updatePhotoFilter(selectedPhoto.id, 'saturation', 100);
                        updatePhotoFilter(selectedPhoto.id, 'blur', 0);
                      }}
                    >
                      Reset to Original
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        updatePhotoFilter(selectedPhoto.id, 'brightness', 110);
                        updatePhotoFilter(selectedPhoto.id, 'contrast', 120);
                        updatePhotoFilter(selectedPhoto.id, 'saturation', 130);
                      }}
                    >
                      Vivid
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        updatePhotoFilter(selectedPhoto.id, 'brightness', 90);
                        updatePhotoFilter(selectedPhoto.id, 'contrast', 110);
                        updatePhotoFilter(selectedPhoto.id, 'saturation', 80);
                      }}
                    >
                      Vintage
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        updatePhotoFilter(selectedPhoto.id, 'saturation', 0);
                        updatePhotoFilter(selectedPhoto.id, 'contrast', 110);
                      }}
                    >
                      Black & White
                    </Button>
                  </CardContent>
                </Card>

                {/* Actions */}
                <div className="flex space-x-2">
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={() => {
                      removePhoto(selectedPhoto.id);
                      setSelectedPhoto(null);
                    }}
                  >
                    <X className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                  <Button 
                    size="sm"
                    onClick={() => setSelectedPhoto(null)}
                  >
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