import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tag as TagIcon, Plus, Search, Edit, Trash2, BarChart3, Users, TrendingUp } from 'lucide-react';
import { TagManager } from '@/components/tag-manager';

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

type TagsResponse = { tags: Tag[]; total?: number } | Tag[];

interface User {
  platformRole?: 'platform_owner' | 'admin' | 'user' | string;
}

const TAG_CATEGORIES = [
  { value: 'genre', label: 'Genre', color: '#3B82F6' },
  { value: 'theme', label: 'Theme', color: '#10B981' },
  { value: 'audience', label: 'Audience', color: '#F59E0B' },
  { value: 'format', label: 'Format', color: '#8B5CF6' },
  { value: 'mood', label: 'Mood', color: '#EF4444' },
  { value: 'technique', label: 'Technique', color: '#06B6D4' },
];

export default function TagManagement() {
  // Check if user is platform owner
  const { data: user } = useQuery<User>({ queryKey: ['/api/auth/user'] });
  const isPlatformOwner = user?.platformRole === 'platform_owner';

  if (!isPlatformOwner) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center space-y-4">
              <TagIcon className="h-16 w-16 text-muted-foreground mx-auto" />
              <h2 className="text-xl font-semibold">Access Restricted</h2>
              <p className="text-muted-foreground max-w-md">
                Tag Management is only available to Platform Owners. Contact your administrator for access to tag management features.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null);
  const [newTag, setNewTag] = useState({
    name: '',
    description: '',
    category: '',
    color: '#6366f1'
  });

  const queryClient = useQueryClient();

  // Fetch all tags
  const { data: tagsData, isLoading } = useQuery<TagsResponse>({
    queryKey: ['/api/tags', { category: selectedCategory, search: searchQuery, limit: 100 }]
  });

  // Create tag mutation
  const createTagMutation = useMutation({
    mutationFn: async (tagData: any) => {
      const response = await fetch('/api/tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tagData),
      });
      if (!response.ok) throw new Error('Failed to create tag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      setIsCreateDialogOpen(false);
      setNewTag({ name: '', description: '', category: '', color: '#6366f1' });
    }
  });

  // Update tag mutation
  const updateTagMutation = useMutation({
    mutationFn: async ({ id, ...tagData }: any) => {
      const response = await fetch(`/api/tags/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tagData),
      });
      if (!response.ok) throw new Error('Failed to update tag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
      setEditingTag(null);
    }
  });

  // Delete tag mutation
  const deleteTagMutation = useMutation({
    mutationFn: async (tagId: number) => {
      const response = await fetch(`/api/tags/${tagId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete tag');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tags'] });
    }
  });

  // Support both { tags: Tag[] } and Tag[] payloads
  const tags: Tag[] = Array.isArray(tagsData) ? tagsData : (tagsData?.tags ?? []);

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    createTagMutation.mutate(newTag);
  };

  const handleUpdateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTag) {
      updateTagMutation.mutate({
        id: editingTag.id,
        name: editingTag.name,
        description: editingTag.description,
        category: editingTag.category,
        color: editingTag.color
      });
    }
  };

  const handleDeleteTag = async (tagId: number) => {
    deleteTagMutation.mutate(tagId);
  };

  // Group tags by category (ensure proper type for the accumulator)
  const tagsByCategory: Record<string, Tag[]> = tags.reduce((acc, tag) => {
    const category = tag.category || 'uncategorized';
    if (!acc[category]) acc[category] = [];
    acc[category].push(tag);
    return acc;
  }, {} as Record<string, Tag[]>);

  // Calculate stats
  const totalTags = tags.length;
  const totalUsage = tags.reduce((sum: number, tag: Tag) => sum + tag.usageCount, 0);
  const averageUsage = totalTags > 0 ? Math.round(totalUsage / totalTags) : 0;
  const systemTags = tags.filter((tag: Tag) => tag.isSystemTag).length;

  return (
    <div className="container mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Tag Management</h1>
          <p className="text-muted-foreground">
            Organize and manage content tags across the platform
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Tag
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Tag</DialogTitle>
              <DialogDescription>
                Add a new tag to help organize content across the platform.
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
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TagIcon className="h-4 w-4" />
              Total Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTags}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Total Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Average Usage
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageUsage}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              System Tags
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemTags}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Tags</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Tags</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by name or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Label htmlFor="category">Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {TAG_CATEGORIES.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tags Display */}
      <Tabs defaultValue="grid">
        <TabsList>
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="category">By Category</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>

        <TabsContent value="grid" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tags.map((tag: Tag) => (
              <Card key={tag.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge
                      style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
                      className="flex items-center gap-1"
                    >
                      <TagIcon className="h-3 w-3" />
                      {tag.name}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingTag(tag)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      {!tag.isSystemTag && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="ghost" className="text-destructive">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Tag</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{tag.name}"? This will remove the tag from all content and cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteTag(tag.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {tag.description && (
                      <p className="text-sm text-muted-foreground">{tag.description}</p>
                    )}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Category: {tag.category || 'None'}</span>
                      <span>Used: {tag.usageCount} times</span>
                    </div>
                    {tag.isSystemTag && (
                      <Badge variant="outline" className="text-xs">System Tag</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="category" className="space-y-6">
          {(Object.entries(tagsByCategory) as [string, Tag[]][]).map(([category, categoryTags]) => (
            <Card key={category}>
              <CardHeader>
                <CardTitle className="capitalize flex items-center gap-2">
                  {category === 'uncategorized' ? 'Uncategorized' : category}
                  <Badge variant="secondary">{categoryTags.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {categoryTags.map((tag: Tag) => (
                    <Badge
                      key={tag.id}
                      style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
                      className="flex items-center gap-1"
                    >
                      <TagIcon className="h-3 w-3" />
                      {tag.name}
                      <span className="text-xs text-muted-foreground">({tag.usageCount})</span>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {tags.map((tag: Tag) => (
                  <div key={tag.id} className="p-4 flex items-center justify-between hover:bg-accent/50">
                    <div className="flex items-center gap-3">
                      <Badge
                        style={{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color + '40' }}
                        className="flex items-center gap-1"
                      >
                        <TagIcon className="h-3 w-3" />
                        {tag.name}
                      </Badge>
                      <div>
                        {tag.description && (
                          <p className="text-sm text-muted-foreground">{tag.description}</p>
                        )}
                        <div className="flex gap-4 text-xs text-muted-foreground">
                          <span>Category: {tag.category || 'None'}</span>
                          <span>Usage: {tag.usageCount}</span>
                          {tag.isSystemTag && <span>System Tag</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingTag(tag)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      {!tag.isSystemTag && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="ghost" className="text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Tag</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{tag.name}"? This will remove the tag from all content and cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteTag(tag.id)}
                                className="bg-destructive text-destructive-foreground"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Tag Dialog */}
      {editingTag && (
        <Dialog open={!!editingTag} onOpenChange={() => setEditingTag(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Tag</DialogTitle>
              <DialogDescription>
                Update the tag details below.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdateTag} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Tag Name</Label>
                <Input
                  id="edit-name"
                  value={editingTag.name}
                  onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Input
                  id="edit-description"
                  value={editingTag.description || ''}
                  onChange={(e) => setEditingTag({ ...editingTag, description: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={editingTag.category || 'none'}
                  onValueChange={(value) => setEditingTag({ ...editingTag, category: value === 'none' ? '' : value })}
                >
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
                <Label htmlFor="edit-color">Color</Label>
                <Input
                  id="edit-color"
                  type="color"
                  value={editingTag.color}
                  onChange={(e) => setEditingTag({ ...editingTag, color: e.target.value })}
                  className="w-16 h-10"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditingTag(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateTagMutation.isPending}>
                  {updateTagMutation.isPending ? 'Updating...' : 'Update Tag'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Demo Section */}
      <Card>
        <CardHeader>
          <CardTitle>Tag Manager Demo</CardTitle>
          <CardDescription>
            Try out the tag management functionality with a demo content item.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TagManager
            entityType="book"
            entityId={0}
            allowCreate={true}
            className="max-w-2xl"
          />
        </CardContent>
      </Card>
    </div>
  );
}
