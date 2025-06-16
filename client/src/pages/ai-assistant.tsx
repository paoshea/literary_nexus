import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, Sparkles, FileText, BookOpen, MessageSquare, Lightbulb } from "lucide-react";

const assistanceTypes = [
  { id: "grammar", name: "Grammar Check", icon: FileText, description: "Fix grammar and punctuation" },
  { id: "style", name: "Style Enhancement", icon: Sparkles, description: "Improve writing style and flow" },
  { id: "plot", name: "Plot Development", icon: BookOpen, description: "Get plot ideas and structure help" },
  { id: "character", name: "Character Development", icon: MessageSquare, description: "Develop rich, compelling characters" },
  { id: "dialogue", name: "Dialogue Improvement", icon: MessageSquare, description: "Write natural, engaging dialogue" },
  { id: "ideas", name: "Creative Ideas", icon: Lightbulb, description: "Brainstorm new concepts and themes" }
];

const recentSuggestions = [
  {
    type: "Character Development",
    suggestion: "Consider adding a mysterious backstory to your protagonist that slowly reveals their motivation.",
    timestamp: "2 hours ago"
  },
  {
    type: "Style Enhancement", 
    suggestion: "Try varying your sentence structure to create better rhythm and flow.",
    timestamp: "1 day ago"
  },
  {
    type: "Plot Development",
    suggestion: "The conflict could be heightened by introducing a time constraint or deadline.",
    timestamp: "2 days ago"
  }
];

export default function AIAssistant() {
  const [selectedType, setSelectedType] = useState("grammar");
  const [inputText, setInputText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center space-x-2">
        <Bot className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">AI Writing Assistant</h1>
          <p className="text-muted-foreground">Get intelligent suggestions to improve your writing</p>
        </div>
      </div>

      <Tabs defaultValue="assistant" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="assistant">AI Assistant</TabsTrigger>
          <TabsTrigger value="history">Recent Suggestions</TabsTrigger>
        </TabsList>

        <TabsContent value="assistant" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Assistance Type</CardTitle>
                <CardDescription>Choose what kind of help you need</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {assistanceTypes.map((type) => (
                  <Button
                    key={type.id}
                    variant={selectedType === type.id ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => setSelectedType(type.id)}
                  >
                    <type.icon className="h-4 w-4 mr-2" />
                    {type.name}
                  </Button>
                ))}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Sparkles className="h-5 w-5 mr-2" />
                  {assistanceTypes.find(t => t.id === selectedType)?.name}
                </CardTitle>
                <CardDescription>
                  {assistanceTypes.find(t => t.id === selectedType)?.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste your text here for AI analysis and suggestions..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  rows={8}
                  className="min-h-[200px]"
                />
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {inputText.length} characters
                  </div>
                  <Button 
                    onClick={handleAnalyze}
                    disabled={!inputText.trim() || isAnalyzing}
                  >
                    {isAnalyzing ? "Analyzing..." : "Get AI Suggestions"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {isAnalyzing && (
            <Card>
              <CardContent className="py-8">
                <div className="flex items-center justify-center space-x-2">
                  <Bot className="h-6 w-6 animate-pulse text-primary" />
                  <span>AI is analyzing your text...</span>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent AI Suggestions</CardTitle>
              <CardDescription>Your previous interactions with the AI assistant</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentSuggestions.map((suggestion, index) => (
                <div key={index} className="border rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">{suggestion.type}</Badge>
                    <span className="text-sm text-muted-foreground">{suggestion.timestamp}</span>
                  </div>
                  <p className="text-sm">{suggestion.suggestion}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}