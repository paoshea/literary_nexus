import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wrench, 
  Image, 
  Video, 
  Mic, 
  FileText, 
  Download, 
  Upload, 
  Crop, 
  Palette, 
  Layers,
  Music,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  Settings,
  Save,
  Trash2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  size: number;
  url: string;
  thumbnail?: string;
  createdAt: string;
}

interface ProcessingJob {
  id: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  result?: string;
}

export default function MultimediaTools() {
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);
  const [activeJob, setActiveJob] = useState<ProcessingJob | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: mediaFiles, isLoading } = useQuery({
    queryKey: ["/api/media/files"],
    queryFn: async () => {
      const response = await apiRequest("GET", "/api/media/files");
      return response.json();
    }
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await apiRequest("POST", "/api/media/upload", formData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/media/files"] });
      toast({
        title: "Upload successful",
        description: "Your file has been uploaded successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const processMediaMutation = useMutation({
    mutationFn: async ({ fileId, operation, settings }: { fileId: string, operation: string, settings: any }) => {
      const response = await apiRequest("POST", "/api/media/process", {
        fileId,
        operation,
        settings
      });
      return response.json();
    },
    onSuccess: (data) => {
      setActiveJob(data);
      toast({
        title: "Processing started",
        description: "Your media file is being processed",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Processing failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleImageProcess = (operation: string, settings?: any) => {
    if (!selectedFile) return;
    processMediaMutation.mutate({
      fileId: selectedFile.id,
      operation,
      settings: settings || {}
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="h-8 w-8" />;
      case 'video': return <Video className="h-8 w-8" />;
      case 'audio': return <Mic className="h-8 w-8" />;
      default: return <FileText className="h-8 w-8" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100 p-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Wrench className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-gray-900">Multimedia Tools</h1>
          </div>
          <p className="text-lg text-gray-600">
            Professional media processing and editing tools for your creative projects
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* File Manager */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Media Library
                </CardTitle>
                <CardDescription>Upload and manage your media files</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center mb-6">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-4">Drop files here or click to upload</p>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    accept="image/*,video/*,audio/*"
                  />
                  <Button
                    onClick={() => document.getElementById('file-upload')?.click()}
                    disabled={uploadMutation.isPending}
                  >
                    {uploadMutation.isPending ? 'Uploading...' : 'Choose File'}
                  </Button>
                </div>

                {/* File List */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {isLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
                    </div>
                  ) : mediaFiles?.map((file: MediaFile) => (
                    <div
                      key={file.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedFile?.id === file.id ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedFile(file)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-gray-500">
                          {getFileIcon(file.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {file.type}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Processing Tools */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Processing Tools
                </CardTitle>
                <CardDescription>
                  {selectedFile ? `Processing: ${selectedFile.name}` : 'Select a file to start processing'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedFile ? (
                  <Tabs defaultValue="image" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="image" disabled={selectedFile.type !== 'image'}>
                        <Image className="h-4 w-4 mr-2" />
                        Image
                      </TabsTrigger>
                      <TabsTrigger value="video" disabled={selectedFile.type !== 'video'}>
                        <Video className="h-4 w-4 mr-2" />
                        Video
                      </TabsTrigger>
                      <TabsTrigger value="audio" disabled={selectedFile.type !== 'audio'}>
                        <Mic className="h-4 w-4 mr-2" />
                        Audio
                      </TabsTrigger>
                      <TabsTrigger value="convert">
                        <FileText className="h-4 w-4 mr-2" />
                        Convert
                      </TabsTrigger>
                    </TabsList>

                    {/* Image Processing */}
                    <TabsContent value="image" className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          onClick={() => handleImageProcess('resize')}
                          className="flex items-center gap-2"
                        >
                          <Crop className="h-4 w-4" />
                          Resize
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('crop')}
                          className="flex items-center gap-2"
                        >
                          <Layers className="h-4 w-4" />
                          Crop
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('filter')}
                          className="flex items-center gap-2"
                        >
                          <Palette className="h-4 w-4" />
                          Apply Filter
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('compress')}
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Compress
                        </Button>
                      </div>

                      {/* Image Settings */}
                      <div className="space-y-4 p-4 border rounded-lg">
                        <h4 className="font-medium">Image Settings</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="width">Width (px)</Label>
                            <Input id="width" type="number" placeholder="800" />
                          </div>
                          <div>
                            <Label htmlFor="height">Height (px)</Label>
                            <Input id="height" type="number" placeholder="600" />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="quality">Quality (%)</Label>
                          <Input id="quality" type="number" placeholder="85" min="1" max="100" />
                        </div>
                      </div>
                    </TabsContent>

                    {/* Video Processing */}
                    <TabsContent value="video" className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          onClick={() => handleImageProcess('trim')}
                          className="flex items-center gap-2"
                        >
                          <SkipForward className="h-4 w-4" />
                          Trim
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('compress')}
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Compress
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('extract-audio')}
                          className="flex items-center gap-2"
                        >
                          <Volume2 className="h-4 w-4" />
                          Extract Audio
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('thumbnail')}
                          className="flex items-center gap-2"
                        >
                          <Image className="h-4 w-4" />
                          Generate Thumbnail
                        </Button>
                      </div>

                      {/* Video Settings */}
                      <div className="space-y-4 p-4 border rounded-lg">
                        <h4 className="font-medium">Video Settings</h4>
                        <div>
                          <Label htmlFor="resolution">Resolution</Label>
                          <select
                            id="resolution"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                          >
                            <option value="original">Original</option>
                            <option value="1080p">1080p (1920x1080)</option>
                            <option value="720p">720p (1280x720)</option>
                            <option value="480p">480p (854x480)</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="start-time">Start Time (s)</Label>
                            <Input id="start-time" type="number" placeholder="0" />
                          </div>
                          <div>
                            <Label htmlFor="duration">Duration (s)</Label>
                            <Input id="duration" type="number" placeholder="60" />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Audio Processing */}
                    <TabsContent value="audio" className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <Button
                          onClick={() => handleImageProcess('trim')}
                          className="flex items-center gap-2"
                        >
                          <SkipForward className="h-4 w-4" />
                          Trim
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('normalize')}
                          className="flex items-center gap-2"
                        >
                          <Volume2 className="h-4 w-4" />
                          Normalize
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('fade')}
                          className="flex items-center gap-2"
                        >
                          <Music className="h-4 w-4" />
                          Add Fade
                        </Button>
                        <Button
                          onClick={() => handleImageProcess('compress')}
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          Compress
                        </Button>
                      </div>

                      {/* Audio Settings */}
                      <div className="space-y-4 p-4 border rounded-lg">
                        <h4 className="font-medium">Audio Settings</h4>
                        <div>
                          <Label htmlFor="bitrate">Bitrate (kbps)</Label>
                          <select
                            id="bitrate"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                          >
                            <option value="320">320 kbps (High Quality)</option>
                            <option value="256">256 kbps</option>
                            <option value="192">192 kbps (Standard)</option>
                            <option value="128">128 kbps (Low Quality)</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="volume">Volume (%)</Label>
                            <Input id="volume" type="number" placeholder="100" min="0" max="200" />
                          </div>
                          <div>
                            <Label htmlFor="fade-duration">Fade Duration (s)</Label>
                            <Input id="fade-duration" type="number" placeholder="2" />
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Format Conversion */}
                    <TabsContent value="convert" className="space-y-6">
                      <div className="space-y-4 p-4 border rounded-lg">
                        <h4 className="font-medium">Format Conversion</h4>
                        <div>
                          <Label htmlFor="output-format">Output Format</Label>
                          <select
                            id="output-format"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-transparent"
                          >
                            {selectedFile.type === 'image' && (
                              <>
                                <option value="jpg">JPEG</option>
                                <option value="png">PNG</option>
                                <option value="webp">WebP</option>
                                <option value="gif">GIF</option>
                              </>
                            )}
                            {selectedFile.type === 'video' && (
                              <>
                                <option value="mp4">MP4</option>
                                <option value="avi">AVI</option>
                                <option value="mov">MOV</option>
                                <option value="webm">WebM</option>
                              </>
                            )}
                            {selectedFile.type === 'audio' && (
                              <>
                                <option value="mp3">MP3</option>
                                <option value="wav">WAV</option>
                                <option value="flac">FLAC</option>
                                <option value="aac">AAC</option>
                              </>
                            )}
                          </select>
                        </div>
                        <Button
                          onClick={() => handleImageProcess('convert')}
                          className="w-full"
                        >
                          Convert File
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>
                ) : (
                  <div className="text-center py-12">
                    <Wrench className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a file to start processing</h3>
                    <p className="text-gray-600">Choose a file from your media library to access processing tools</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Processing Status */}
            {activeJob && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5 animate-spin" />
                    Processing Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Progress</span>
                      <span className="text-sm text-gray-600">{activeJob.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${activeJob.progress}%` }}
                      ></div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant={
                        activeJob.status === 'completed' ? 'default' :
                        activeJob.status === 'failed' ? 'destructive' : 'secondary'
                      }>
                        {activeJob.status}
                      </Badge>
                      {activeJob.result && (
                        <Button size="sm" onClick={() => window.open(activeJob.result, '_blank')}>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}