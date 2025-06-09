import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Share,
  Eye,
  Globe,
  Lock,
  Copy,
  ExternalLink,
  Download,
  Camera,
  FileText,
  Palette,
  Settings,
  QrCode,
  Mail,
  MessageSquare,
  Facebook,
  Twitter,
  Instagram,
  CheckCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import QRCode from "qrcode";

interface PhotoStoryEntry {
  id: string;
  title: string;
  content: string;
  photos: string[];
  order: number;
  date?: string;
}

interface PhotoStory {
  id: string;
  title: string;
  description: string;
  chapters: PhotoStoryEntry[];
  tags: string[];
  coverImage?: string;
  createdAt: string;
  lastModified: string;
  template: 'modern' | 'vintage' | 'journal' | 'magazine';
}

const mockPhotoStory: PhotoStory = {
  id: "story-1",
  title: "Portugal Travel Adventures",
  description: "My incredible journey through Portugal's stunning landscapes and culture",
  chapters: [
    {
      id: "ch1",
      title: "Arrival in Lisbon",
      content: "The colorful trams climbing the steep hills welcomed me to this vibrant city. The smell of fresh pastéis de nata filled the air as I wandered through the narrow cobblestone streets of Alfama.",
      photos: ["lisbon-tram.jpg", "pasteis-shop.jpg"],
      order: 0,
      date: "2024-05-01"
    },
    {
      id: "ch2", 
      title: "Porto's Wine Cellars",
      content: "Crossing the Dom Luís I Bridge into Porto felt like stepping into a fairytale. The ancient wine cellars of Vila Nova de Gaia held centuries of tradition in every bottle.",
      photos: ["porto-bridge.jpg", "wine-cellar.jpg", "port-wine.jpg"],
      order: 1,
      date: "2024-05-05"
    },
    {
      id: "ch3",
      title: "Coastal Beauty of Nazaré",
      content: "The fishing boats painted in bright colors dotted the beach while massive waves crashed against the cliffs. This small coastal town captured the soul of Portuguese maritime culture.",
      photos: ["nazare-boats.jpg", "big-waves.jpg"],
      order: 2,
      date: "2024-05-10"
    }
  ],
  tags: ["Travel", "Portugal", "Photography", "Culture"],
  coverImage: "portugal-cover.jpg",
  createdAt: "2024-05-01",
  lastModified: "2024-05-25",
  template: "modern" as const
};

export default function PhotoStorySharing() {
  const [story] = useState<PhotoStory>(mockPhotoStory);
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [storyTitle, setStoryTitle] = useState(story.title);
  const [storyIntro, setStoryIntro] = useState("");
  const [coverImage, setCoverImage] = useState(story.coverImage || "");
  const [selectedTheme, setSelectedTheme] = useState<'gallery' | 'magazine' | 'minimal'>('gallery');
  const [publishedUrl, setPublishedUrl] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const [isGeneratingQR, setIsGeneratingQR] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { toast } = useToast();

  // Auto-select all chapters initially
  useEffect(() => {
    setSelectedChapters(story.chapters.map(ch => ch.id));
  }, [story.chapters]);

  const toggleChapter = (chapterId: string) => {
    setSelectedChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  const getSelectedChapters = () => {
    return story.chapters.filter(ch => selectedChapters.includes(ch.id));
  };

  const publishStory = async (type: 'public' | 'private') => {
    if (selectedChapters.length === 0) {
      toast({
        title: "No chapters selected",
        description: "Please select at least one chapter to share",
        variant: "destructive"
      });
      return;
    }

    setIsPublishing(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const shareId = Math.random().toString(36).substr(2, 9);
      const baseUrl = type === 'public' 
        ? `bookbridge.app/stories/${shareId}`
        : `bookbridge.app/private/${shareId}`;
      
      setPublishedUrl(baseUrl);
      
      toast({
        title: "Story published successfully!",
        description: `Your photo story is now ${type === 'public' ? 'publicly' : 'privately'} available`,
      });
    } catch (error) {
      toast({
        title: "Publishing failed",
        description: "Failed to publish your story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Story link copied successfully"
    });
  };

  const shareToSocial = (platform: string) => {
    const shareText = `Check out my photo story: "${storyTitle}"`;
    const shareUrl = `https://${publishedUrl}`;
    
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      instagram: shareUrl // Instagram doesn't support direct sharing, just copy URL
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

  const downloadStory = (format: 'pdf' | 'epub' | 'web-story' | 'carousel' | 'scrapbook-pdf' | 'vintage-album' | 'print-zine' | 'blog-format' | 'timeline-view' | 'blog-export') => {
    const formatNames: Record<string, string> = {
      'pdf': 'PDF',
      'epub': 'EPUB',
      'web-story': 'Web Story',
      'carousel': 'Social Media Carousel',
      'scrapbook-pdf': 'Scrapbook PDF',
      'vintage-album': 'Vintage Photo Album',
      'print-zine': 'Print Zine PDF',
      'blog-format': 'Blog Format',
      'timeline-view': 'Timeline View',
      'blog-export': 'Blog Export'
    };
    
    toast({
      title: `Downloading ${formatNames[format]}`,
      description: "Your photo story is being prepared for download"
    });
    // Simulate download process based on template and format
  };

  const themes = [
    { id: 'gallery', name: 'Gallery', description: 'Photo-focused layout with large images' },
    { id: 'magazine', name: 'Magazine', description: 'Editorial-style layout with text emphasis' },
    { id: 'minimal', name: 'Minimal', description: 'Clean, simple design' }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Share Photo Story
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Publish your photo story and share it with the world
        </p>
      </div>

      <Tabs defaultValue="select" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="select">Select Content</TabsTrigger>
          <TabsTrigger value="customize">Customize</TabsTrigger>
          <TabsTrigger value="publish">Publish</TabsTrigger>
          <TabsTrigger value="share">Share</TabsTrigger>
        </TabsList>

        <TabsContent value="select" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Select Chapters to Share
                    <Badge variant="outline">
                      {selectedChapters.length} of {story.chapters.length} selected
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {story.chapters.map((chapter) => (
                    <Card 
                      key={chapter.id}
                      className={`cursor-pointer transition-all ${
                        selectedChapters.includes(chapter.id) 
                          ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950/20' 
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => toggleChapter(chapter.id)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium">{chapter.title}</h3>
                              {chapter.date && (
                                <Badge variant="outline" className="text-xs">
                                  {new Date(chapter.date).toLocaleDateString()}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
                              {chapter.content}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Camera className="w-3 h-3" />
                              <span>{chapter.photos.length} photos</span>
                              <FileText className="w-3 h-3 ml-2" />
                              <span>{chapter.content.split(' ').length} words</span>
                            </div>
                          </div>
                          <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${
                            selectedChapters.includes(chapter.id)
                              ? 'bg-blue-500 border-blue-500'
                              : 'border-gray-300'
                          }`}>
                            {selectedChapters.includes(chapter.id) && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Story Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-medium text-lg">{story.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {story.description}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Selected chapters:</span>
                      <span className="font-medium">{selectedChapters.length}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Total photos:</span>
                      <span className="font-medium">
                        {getSelectedChapters().reduce((sum, ch) => sum + ch.photos.length, 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Total words:</span>
                      <span className="font-medium">
                        {getSelectedChapters().reduce((sum, ch) => sum + ch.content.split(' ').length, 0)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {story.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="customize" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Story Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Story Title</label>
                  <Input
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                    placeholder="Enter story title"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Introduction (Optional)</label>
                  <Textarea
                    value={storyIntro}
                    onChange={(e) => setStoryIntro(e.target.value)}
                    placeholder="Add an introduction to your story..."
                    rows={3}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Cover Image URL (Optional)</label>
                  <Input
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="https://example.com/cover.jpg"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Theme Selection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {themes.map((theme) => (
                  <Card 
                    key={theme.id}
                    className={`cursor-pointer transition-all ${
                      selectedTheme === theme.id 
                        ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950/20' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedTheme(theme.id as any)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{theme.name}</h4>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {theme.description}
                          </p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          selectedTheme === theme.id
                            ? 'bg-blue-500 border-blue-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedTheme === theme.id && (
                            <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => setShowPreview(true)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview Story
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="publish" className="mt-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => publishStory('public')}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-3">
                    <Globe className="w-6 h-6 mr-3 text-green-600" />
                    <h3 className="font-medium text-lg">Public Link</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">Anyone can view with the link</p>
                  <p className="text-xs text-gray-500">Perfect for sharing on social media and with friends</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => publishStory('private')}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-3">
                    <Lock className="w-6 h-6 mr-3 text-blue-600" />
                    <h3 className="font-medium text-lg">Private Link</h3>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">Requires access code to view</p>
                  <p className="text-xs text-gray-500">Share with specific people only</p>
                </CardContent>
              </Card>
            </div>

            {isPublishing && (
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-sm text-gray-600">Publishing your photo story...</p>
                </CardContent>
              </Card>
            )}

            {publishedUrl && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    Story Published Successfully!
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50 dark:bg-gray-800">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">Story URL</p>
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
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="share" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Sharing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => shareToSocial('facebook')}
                >
                  <Facebook className="w-4 h-4 mr-2 text-blue-600" />
                  Share on Facebook
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => shareToSocial('twitter')}
                >
                  <Twitter className="w-4 h-4 mr-2 text-blue-400" />
                  Share on Twitter
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => shareToSocial('instagram')}
                >
                  <Instagram className="w-4 h-4 mr-2 text-pink-600" />
                  Copy for Instagram
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Download & Export</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {/* Template-specific export options */}
                {story.template === 'modern' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('web-story')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export as Web Story
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('carousel')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Social Media Carousel
                    </Button>
                  </>
                )}
                
                {story.template === 'vintage' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('scrapbook-pdf')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Print Scrapbook PDF
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('vintage-album')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Vintage Photo Album
                    </Button>
                  </>
                )}
                
                {story.template === 'magazine' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('print-zine')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Print Zine PDF
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('blog-format')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Blog Format
                    </Button>
                  </>
                )}
                
                {story.template === 'journal' && (
                  <>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('timeline-view')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Timeline View
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => downloadStory('blog-export')}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export as Blog
                    </Button>
                  </>
                )}
                
                {/* Universal export options */}
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => downloadStory('pdf')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download as PDF
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => downloadStory('epub')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download as EPUB
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={generateQRCode}
                    >
                      <QrCode className="w-4 h-4 mr-2" />
                      Generate QR Code
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>QR Code for Photo Story</DialogTitle>
                      <DialogDescription>
                        Generate a QR code to share your photo story for easy mobile access
                      </DialogDescription>
                    </DialogHeader>
                    <div className="text-center p-6">
                      {isGeneratingQR ? (
                        <div className="w-64 h-64 bg-gray-100 dark:bg-gray-800 rounded-lg mx-auto mb-4 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                      ) : qrCodeDataUrl ? (
                        <div className="w-64 h-64 bg-white rounded-lg mx-auto mb-4 p-4 border">
                          <img 
                            src={qrCodeDataUrl} 
                            alt="QR Code for photo story" 
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-64 h-64 bg-gray-100 dark:bg-gray-800 rounded-lg mx-auto mb-4 flex items-center justify-center">
                          <div className="text-center">
                            <QrCode className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">
                              {publishedUrl ? "Click Generate to create QR code" : "Publish story first"}
                            </p>
                          </div>
                        </div>
                      )}
                      
                      <div className="space-y-3">
                        {qrCodeDataUrl && (
                          <>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                              Scan this QR code to quickly access your photo story on any mobile device
                            </p>
                            
                            <div className="flex gap-2 justify-center">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={downloadQRCode}
                                className="flex-1"
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={copyQRToClipboard}
                                className="flex-1"
                              >
                                <Copy className="w-4 h-4 mr-2" />
                                Copy
                              </Button>
                            </div>
                            
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="font-medium mb-1">Sharing URL:</p>
                              <p className="break-all">https://{publishedUrl}</p>
                            </div>
                          </>
                        )}
                        
                        {!publishedUrl && (
                          <div className="text-sm text-orange-600 dark:text-orange-400 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                            Please publish your story first to generate a QR code for sharing
                          </div>
                        )}
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}