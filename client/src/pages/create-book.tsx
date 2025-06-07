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

interface PublishingLimits {
  canPublish: boolean;
  booksUsed: number;
  booksLimit: number;
  tier: string;
  message?: string;
}

export default function CreateBook() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <Link href="/self-publishing">
            <Button variant="ghost" className="mb-4" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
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
        </div>

        {/* Main Form */}
        <Card>
          <CardHeader>
            <CardTitle>Book Details</CardTitle>
            <CardDescription>
              Provide basic information about your book to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                    placeholder="Provide a brief description of your book"
                    rows={4}
                    className="mt-1"
                  />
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
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-6 border-t">
                <Link href="/self-publishing">
                  <Button variant="outline">Cancel</Button>
                </Link>
                <Button 
                  type="submit" 
                  disabled={createBookMutation.isPending}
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
          </CardContent>
        </Card>

        {/* Additional Options */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <Upload className="h-8 w-8 mx-auto text-gray-400 mb-3" />
                <h3 className="font-medium mb-2">Import Existing Content</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Upload a document to get started faster
                </p>
                <Button variant="outline" size="sm" disabled>
                  Coming Soon
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <BookOpen className="h-8 w-8 mx-auto text-gray-400 mb-3" />
                <h3 className="font-medium mb-2">Use Template</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Start with a pre-designed book template
                </p>
                <Button variant="outline" size="sm" disabled>
                  Coming Soon
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="text-center">
                <div className="h-8 w-8 mx-auto text-gray-400 mb-3 flex items-center justify-center">
                  ✨
                </div>
                <h3 className="font-medium mb-2">AI-Assisted Creation</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  Let AI help you brainstorm and outline
                </p>
                <Link href="/ai-writing">
                  <Button variant="outline" size="sm">
                    Try AI Tools
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}