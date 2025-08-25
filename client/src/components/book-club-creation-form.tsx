import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  Users, 
  BookOpen, 
  Lock, 
  Globe, 
  Calendar,
  MessageCircle,
  Target
} from "lucide-react";

interface BookClubFormData {
  name: string;
  description: string;
  privacy: "public" | "private" | "invite_only";
  category: string;
  maxMembers: number;
  guidelines: string;
}

export function BookClubCreationForm() {
  const [formData, setFormData] = useState<BookClubFormData>({
    name: "",
    description: "",
    privacy: "public",
    category: "general",
    maxMembers: 20,
    guidelines: ""
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createClubMutation = useMutation({
    mutationFn: async (data: BookClubFormData) => {
      const response = await fetch("/api/book-clubs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: "include"
      });
      
      if (!response.ok) {
        throw new Error("Failed to create book club");
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Book Club Created",
        description: "Your book club has been created successfully!"
      });
      queryClient.invalidateQueries({ queryKey: ["/api/book-clubs"] });
      setFormData({
        name: "",
        description: "",
        privacy: "public",
        category: "general",
        maxMembers: 20,
        guidelines: ""
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create book club. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createClubMutation.mutate(formData);
  };

  const categories = [
    { value: "general", label: "General Fiction" },
    { value: "sci-fi", label: "Science Fiction" },
    { value: "fantasy", label: "Fantasy" },
    { value: "mystery", label: "Mystery & Thriller" },
    { value: "romance", label: "Romance" },
    { value: "non-fiction", label: "Non-Fiction" },
    { value: "biography", label: "Biography" },
    { value: "history", label: "History" },
    { value: "classics", label: "Classic Literature" },
    { value: "young-adult", label: "Young Adult" },
    { value: "poetry", label: "Poetry" },
    { value: "self-help", label: "Self-Help" }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Create New Book Club
        </CardTitle>
        <CardDescription>
          Start a new reading community and connect with fellow book lovers
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Club Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Club Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter your book club name"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your book club's purpose and what members can expect"
              rows={3}
              required
            />
          </div>

          {/* Category & Privacy */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="privacy">Privacy Setting</Label>
              <Select
                value={formData.privacy}
                onValueChange={(value: "public" | "private" | "invite_only") => 
                  setFormData({ ...formData, privacy: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select privacy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4" />
                      Public
                    </div>
                  </SelectItem>
                  <SelectItem value="invite_only">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Invite Only
                    </div>
                  </SelectItem>
                  <SelectItem value="private">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      Private
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Max Members */}
          <div className="space-y-2">
            <Label htmlFor="maxMembers">Maximum Members</Label>
            <Input
              id="maxMembers"
              type="number"
              min="5"
              max="100"
              value={formData.maxMembers}
              onChange={(e) => setFormData({ ...formData, maxMembers: parseInt(e.target.value) })}
              required
            />
            <p className="text-sm text-muted-foreground">
              Recommended: 10-25 members for optimal discussion engagement
            </p>
          </div>

          {/* Guidelines */}
          <div className="space-y-2">
            <Label htmlFor="guidelines">Club Guidelines (Optional)</Label>
            <Textarea
              id="guidelines"
              value={formData.guidelines}
              onChange={(e) => setFormData({ ...formData, guidelines: e.target.value })}
              placeholder="Set expectations for discussions, spoilers, meeting times, etc."
              rows={3}
            />
          </div>

          {/* Feature Preview */}
          <div className="bg-muted p-4 rounded-lg space-y-3">
            <h4 className="font-medium flex items-center gap-2">
              <Target className="h-4 w-4" />
              Your club will include:
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <Badge variant="secondary" className="justify-center">
                <BookOpen className="h-3 w-3 mr-1" />
                Reading Schedules
              </Badge>
              <Badge variant="secondary" className="justify-center">
                <MessageCircle className="h-3 w-3 mr-1" />
                Discussion Forums
              </Badge>
              <Badge variant="secondary" className="justify-center">
                <Calendar className="h-3 w-3 mr-1" />
                Virtual Events
              </Badge>
            </div>
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full"
            disabled={createClubMutation.isPending}
          >
            {createClubMutation.isPending ? (
              "Creating Club..."
            ) : (
              <>
                <Users className="h-4 w-4 mr-2" />
                Create Book Club
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}