import { useState, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { 
  Share2, 
  Filter, 
  Calendar, 
  Tag, 
  Eye, 
  Link, 
  FileText, 
  Download, 
  Settings,
  Check,
  Copy,
  ExternalLink,
  BarChart3,
  MessageCircle,
  BookOpen,
  Globe,
  Lock,
  Code,
  FileDown,
  Hash
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  endDate?: string;
  photos: string[];
  tags: string[];
  location?: string;
  mood?: string;
  weather?: string;
}

interface BlogPost {
  id: string;
  title: string;
  intro: string;
  coverImage: string;
  theme: 'clean' | 'modern' | 'minimal';
  entries: JournalEntry[];
  isPublic: boolean;
  url: string;
  views: number;
  createdAt: string;
}

const mockEntries: JournalEntry[] = [
  {
    id: "1",
    title: "First Day in Lisbon",
    content: "Arrived in Portugal today! The energy here is incredible. Started with pastéis de nata at a local café.",
    date: "2024-05-10",
    photos: ["photo1.jpg", "photo2.jpg"],
    tags: ["Portugal", "Travel", "Food", "Lisbon"],
    location: "Lisbon, Portugal",
    mood: "Excited",
    weather: "Sunny"
  },
  {
    id: "2",
    title: "Porto Wine Tasting",
    content: "Spent the day exploring Porto's wine cellars. The Douro valley views were breathtaking.",
    date: "2024-05-15",
    photos: ["photo3.jpg"],
    tags: ["Portugal", "Wine", "Porto", "Food"],
    location: "Porto, Portugal",
    mood: "Relaxed",
    weather: "Cloudy"
  },
  {
    id: "3",
    title: "Hiking in Sintra",
    content: "Explored the magical palaces and gardens of Sintra. The Pena Palace was absolutely stunning.",
    date: "2024-05-18",
    photos: ["photo4.jpg", "photo5.jpg"],
    tags: ["Portugal", "Nature", "Hiking", "Sintra"],
    location: "Sintra, Portugal",
    mood: "Adventurous",
    weather: "Partly cloudy"
  }
];

export default function JournalSharing() {
  const { data: rawEntries = [] } = useQuery<any[]>({ queryKey: ['/api/bullet-journal/entries'] });

  const entries: JournalEntry[] = useMemo(() => {
    if (rawEntries.length === 0) return mockEntries;
    return rawEntries.map((e: any) => ({
      id: String(e.id),
      title: (e.content || "").split('\n')[0].slice(0, 80) || "Untitled Entry",
      content: e.content || "",
      date: e.entryDate || new Date(e.createdAt).toISOString().split('T')[0],
      photos: [],
      tags: e.tags || [],
      mood: e.mood || undefined,
    }));
  }, [rawEntries]);

  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<JournalEntry[]>([]);
  const [showBlogBuilder, setShowBlogBuilder] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showPublishOptions, setShowPublishOptions] = useState(false);
  
  // Blog post configuration
  const [blogTitle, setBlogTitle] = useState("");
  const [blogIntro, setBlogIntro] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [selectedTheme, setSelectedTheme] = useState<'clean' | 'modern' | 'minimal'>('modern');
  const [publishedUrl, setPublishedUrl] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  
  const { toast } = useToast();

  // Get all available tags
  const allTags = Array.from(new Set(entries.flatMap(entry => entry.tags)));

  // Filter entries based on selected criteria
  useEffect(() => {
    let filtered = entries;

    if (selectedTags.length > 0) {
      filtered = filtered.filter(entry => 
        selectedTags.some(tag => entry.tags.includes(tag))
      );
    }

    if (dateRange.start) {
      filtered = filtered.filter(entry => entry.date >= dateRange.start);
    }

    if (dateRange.end) {
      filtered = filtered.filter(entry => entry.date <= dateRange.end);
    }

    setFilteredEntries(filtered);
  }, [selectedTags, dateRange, entries]);

  const toggleTagSelection = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const toggleEntrySelection = (entryId: string) => {
    setSelectedEntries(prev => 
      prev.includes(entryId)
        ? prev.filter(id => id !== entryId)
        : [...prev, entryId]
    );
  };

  const selectAllEntries = () => {
    setSelectedEntries(filteredEntries.map(entry => entry.id));
  };

  const clearSelection = () => {
    setSelectedEntries([]);
  };

  const startBlogCreation = () => {
    if (selectedEntries.length === 0) {
      toast({
        title: "No entries selected",
        description: "Please select at least one journal entry to share.",
        variant: "destructive"
      });
      return;
    }

    // Auto-generate blog title from first entry or tags
    const firstEntry = filteredEntries.find(e => selectedEntries.includes(e.id));
    if (firstEntry && !blogTitle) {
      setBlogTitle(firstEntry.title);
    }

    setShowBlogBuilder(true);
  };

  const generateBlogUrl = (title: string) => {
    const slug = title.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    return `bookbridge.app/demo-user/${slug}`;
  };

  const publishBlog = async (accessLevel: 'public' | 'private') => {
    setIsPublishing(true);
    try {
      const response = await apiRequest("POST", "/api/journal/blog-posts", {
        title: blogTitle,
        intro: blogIntro,
        coverImage: coverImage || null,
        theme: selectedTheme,
        entryIds: selectedEntries.map(id => parseInt(id)).filter(n => !isNaN(n)),
        isPublic: accessLevel === 'public'
      });
      const post = await response.json();
      const url = `bookbridge.app/blog/${post.slug || post.id}`;
      setPublishedUrl(url);
      setShowPublishOptions(true);
      toast({
        title: "Blog published successfully!",
        description: `Your journal blog is now ${accessLevel === 'public' ? 'publicly' : 'privately'} available.`
      });
    } catch (error) {
      toast({ title: "Failed to publish", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsPublishing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Link has been copied to your clipboard."
    });
  };

  const getSelectedEntriesData = () => {
    return filteredEntries.filter(entry => selectedEntries.includes(entry.id));
  };

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Share Journal as Blog
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
          Transform your journal entries into beautiful, shareable blog posts
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
        {/* Entry Selection Panel */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-lg sm:text-xl">
                <Filter className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Filter Entries
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Tag Filter */}
              <div>
                <label className="text-sm font-medium mb-2 block">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {allTags.map(tag => (
                    <Badge 
                      key={tag}
                      variant={selectedTags.includes(tag) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80 transition-colors"
                      onClick={() => toggleTagSelection(tag)}
                    >
                      <Tag className="w-3 h-3 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Date Range Filter */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Date</label>
                  <Input 
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">End Date</label>
                  <Input 
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
              </div>

              {/* Clear Filters */}
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setSelectedTags([]);
                  setDateRange({ start: "", end: "" });
                }}
                className="w-full sm:w-auto"
              >
                Clear Filters
              </Button>
            </CardContent>
          </Card>

          {/* Filtered Entries */}
          <Card>
            <CardHeader>
              <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <span className="text-lg sm:text-xl">Journal Entries ({filteredEntries.length})</span>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={selectAllEntries}
                    className="w-full sm:w-auto"
                  >
                    Select All
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearSelection}
                    className="w-full sm:w-auto"
                  >
                    Clear Selection
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {filteredEntries.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No entries match your filters</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredEntries.map(entry => (
                    <div 
                      key={entry.id}
                      className={`p-3 sm:p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedEntries.includes(entry.id)
                          ? "border-primary bg-primary/5" 
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                      onClick={() => toggleEntrySelection(entry.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center">
                          <Checkbox 
                            checked={selectedEntries.includes(entry.id)}
                            onChange={() => toggleEntrySelection(entry.id)}
                            className="mr-3"
                          />
                          <div>
                            <h3 className="font-medium text-sm sm:text-base">{entry.title}</h3>
                            <p className="text-xs sm:text-sm text-gray-500">{entry.date}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {entry.tags.slice(0, 2).map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {entry.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{entry.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {entry.content}
                      </p>
                      {entry.photos.length > 0 && (
                        <div className="mt-2 flex items-center text-xs text-gray-500">
                          <FileText className="w-3 h-3 mr-1" />
                          {entry.photos.length} photo{entry.photos.length !== 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Panel */}
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Share Selection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary mb-2">
                  {selectedEntries.length}
                </div>
                <p className="text-sm text-gray-600">entries selected</p>
              </div>

              <Button 
                onClick={startBlogCreation}
                disabled={selectedEntries.length === 0}
                className="w-full"
                size="lg"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Create Blog Post
              </Button>

              {selectedEntries.length > 0 && (
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-medium mb-2">Preview</h4>
                  <div className="space-y-2">
                    {getSelectedEntriesData().slice(0, 3).map(entry => (
                      <div key={entry.id} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                        <span className="font-medium">{entry.title}</span>
                        <span className="text-gray-500 ml-2">{entry.date}</span>
                      </div>
                    ))}
                    {selectedEntries.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{selectedEntries.length - 3} more entries
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Blog Builder Dialog */}
      <Dialog open={showBlogBuilder} onOpenChange={setShowBlogBuilder}>
        <DialogContent className="w-[95vw] max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Blog Post Builder
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="details" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
              <TabsTrigger value="publish">Publish</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-4 mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Blog Title</label>
                    <Input 
                      value={blogTitle}
                      onChange={(e) => setBlogTitle(e.target.value)}
                      placeholder="Enter blog post title..."
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Introduction (Optional)</label>
                    <Textarea 
                      value={blogIntro}
                      onChange={(e) => setBlogIntro(e.target.value)}
                      placeholder="Write a brief introduction to your journal blog..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Cover Image</label>
                    <div className="flex gap-2">
                      <Input 
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        placeholder="Image URL or upload..."
                      />
                      <Button variant="outline" size="sm">Upload</Button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Theme</label>
                  <Select value={selectedTheme} onValueChange={(value: 'clean' | 'modern' | 'minimal') => setSelectedTheme(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="modern">Modern</SelectItem>
                      <SelectItem value="clean">Clean</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>

                  <div className="mt-4 p-3 border rounded-lg">
                    <h4 className="text-sm font-medium mb-2">Selected Entries</h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {getSelectedEntriesData().map(entry => (
                        <div key={entry.id} className="text-xs p-2 bg-gray-50 dark:bg-gray-800 rounded">
                          {entry.title} • {entry.date}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="preview" className="mt-4">
              <div className={`border rounded-lg p-4 ${selectedTheme === 'modern' ? 'bg-white' : selectedTheme === 'clean' ? 'bg-gray-50' : 'bg-white'}`}>
                <div className="max-w-2xl mx-auto">
                  <h1 className="text-2xl font-bold mb-4">{blogTitle || "Your Blog Title"}</h1>
                  
                  {blogIntro && (
                    <div className="text-gray-600 mb-6 italic">
                      {blogIntro}
                    </div>
                  )}

                  <div className="space-y-6">
                    {getSelectedEntriesData().map(entry => (
                      <article key={entry.id} className="border-b border-gray-200 pb-6">
                        <div className="flex items-center justify-between mb-3">
                          <h2 className="text-xl font-semibold">{entry.title}</h2>
                          <time className="text-sm text-gray-500">{entry.date}</time>
                        </div>
                        
                        <div className="prose prose-sm max-w-none mb-3">
                          {entry.content}
                        </div>

                        {entry.location && (
                          <div className="text-sm text-gray-600 mb-2">
                            📍 {entry.location}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1">
                          {entry.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="mt-8 pt-4 border-t text-center text-sm text-gray-500">
                    <span>Powered by BookBridge</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="publish" className="mt-4">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => publishBlog('public')}>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        <Globe className="w-5 h-5 mr-2 text-green-600" />
                        <h3 className="font-medium">Public Link</h3>
                      </div>
                      <p className="text-sm text-gray-600">Anyone can view with the link</p>
                      <p className="text-xs text-gray-500 mt-2">Perfect for sharing on social media</p>
                    </CardContent>
                  </Card>

                  <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => publishBlog('private')}>
                    <CardContent className="p-4">
                      <div className="flex items-center mb-2">
                        <Lock className="w-5 h-5 mr-2 text-blue-600" />
                        <h3 className="font-medium">Private Link</h3>
                      </div>
                      <p className="text-sm text-gray-600">Requires access code to view</p>
                      <p className="text-xs text-gray-500 mt-2">Share with specific people only</p>
                    </CardContent>
                  </Card>
                </div>

                {isPublishing && (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-sm text-gray-600">Publishing your blog...</p>
                    <Progress value={66} className="w-32 mx-auto mt-2" />
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* Publish Success Dialog */}
      <Dialog open={showPublishOptions} onOpenChange={setShowPublishOptions}>
        <DialogContent className="w-[95vw] max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center text-lg sm:text-xl">
              <Check className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-green-600" />
              Blog Published Successfully!
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm text-green-800 dark:text-green-200">
                Your journal blog "{blogTitle}" is now live and ready to share!
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="text-sm font-medium">Blog URL</p>
                  <p className="text-xs text-gray-500 truncate">{publishedUrl}</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => copyToClipboard(`https://${publishedUrl}`)}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open(`https://${publishedUrl}`, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="w-full">
                  <Code className="w-4 h-4 mr-2" />
                  Embed Code
                </Button>
                <Button variant="outline" className="w-full">
                  <FileDown className="w-4 h-4 mr-2" />
                  Export PDF
                </Button>
                <Button variant="outline" className="w-full">
                  <Hash className="w-4 h-4 mr-2" />
                  Export Markdown
                </Button>
                <Button variant="outline" className="w-full">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="text-sm font-medium mb-2">What's Next?</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Share your blog link on social media</li>
                <li>• Track views and engagement in Analytics</li>
                <li>• Create more blog posts from your journal entries</li>
                <li>• Enable comments to engage with your readers</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}