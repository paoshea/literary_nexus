import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, X, Search, Tag as TagIcon, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Tag {
  id: number;
  name: string;
  slug: string;
  description?: string;
  category?: string;
  color: string;
  icon?: string;
  usageCount: number;
  isSystemTag: boolean;
  isPublic: boolean;
  createdById?: string;
  parentTagId?: number;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

interface TagManagerProps {
  entityType: 'book' | 'chapter' | 'quote_book' | 'photo_story';
  entityId: number;
  existingTags?: Tag[];
  onTagsChange?: (tags: Tag[]) => void;
  allowCreate?: boolean;
  className?: string;
}

const TAG_CATEGORIES = [
  { value: 'genre', label: 'Genre', color: '#3B82F6' },
  { value: 'theme', label: 'Theme', color: '#10B981' },
  { value: 'audience', label: 'Audience', color: '#F59E0B' },
  { value: 'format', label: 'Format', color: '#8B5CF6' },
  { value: 'mood', label: 'Mood', color: '#EF4444' },
  { value: 'technique', label: 'Technique', color: '#06B6D4' },
];

export function TagManager({
  entityType,
  entityId,
  existingTags = [],
  onTagsChange,
  allowCreate = true,
  className
}: TagManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTag, setNewTag] = useState({
    name: '',
    description: '',
    category: '',
    color: '#6366f1'
  });

  const queryClient = useQueryClient();

  // Fetch content tags
  const { data: contentTagsData } = useQuery<{ tags: Tag[] }>({
    queryKey: ['/api/content', entityType, entityId, 'tags'],
    enabled: !!entityId
  });

  // Search tags
  const { data: searchResults } = useQuery<{ tags: Tag[] }>({
    queryKey: ['/api/tags', { search: searchQuery, category: selectedCategory, limit: 20 }],
    enabled: searchQuery.length > 2
  });

  // Get tag suggestions
  const { data: suggestionsData } = useQuery<{ suggestions: Tag[] }>({
    queryKey: ['/api/tags/suggestions', { contentType: entityType }],
    enabled: !!entityType
  });

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: async (tagData: Partial<Tag>) => {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tagData),
      });
      if (!response.ok) throw new Error('Failed to create tag');
      return response.json() as Promise<Tag>;
    },
    onSuccess: (created: Tag) => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      queryClient.invalidateQueries({ queryKey: ['/api/tags/suggestions'] });
      setIsCreateDialogOpen(false);
      setNewTag({ name: '', description: '', category: '', color: '#6366f1' });
      // Auto-add the newly created tag to current content if entityId exists
      if (entityId && created?.id) {
        addTagMutation.mutate(created.id);
      }
    }
  });

  // Add tag to content mutation
  const addTagMutation = useMutation({
    mutationFn: async (tagId: number) => {
      const response = await fetch(`/api/content/${entityType}/${entityId}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tagId }),
      });
      if (!response.ok) throw new Error('Failed to add tag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/content', entityType, entityId, 'tags'] });
    }
  });

  // Remove tag from content mutation
  const removeTagMutation = useMutation({
    mutationFn: async (tagId: number) => {
      const response = await fetch(`/api/content/${entityType}/${entityId}/tags/${tagId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to remove tag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/content', entityType, entityId, 'tags'] });
    }
  });

  // Derived data with explicit typing & safe fallbacks
  const currentTags: Tag[] = contentTagsData?.tags ?? existingTags ?? [];
  const suggestions: Tag[] = suggestionsData?.suggestions ?? [];
  const searchTags: Tag[] = searchResults?.tags ?? [];

  const handleAddTag = async (tag: Tag) => {
    if (entityId) {
      addTagMutation.mutate(tag.id);
    }
    onTagsChange?.(currentTags);
  };

  const handleRemoveTag = async (tagId: number) => {
    if (entityId) {
      removeTagMutation.mutate(tagId);
    }
    onTagsChange?.(currentTags.filter((tag: Tag) => tag.id !== tagId));
  };

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    createTagMutation.mutate(newTag);
  };

  const filteredSuggestions: Tag[] = suggestions.filter(
    (suggestion: Tag) => !currentTags.some((current: Tag) => current.id === suggestion.id)
  );

  return (
    <div className={cn("space-y-4", className)}>
      {/* Current Tags */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Current Tags</Label>
        <div className="flex flex-wrap gap-2">
          {currentTags.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tags assigned</p>
          ) : (
            currentTags.map((tag: Tag) => (
              <Badge
                key={tag.id}
                variant="secondary"
                className="flex items-center gap-1 pr-1"
                style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
              >
                <TagIcon className="h-3 w-3" />
                {tag.name}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => handleRemoveTag(tag.id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))
          )}
        </div>
      </div>

      {/* Search Tags */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Add Tags</Label>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={selectedCategory} onValueChange={(value: string) => setSelectedCategory(value)}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {TAG_CATEGORIES.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Search Results */}
        {searchQuery.length > 2 && (
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Search Results</Label>
            <div className="flex flex-wrap gap-2">
              {searchTags.length === 0 ? (
                <p className="text-sm text-muted-foreground">No tags found</p>
              ) : (
                searchTags
                  .filter((tag: Tag) => !currentTags.some((current: Tag) => current.id === tag.id))
                  .map((tag: Tag) => (
                    <Badge
                      key={tag.id}
                      variant="outline"
                      className="cursor-pointer hover:bg-accent flex items-center gap-1"
                      style={{ borderColor: tag.color + '40' }}
                      onClick={() => handleAddTag(tag)}
                    >
                      <TagIcon className="h-3 w-3" />
                      {tag.name}
                      <span className="text-xs text-muted-foreground">({tag.usageCount})</span>
                      <Plus className="h-3 w-3" />
                    </Badge>
                  ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {filteredSuggestions.length > 0 && (
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground flex items-center gap-1">
            <Sparkles className="h-3 w-3" />
            Suggested Tags
          </Label>
          <div className="flex flex-wrap gap-2">
            {filteredSuggestions.slice(0, 6).map((tag: Tag) => (
              <Badge
                key={tag.id}
                variant="outline"
                className="cursor-pointer hover:bg-accent flex items-center gap-1"
                style={{ borderColor: tag.color + '40' }}
                onClick={() => handleAddTag(tag)}
              >
                <TagIcon className="h-3 w-3" />
                {tag.name}
                <Plus className="h-3 w-3" />
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Create New Tag */}
      {allowCreate && (
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Create New Tag
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Tag</DialogTitle>
              <DialogDescription>
                Add a new tag to organize your content better.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTag} className="space-y-4">
              <div>
                <Label htmlFor="name">Tag Name</Label>
                <Input
                  id="name"
                  value={newTag.name}
                  onChange={(e) => setNewTag({ ...newTag, name: e.target.value })}
                  placeholder="Enter tag name..."
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description (optional)</Label>
                <Input
                  id="description"
                  value={newTag.description}
                  onChange={(e) => setNewTag({ ...newTag, description: e.target.value })}
                  placeholder="Describe what this tag represents..."
                />
              </div>
              <div>
                <Label htmlFor="category">Category</Label>
                <Select value={newTag.category} onValueChange={(value) => setNewTag({ ...newTag, category: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {TAG_CATEGORIES.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="color">Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="color"
                    type="color"
                    value={newTag.color}
                    onChange={(e) => setNewTag({ ...newTag, color: e.target.value })}
                    className="w-16 h-10"
                  />
                  <div className="flex gap-1">
                    {TAG_CATEGORIES.map((category) => (
                      <button
                        key={category.value}
                        type="button"
                        className="w-6 h-6 rounded border-2 border-border"
                        style={{ backgroundColor: category.color }}
                        onClick={() => setNewTag({ ...newTag, color: category.color })}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createTagMutation.isPending}>
                  {createTagMutation.isPending ? 'Creating...' : 'Create Tag'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
