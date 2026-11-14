import { remainingPublicationsLabel, type PublishingLimitsView } from "@shared/feature-contracts";
import { useState, useRef } from "react";
import { Link } from "wouter";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  BookOpen, 
  Upload, 
  Image, 
  FileText, 
  Sparkles, 
  Eye,
  Plus,
  X,
  CheckCircle,
  AlertTriangle,
  Info
} from "lucide-react";
import AITagSuggestions from "@/components/ai-tag-suggestions";

interface CreateBookRequest {
  title: string;
  description: string;
  category: string;
  targetAudience: string;
  estimatedLength: string;
  coverImageUrl?: string;
  publishedYear?: number;
  tags?: string[];
  visibility?: string;
}

type PublishingLimits = PublishingLimitsView;

export default function CreateBook() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<CreateBookRequest>({
    title: "",
    description: "",
    category: "",
    targetAudience: "",
    estimatedLength: "",
    coverImageUrl: "",
    publishedYear: new Date().getFullYear(),
    tags: [],
    visibility: "public"
  });
  
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [tagInput, setTagInput] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("basic");

  // Check publishing limits
  const { data: publishingLimits, isLoading: limitsLoading } = useQuery<PublishingLimits>({
    queryKey: ["/api/self-publishing/limits"],
  });

  const createBookMutation = useMutation({
    mutationFn: async (data: CreateBookRequest) => {
      const response = await apiRequest("POST", "/api/books", data);
      return await response.json();
    },
    onSuccess: (book) => {
      toast({
        title: "Book Created Successfully",
        description: "Redirecting to the writing canvas...",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/limits"] });
      // Redirect to book editor to start writing
      window.location.href = `/book-editor/${book.id}`;
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File Too Large",
          description: "Please upload a file smaller than 10MB",
          variant: "destructive",
        });
        return;
      }
      setUploadedFile(file);
      // Extract title from filename if title is empty
      if (!formData.title) {
        const filename = file.name.replace(/\.[^/.]+$/, "");
        handleInputChange("title", filename);
      }
    }
  };

  const handleCoverUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit for images
        toast({
          title: "Image Too Large",
          description: "Please upload an image smaller than 5MB",
          variant: "destructive",
        });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setCoverPreview(result);
        handleInputChange("coverImageUrl", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      const newTags = [...(formData.tags || []), tagInput.trim()];
      handleInputChange("tags", newTags);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    const newTags = formData.tags?.filter(tag => tag !== tagToRemove) || [];
    handleInputChange("tags", newTags);
  };

  const handleImportFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(l => l.trim());
      const guessedTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
      const description = lines.slice(0, 3).join(' ').substring(0, 300);
      setFormData(prev => ({ ...prev, title: guessedTitle, description }));
      toast({ title: "File imported", description: `Title set from "${file.name}". Review and fill in the remaining fields.` });
    };
    reader.readAsText(file);
  };

  const handleTagKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Enhanced validation
    if (!formData.title || !formData.description || !formData.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    // Check publishing limits
    if (publishingLimits && !publishingLimits.canPublish) {
      toast({
        title: "Publishing Limit Reached",
        description: publishingLimits.message || "You've reached your book publishing limit for this tier.",
        variant: "destructive",
      });
      return;
    }

    createBookMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof CreateBookRequest, value: string | string[] | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-4 md:py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <Link href="/self-publishing-marketplace">
            <Button variant="ghost" className="mb-4" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <BookOpen className="text-white text-lg md:text-xl" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Create New Book
                </h1>
                <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                  Start your self-publishing journey
                </p>
              </div>
            </div>
            
            {/* Publishing Limits Badge */}
            {publishingLimits && (
              <div className="flex items-center space-x-2">
                {publishingLimits.canPublish ? (
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    {remainingPublicationsLabel(publishingLimits)}
                  </Badge>
                ) : (
                  <Badge variant="destructive">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    Limit reached
                  </Badge>
                )}
                <Badge variant="secondary">
                  {publishingLimits.planName}
                </Badge>
              </div>
            )}
          </div>
        </div>

        {/* Publishing Limits Warning */}
        {publishingLimits && !publishingLimits.canPublish && (
          <Card className="mb-6 border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-yellow-800 dark:text-yellow-200">
                    Publishing Limit Reached
                  </h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    {publishingLimits.message}
                  </p>
                  <Link href="/self-publishing">
                    <Button variant="outline" size="sm" className="mt-2">
                      Upgrade Plan
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content */}
        <Card>
          <CardHeader>
            <CardTitle>Book Details</CardTitle>
            <CardDescription>
              Create your book with comprehensive metadata and optional content import
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic" className="flex items-center space-x-2">
                  <Info className="h-4 w-4" />
                  <span>Basic Info</span>
                </TabsTrigger>
                <TabsTrigger value="cover" className="flex items-center space-x-2">
                  <Image className="h-4 w-4" />
                  <span>Cover</span>
                </TabsTrigger>
                <TabsTrigger value="content" className="flex items-center space-x-2">
                  <FileText className="h-4 w-4" />
                  <span>Content</span>
                </TabsTrigger>
                <TabsTrigger value="advanced" className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4" />
                  <span>Advanced</span>
                </TabsTrigger>
              </TabsList>

              <form onSubmit={handleSubmit} className="mt-6">
                <TabsContent value="basic" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Title */}
                    <div className="md:col-span-2">
                      <Label htmlFor="title">Book Title *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => handleInputChange("title", e.target.value)}
                        placeholder="Enter your book title"
                        className="mt-1"
                      />
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => handleInputChange("description", e.target.value)}
                        placeholder="Provide a compelling description of your book"
                        rows={4}
                        className="mt-1"
                      />
                      {/* AI Tag Suggestions */}
                      {formData.description && formData.description.length > 50 && (
                        <div className="mt-3">
                          <AITagSuggestions
                            manualOnly
                            contentType="book"
                            contentId={0}
                            text={formData.description}
                            currentTags={formData.tags || []}
                            onTagsAccepted={(tags: string[]) => {
                              handleInputChange("tags", [...new Set([...(formData.tags || []), ...tags])]);
                            }}
                            autoSaveMode={false}
                          />
                        </div>
                      )}
                    </div>

                    {/* Category */}
                    <div>
                      <Label htmlFor="category">Category *</Label>
                      <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select a category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fiction">Fiction</SelectItem>
                          <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                          <SelectItem value="mystery">Mystery</SelectItem>
                          <SelectItem value="romance">Romance</SelectItem>
                          <SelectItem value="sci-fi">Science Fiction</SelectItem>
                          <SelectItem value="fantasy">Fantasy</SelectItem>
                          <SelectItem value="biography">Biography</SelectItem>
                          <SelectItem value="self-help">Self-Help</SelectItem>
                          <SelectItem value="business">Business</SelectItem>
                          <SelectItem value="history">History</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Target Audience */}
                    <div>
                      <Label htmlFor="targetAudience">Target Audience</Label>
                      <Select value={formData.targetAudience} onValueChange={(value) => handleInputChange("targetAudience", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select target audience" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="children">Children (0-12)</SelectItem>
                          <SelectItem value="young-adult">Young Adult (13-17)</SelectItem>
                          <SelectItem value="adult">Adult (18+)</SelectItem>
                          <SelectItem value="all-ages">All Ages</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Estimated Length */}
                    <div>
                      <Label htmlFor="estimatedLength">Estimated Length</Label>
                      <Select value={formData.estimatedLength} onValueChange={(value) => handleInputChange("estimatedLength", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select estimated length" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="short">Short (&lt; 50 pages)</SelectItem>
                          <SelectItem value="medium">Medium (50-200 pages)</SelectItem>
                          <SelectItem value="long">Long (200-400 pages)</SelectItem>
                          <SelectItem value="epic">Epic (400+ pages)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Published Year */}
                    <div>
                      <Label htmlFor="publishedYear">Publication Year</Label>
                      <Input
                        id="publishedYear"
                        type="number"
                        value={formData.publishedYear || ""}
                        onChange={(e) => handleInputChange("publishedYear", parseInt(e.target.value))}
                        placeholder="2024"
                        min="1900"
                        max="2030"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="cover" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Cover Upload */}
                    <div>
                      <Label>Book Cover</Label>
                      <div className="mt-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                        <input
                          type="file"
                          ref={coverInputRef}
                          onChange={handleCoverUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        {coverPreview ? (
                          <div className="space-y-4">
                            <img
                              src={coverPreview}
                              alt="Cover preview"
                              className="max-w-48 max-h-64 mx-auto rounded-lg shadow-md"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => coverInputRef.current?.click()}
                            >
                              Change Cover
                            </Button>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <Image className="h-12 w-12 mx-auto text-gray-400" />
                            <div>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => coverInputRef.current?.click()}
                              >
                                Upload Cover Image
                              </Button>
                              <p className="text-sm text-gray-500 mt-2">
                                PNG, JPG up to 5MB. Recommended: 1600x2400px
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Cover Tips */}
                    <div className="space-y-4">
                      <h3 className="font-medium">Cover Design Tips</h3>
                      <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Use high-contrast colors for readability</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Keep text large and legible at thumbnail size</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Follow genre conventions for your target audience</span>
                        </div>
                        <div className="flex items-start space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <span>Ensure cover works in both color and grayscale</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="content" className="space-y-6">
                  <div className="space-y-6">
                    {/* File Upload */}
                    <div>
                      <Label>Import Existing Content (Optional)</Label>
                      <div className="mt-2 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileUpload}
                          accept=".pdf,.docx,.txt,.md"
                          className="hidden"
                        />
                        {uploadedFile ? (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <FileText className="h-8 w-8 text-blue-500" />
                              <div>
                                <p className="font-medium">{uploadedFile.name}</p>
                                <p className="text-sm text-gray-500">
                                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setUploadedFile(null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="text-center space-y-4">
                            <Upload className="h-12 w-12 mx-auto text-gray-400" />
                            <div>
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => fileInputRef.current?.click()}
                              >
                                Upload Document
                              </Button>
                              <p className="text-sm text-gray-500 mt-2">
                                Supports PDF, DOCX, TXT, MD files up to 10MB
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Content Options */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Card className="p-4">
                        <div className="flex items-center space-x-3">
                          <FileText className="h-8 w-8 text-blue-500" />
                          <div>
                            <h3 className="font-medium">Start Writing</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Begin with a blank canvas
                            </p>
                          </div>
                        </div>
                      </Card>

                      <Card className="p-4">
                        <div className="flex items-center space-x-3">
                          <Sparkles className="h-8 w-8 text-purple-500" />
                          <div>
                            <h3 className="font-medium">AI-Generated</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Create with AI assistance
                            </p>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Tags */}
                    <div className="md:col-span-2">
                      <Label htmlFor="tags">Tags</Label>
                      <div className="mt-2 space-y-3">
                        <div className="flex space-x-2">
                          <Input
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyPress={handleTagKeyPress}
                            placeholder="Add tags (press Enter)"
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={addTag}
                            disabled={!tagInput.trim()}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                        {formData.tags && formData.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {formData.tags.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => removeTag(tag)}
                                  className="hover:bg-gray-300 rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Visibility */}
                    <div>
                      <Label htmlFor="visibility">Visibility</Label>
                      <Select value={formData.visibility} onValueChange={(value) => handleInputChange("visibility", value)}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select visibility" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public</SelectItem>
                          <SelectItem value="organization">Organization Only</SelectItem>
                          <SelectItem value="private">Private</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </TabsContent>

                {/* Action Buttons */}
                <div className="flex justify-between items-center pt-6 border-t mt-8">
                  <div className="flex space-x-2">
                    <Link href="/self-publishing">
                      <Button variant="outline">Cancel</Button>
                    </Link>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        const preview = {
                          title: formData.title || "Untitled Book",
                          description: formData.description || "No description provided",
                          category: formData.category || "Uncategorized",
                          coverImageUrl: coverPreview
                        };
                        // Could open a preview modal here
                      }}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={createBookMutation.isPending || (publishingLimits && !publishingLimits.canPublish)}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    {createBookMutation.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <BookOpen className="h-4 w-4 mr-2" />
                        Create Book
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Tabs>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <Sparkles className="h-12 w-12 mx-auto text-purple-500" />
                <div>
                  <h3 className="font-medium text-lg">AI Book Generator</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Generate a complete book from a simple prompt
                  </p>
                </div>
                <Link href="/ai-writing">
                  <Button variant="outline" className="w-full">
                    Try AI Generator
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <BookOpen className="h-12 w-12 mx-auto text-blue-500" />
                <div>
                  <h3 className="font-medium text-lg">AI Book Generator</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Generate a complete book structure using AI
                  </p>
                </div>
                <Link href="/ai-book-generation">
                  <Button variant="outline" className="w-full">
                    Try AI Generator
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <Upload className="h-12 w-12 mx-auto text-green-500" />
                <div>
                  <h3 className="font-medium text-lg">Import & Convert</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Upload a text file to auto-fill your book details
                  </p>
                </div>
                <input
                  ref={importInputRef}
                  type="file"
                  accept=".txt,.md,.text"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <Button variant="outline" className="w-full" onClick={() => importInputRef.current?.click()}>
                  Import Text File
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}