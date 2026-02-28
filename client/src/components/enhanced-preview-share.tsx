import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Eye, 
  Share2, 
  Download, 
  Link, 
  Mail, 
  Globe, 
  Lock, 
  Users, 
  QrCode,
  FileText,
  Smartphone,
  Monitor,
  Tablet,
  Save,
  Clock,
  GitBranch,
  Settings,
  Copy,
  ExternalLink,
  Facebook,
  Twitter,
  Instagram,
  Linkedin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface StoryChapter {
  id: string;
  title: string;
  content: string;
  photos: string[];
  order: number;
  date?: string;
}

interface UploadedPhoto {
  id: string;
  file: File;
  preview: string;
  caption?: string;
  storyText?: string;
}

interface EnhancedPreviewShareProps {
  storyTitle: string;
  storyDescription: string;
  chapters: StoryChapter[];
  uploadedPhotos: UploadedPhoto[];
  selectedTemplate: string;
  saveStatus: 'saved' | 'saving' | 'unsaved';
  lastSaved: Date | null;
  onSave: () => void;
  onPublish: (settings: PublishSettings) => void;
  className?: string;
}

interface PublishSettings {
  visibility: 'public' | 'private' | 'unlisted';
  allowComments: boolean;
  allowDownload: boolean;
  requireSignIn: boolean;
  customUrl?: string;
  description?: string;
  tags: string[];
  enableAnalytics: boolean;
}

const devicePreviewSizes = {
  mobile: { width: 375, height: 667, icon: Smartphone, name: 'Mobile' },
  tablet: { width: 768, height: 1024, icon: Tablet, name: 'Tablet' },
  desktop: { width: 1200, height: 800, icon: Monitor, name: 'Desktop' }
};

const shareOptions = [
  { id: 'facebook', name: 'Facebook', icon: Facebook, color: 'bg-blue-600' },
  { id: 'twitter', name: 'Twitter', icon: Twitter, color: 'bg-sky-500' },
  { id: 'instagram', name: 'Instagram', icon: Instagram, color: 'bg-pink-500' },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin, color: 'bg-blue-700' },
  { id: 'email', name: 'Email', icon: Mail, color: 'bg-gray-600' },
  { id: 'link', name: 'Copy Link', icon: Link, color: 'bg-green-600' }
];

export function EnhancedPreviewShare({
  storyTitle,
  storyDescription,
  chapters,
  uploadedPhotos,
  selectedTemplate,
  saveStatus,
  lastSaved,
  onSave,
  onPublish,
  className
}: EnhancedPreviewShareProps) {
  const [previewDevice, setPreviewDevice] = useState<keyof typeof devicePreviewSizes>('desktop');
  const [publishSettings, setPublishSettings] = useState<PublishSettings>({
    visibility: 'public',
    allowComments: true,
    allowDownload: false,
    requireSignIn: false,
    tags: [],
    enableAnalytics: true
  });
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState('');
  const [showQrCode, setShowQrCode] = useState(false);
  const [versionName, setVersionName] = useState('');
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const { toast } = useToast();
  const qrCodeRef = useRef<HTMLDivElement>(null);

  const handlePublish = async () => {
    if (!storyTitle.trim()) {
      toast({
        title: "Title required",
        description: "Please add a title before publishing",
        variant: "destructive"
      });
      return;
    }

    setIsPublishing(true);
    try {
      await onPublish(publishSettings);
      const mockUrl = `https://bookbridge.app/stories/${storyTitle.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
      setPublishedUrl(mockUrl);
      
      toast({
        title: "Story published successfully!",
        description: "Your photo story is now live and ready to share"
      });
    } catch (error) {
      toast({
        title: "Publishing failed",
        description: "There was an error publishing your story. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleShare = async (platform: string) => {
    if (!publishedUrl) {
      toast({
        title: "Story not published",
        description: "Please publish your story first before sharing",
        variant: "destructive"
      });
      return;
    }

    const shareText = `Check out my photo story: ${storyTitle}`;
    const shareUrl = publishedUrl;

    switch (platform) {
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank');
        break;
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(`${shareText}\n\n${shareUrl}`)}`, '_blank');
        break;
      case 'link':
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied!",
          description: "Share link has been copied to your clipboard"
        });
        break;
    }
  };

  const downloadAsPdf = async () => {
    toast({
      title: "Opening print dialog...",
      description: "Use your browser's 'Save as PDF' option to download"
    });

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${storyTitle}</title>
  <style>
    body { font-family: Georgia, serif; line-height: 1.8; max-width: 750px; margin: 0 auto; padding: 40px 20px; color: #1a1a1a; }
    h1 { font-size: 2rem; text-align: center; margin-bottom: 8px; }
    .subtitle { text-align: center; color: #666; font-style: italic; margin-bottom: 40px; font-size: 1rem; }
    .chapter { margin-bottom: 48px; page-break-inside: avoid; }
    .chapter h2 { font-size: 1.3rem; border-bottom: 1px solid #ddd; padding-bottom: 8px; margin-bottom: 16px; }
    .chapter p { margin-bottom: 12px; text-align: justify; }
    img { max-width: 100%; border-radius: 4px; margin: 12px 0; }
    @media print {
      body { padding: 20px; }
      .chapter { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <h1>${storyTitle}</h1>
  ${storyDescription ? `<p class="subtitle">${storyDescription}</p>` : ''}
  ${chapters
    .sort((a, b) => a.order - b.order)
    .map(ch => `
    <div class="chapter">
      <h2>${ch.title}</h2>
      ${ch.photos.map(src => `<img src="${src}" alt="" />`).join('')}
      ${ch.content.split('\n').filter(Boolean).map(p => `<p>${p}</p>`).join('')}
    </div>
  `).join('')}
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
      };
    } else {
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${storyTitle.replace(/[^a-zA-Z0-9]/g, '-')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  const createVersion = () => {
    if (!versionName.trim()) {
      toast({
        title: "Version name required",
        description: "Please enter a name for this version",
        variant: "destructive"
      });
      return;
    }

    // Mock version creation
    toast({
      title: "Version created!",
      description: `Version "${versionName}" has been saved`
    });
    setVersionName('');
    setShowVersionDialog(false);
  };

  const getStoryStats = () => {
    const totalWords = chapters.reduce((acc, chapter) => 
      acc + chapter.content.split(/\s+/).filter(word => word.length > 0).length, 0
    );
    const estimatedReadTime = Math.ceil(totalWords / 200);
    
    return {
      chapters: chapters.length,
      photos: uploadedPhotos.length,
      words: totalWords,
      readTime: estimatedReadTime
    };
  };

  const stats = getStoryStats();

  const PreviewFrame = () => {
    const device = devicePreviewSizes[previewDevice];
    const DeviceIcon = device.icon;

    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <DeviceIcon className="w-4 h-4" />
          <span>{device.name} Preview</span>
          <span>({device.width} × {device.height})</span>
        </div>
        
        <div 
          className="border rounded-lg overflow-hidden shadow-lg bg-white dark:bg-gray-900"
          style={{ 
            width: Math.min(device.width * 0.8, 400), 
            height: Math.min(device.height * 0.8, 300) 
          }}
        >
          <div className="w-full h-full p-4 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h1 className={cn(
                  "font-bold text-gray-900 dark:text-gray-100",
                  previewDevice === 'mobile' ? 'text-lg' : 'text-2xl'
                )}>
                  {storyTitle || 'Untitled Story'}
                </h1>
                {storyDescription && (
                  <p className={cn(
                    "text-gray-600 dark:text-gray-400 mt-2",
                    previewDevice === 'mobile' ? 'text-sm' : 'text-base'
                  )}>
                    {storyDescription}
                  </p>
                )}
              </div>
              
              {chapters.slice(0, 2).map((chapter, index) => (
                <div key={chapter.id} className="space-y-2">
                  <h3 className={cn(
                    "font-medium text-gray-800 dark:text-gray-200",
                    previewDevice === 'mobile' ? 'text-sm' : 'text-lg'
                  )}>
                    {chapter.title}
                  </h3>
                  {chapter.photos.length > 0 && (
                    <div className={cn(
                      "grid gap-2",
                      previewDevice === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'
                    )}>
                      {chapter.photos.slice(0, previewDevice === 'mobile' ? 1 : 2).map(photoId => {
                        const photo = uploadedPhotos.find(p => p.id === photoId);
                        return photo ? (
                          <div key={photoId} className="aspect-video rounded overflow-hidden">
                            <img 
                              src={photo.preview} 
                              alt={photo.caption || 'Story photo'}
                              className="w-full h-full object-cover" 
                            />
                          </div>
                        ) : null;
                      })}
                    </div>
                  )}
                  <p className={cn(
                    "text-gray-700 dark:text-gray-300 line-clamp-3",
                    previewDevice === 'mobile' ? 'text-xs' : 'text-sm'
                  )}>
                    {chapter.content.substring(0, 150)}...
                  </p>
                </div>
              ))}
              
              {chapters.length > 2 && (
                <div className="text-center py-4">
                  <Badge variant="secondary" className="text-xs">
                    +{chapters.length - 2} more chapters
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with Save Status */}
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Preview & Share
          </h3>
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <div className={cn(
                "w-2 h-2 rounded-full",
                saveStatus === 'saved' ? 'bg-green-500' : 
                saveStatus === 'saving' ? 'bg-yellow-500' : 'bg-red-500'
              )} />
              <span>
                {saveStatus === 'saved' ? 'Saved' : 
                 saveStatus === 'saving' ? 'Saving...' : 'Unsaved changes'}
              </span>
            </div>
            {lastSaved && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{lastSaved.toLocaleTimeString()}</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={onSave} disabled={saveStatus === 'saving'}>
            <Save className="w-4 h-4 mr-2" />
            {saveStatus === 'saving' ? 'Saving...' : 'Save Draft'}
          </Button>
          
          <Dialog open={showVersionDialog} onOpenChange={setShowVersionDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <GitBranch className="w-4 h-4 mr-2" />
                Save Version
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Version</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="version-name">Version Name</Label>
                  <Input
                    id="version-name"
                    value={versionName}
                    onChange={(e) => setVersionName(e.target.value)}
                    placeholder="e.g., 'Final Draft', 'Version 2.0'"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowVersionDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={createVersion}>Create Version</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Story Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Story Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.chapters}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Chapters</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.photos}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Photos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.words}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Words</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">{stats.readTime}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Min Read</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="preview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="publish">Publish Settings</TabsTrigger>
          <TabsTrigger value="share">Share & Export</TabsTrigger>
        </TabsList>
        
        <TabsContent value="preview" className="space-y-4">
          {/* Device Selection */}
          <div className="flex justify-center gap-2">
            {(Object.keys(devicePreviewSizes) as Array<keyof typeof devicePreviewSizes>).map(device => {
              const DeviceIcon = devicePreviewSizes[device].icon;
              return (
                <Button
                  key={device}
                  variant={previewDevice === device ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setPreviewDevice(device)}
                >
                  <DeviceIcon className="w-4 h-4 mr-2" />
                  {devicePreviewSizes[device].name}
                </Button>
              );
            })}
          </div>
          
          {/* Preview Frame */}
          <Card>
            <CardContent className="p-6">
              <PreviewFrame />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="publish" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Publishing Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Visibility</Label>
                  <Select
                    value={publishSettings.visibility}
                    onValueChange={(value: 'public' | 'private' | 'unlisted') => 
                      setPublishSettings({ ...publishSettings, visibility: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          <span>Public - Anyone can view</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="unlisted">
                        <div className="flex items-center gap-2">
                          <Link className="w-4 h-4" />
                          <span>Unlisted - Only with link</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="private">
                        <div className="flex items-center gap-2">
                          <Lock className="w-4 h-4" />
                          <span>Private - Only you</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="custom-url">Custom URL (optional)</Label>
                  <Input
                    id="custom-url"
                    value={publishSettings.customUrl || ''}
                    onChange={(e) => setPublishSettings({ 
                      ...publishSettings, 
                      customUrl: e.target.value 
                    })}
                    placeholder="my-amazing-story"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="publish-description">Public Description</Label>
                <Textarea
                  id="publish-description"
                  value={publishSettings.description || storyDescription}
                  onChange={(e) => setPublishSettings({ 
                    ...publishSettings, 
                    description: e.target.value 
                  })}
                  placeholder="Brief description for search engines and social media..."
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="allow-comments">Allow Comments</Label>
                    <Switch
                      id="allow-comments"
                      checked={publishSettings.allowComments}
                      onCheckedChange={(checked) => setPublishSettings({ 
                        ...publishSettings, 
                        allowComments: checked 
                      })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="allow-download">Allow Download</Label>
                    <Switch
                      id="allow-download"
                      checked={publishSettings.allowDownload}
                      onCheckedChange={(checked) => setPublishSettings({ 
                        ...publishSettings, 
                        allowDownload: checked 
                      })}
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="require-signin">Require Sign-in</Label>
                    <Switch
                      id="require-signin"
                      checked={publishSettings.requireSignIn}
                      onCheckedChange={(checked) => setPublishSettings({ 
                        ...publishSettings, 
                        requireSignIn: checked 
                      })}
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Label htmlFor="enable-analytics">Enable Analytics</Label>
                    <Switch
                      id="enable-analytics"
                      checked={publishSettings.enableAnalytics}
                      onCheckedChange={(checked) => setPublishSettings({ 
                        ...publishSettings, 
                        enableAnalytics: checked 
                      })}
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button 
                  onClick={handlePublish} 
                  disabled={isPublishing || !storyTitle.trim()}
                  className="min-w-32"
                >
                  {isPublishing ? 'Publishing...' : 'Publish Story'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="share" className="space-y-4">
          {publishedUrl ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Share Your Story</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                    <Input value={publishedUrl} readOnly className="bg-transparent border-none" />
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleShare('link')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => window.open(publishedUrl, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {shareOptions.map(option => {
                      const OptionIcon = option.icon;
                      return (
                        <Button
                          key={option.id}
                          variant="outline"
                          onClick={() => handleShare(option.id)}
                          className="justify-start"
                        >
                          <div className={cn("w-4 h-4 rounded mr-2", option.color)}>
                            <OptionIcon className="w-3 h-3 text-white m-0.5" />
                          </div>
                          {option.name}
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Export Options</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    onClick={downloadAsPdf}
                    className="w-full justify-start"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Download as PDF
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => setShowQrCode(true)}
                    className="w-full justify-start"
                  >
                    <QrCode className="w-4 h-4 mr-2" />
                    Generate QR Code
                  </Button>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Share2 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <h4 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                  Story not published yet
                </h4>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Publish your story to enable sharing and export options
                </p>
                <Button onClick={() => {
                  // Switch to publish tab
                  const publishTab = document.querySelector('[value="publish"]') as HTMLElement;
                  publishTab?.click();
                }}>
                  Go to Publish Settings
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}