import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Camera, Upload, Type, Layout, Palette, Save, Eye, Share } from "lucide-react";

export default function PhotoStoryCreation() {
  const [storyTitle, setStoryTitle] = useState("");
  const [storyDescription, setStoryDescription] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("modern");

  const templates = [
    { id: "modern", name: "Modern", preview: "Clean and minimalist design" },
    { id: "vintage", name: "Vintage", preview: "Classic sepia-toned layout" },
    { id: "journal", name: "Journal", preview: "Handwritten diary style" },
    { id: "magazine", name: "Magazine", preview: "Editorial-style layout" }
  ];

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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Creation Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Story Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Type className="w-5 h-5 mr-2" />
                Story Details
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
                  rows={3}
                />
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

          {/* Photo Upload Area */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Camera className="w-5 h-5 mr-2" />
                Photos & Media
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Upload Your Photos</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Drag and drop photos here, or click to browse
                </p>
                <Button>
                  <Upload className="w-4 h-4 mr-2" />
                  Browse Files
                </Button>
              </div>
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
              <Button className="w-full">
                <Save className="w-4 h-4 mr-2" />
                Save Draft
              </Button>
              <Button variant="outline" className="w-full">
                <Eye className="w-4 h-4 mr-2" />
                Preview Story
              </Button>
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
    </div>
  );
}