import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Tags, 
  BookOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Link, 
  Search,
  Filter,
  Grid,
  List,
  Star,
  Clock,
  TrendingUp
} from "lucide-react";

interface Tag {
  id: number;
  name: string;
  description?: string;
  color: string;
  category: string;
  usage_count: number;
  created_at: string;
}

interface BookSeries {
  id: number;
  name: string;
  description?: string;
  book_count: number;
  total_chapters: number;
  status: string;
  created_at: string;
  books: Array<{
    id: number;
    title: string;
    position: number;
    status: string;
  }>;
}

interface ContentRelationship {
  id: number;
  source_book_id: number;
  target_book_id: number;
  relationship_type: string;
  strength: number;
  description?: string;
  source_book: { title: string };
  target_book: { title: string };
}

export function ContentOrganization() {
  const [activeTab, setActiveTab] = useState("tags");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch tags
  const { data: tags = [], isLoading: tagsLoading } = useQuery<Tag[]>({
    queryKey: ["/api/content/tags"],
    retry: false,
  });

  // Fetch book series
  const { data: series = [], isLoading: seriesLoading } = useQuery<BookSeries[]>({
    queryKey: ["/api/content/series"],
    retry: false,
  });

  // Fetch content relationships
  const { data: relationships = [], isLoading: relationshipsLoading } = useQuery<ContentRelationship[]>({
    queryKey: ["/api/content/relationships"],
    retry: false,
  });

  // Fetch books for dropdowns
  const { data: books = [] } = useQuery<Array<{ id: number; title: string }>>({
    queryKey: ["/api/books"],
    retry: false,
  });

  // Tag creation mutation
  const createTagMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/content/tags", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content/tags"] });
      toast({ title: "Tag created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create tag", variant: "destructive" });
    },
  });

  // Series creation mutation
  const createSeriesMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/content/series", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content/series"] });
      toast({ title: "Series created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create series", variant: "destructive" });
    },
  });

  // Relationship creation mutation
  const createRelationshipMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/content/relationships", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/content/relationships"] });
      toast({ title: "Relationship created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create relationship", variant: "destructive" });
    },
  });

  // Filter tags based on search and category
  const filteredTags = tags.filter((tag) => {
    const matchesSearch = tag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tag.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || tag.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter
  const categories = tags.reduce((acc: string[], tag) => {
    if (!acc.includes(tag.category)) {
      acc.push(tag.category);
    }
    return acc;
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Content Organization</h1>
        <p className="text-muted-foreground">
          Organize your content with tags, series, and relationships to improve discoverability and user experience.
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1">
          <TabsTrigger value="tags" className="flex items-center gap-2 text-sm sm:text-base px-3 py-2">
            <Tags className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
            <span>Tags</span>
          </TabsTrigger>
          <TabsTrigger value="series" className="flex items-center gap-2 text-sm sm:text-base px-3 py-2">
            <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
            <span>Series</span>
          </TabsTrigger>
          <TabsTrigger value="relationships" className="flex items-center gap-2 text-sm sm:text-base px-3 py-2">
            <Link className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Relationships</span>
            <span className="sm:hidden">Relations</span>
          </TabsTrigger>
        </TabsList>

        {/* Tags Tab */}
        <TabsContent value="tags" className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="flex-1 flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
              <CreateTagDialog onSubmit={createTagMutation.mutate} />
            </div>
          </div>

          {tagsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTags.map((tag: Tag) => (
                <Card key={tag.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <Badge 
                        style={{ backgroundColor: tag.color, color: 'white' }}
                        className="text-sm"
                      >
                        {tag.name}
                      </Badge>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {tag.description && (
                      <p className="text-sm text-muted-foreground mb-3">
                        {tag.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3" />
                        {tag.usage_count} uses
                      </span>
                      <span>{tag.category}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {filteredTags.map((tag: Tag) => (
                    <div key={tag.id} className="p-4 flex items-center justify-between hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <Badge 
                          style={{ backgroundColor: tag.color, color: 'white' }}
                          className="text-sm"
                        >
                          {tag.name}
                        </Badge>
                        <div>
                          <p className="text-sm">{tag.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {tag.category} • {tag.usage_count} uses
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Series Tab */}
        <TabsContent value="series" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Book Series</h2>
              <p className="text-sm text-muted-foreground">
                Organize related books into series for better navigation
              </p>
            </div>
            <CreateSeriesDialog books={books} onSubmit={createSeriesMutation.mutate} />
          </div>

          {seriesLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-6 bg-muted rounded w-1/3 mb-4"></div>
                    <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                    <div className="h-4 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {series.map((serie: BookSeries) => (
                <Card key={serie.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {serie.name}
                          <Badge variant="secondary">
                            {serie.book_count} books
                          </Badge>
                        </CardTitle>
                        {serie.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {serie.description}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {serie.books?.map((book) => (
                        <div key={book.id} className="flex items-center gap-2 p-2 bg-muted rounded">
                          <span className="font-mono text-sm text-muted-foreground">
                            #{book.position}
                          </span>
                          <span className="text-sm flex-1">{book.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {book.status}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {serie.total_chapters} chapters
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {serie.status}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Relationships Tab */}
        <TabsContent value="relationships" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold">Content Relationships</h2>
              <p className="text-sm text-muted-foreground">
                Define connections between books to improve discoverability
              </p>
            </div>
            <CreateRelationshipDialog books={books} onSubmit={createRelationshipMutation.mutate} />
          </div>

          {relationshipsLoading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {relationships.map((rel: ContentRelationship) => (
                <Card key={rel.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="text-sm">
                          <span className="font-medium">{rel.source_book.title}</span>
                          <span className="mx-2 text-muted-foreground">
                            {rel.relationship_type === "sequel" && "→"}
                            {rel.relationship_type === "prequel" && "←"}
                            {rel.relationship_type === "related" && "↔"}
                            {rel.relationship_type === "companion" && "⟷"}
                          </span>
                          <span className="font-medium">{rel.target_book.title}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {rel.relationship_type}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="text-xs">{rel.strength}/5</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    {rel.description && (
                      <p className="text-sm text-muted-foreground mt-2">
                        {rel.description}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Create Tag Dialog Component
function CreateTagDialog({ onSubmit }: { onSubmit: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    color: "#3B82F6",
    category: "genre"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    setFormData({ name: "", description: "", color: "#3B82F6", category: "genre" });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Tag
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Tag</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Tag Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                type="color"
                value={formData.color}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="category">Category</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="genre">Genre</SelectItem>
                  <SelectItem value="theme">Theme</SelectItem>
                  <SelectItem value="audience">Audience</SelectItem>
                  <SelectItem value="format">Format</SelectItem>
                  <SelectItem value="status">Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Tag</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Create Series Dialog Component
function CreateSeriesDialog({ books, onSubmit }: { books: any[]; onSubmit: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    book_ids: [] as number[]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setOpen(false);
    setFormData({ name: "", description: "", book_ids: [] });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Series
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Book Series</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="series-name">Series Name</Label>
            <Input
              id="series-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div>
            <Label htmlFor="series-description">Description</Label>
            <Textarea
              id="series-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Series</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Create Relationship Dialog Component
function CreateRelationshipDialog({ books, onSubmit }: { books: any[]; onSubmit: (data: any) => void }) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    source_book_id: "",
    target_book_id: "",
    relationship_type: "related",
    strength: 3,
    description: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      source_book_id: parseInt(formData.source_book_id),
      target_book_id: parseInt(formData.target_book_id)
    });
    setOpen(false);
    setFormData({
      source_book_id: "",
      target_book_id: "",
      relationship_type: "related",
      strength: 3,
      description: ""
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Relationship
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Content Relationship</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="source-book">Source Book</Label>
              <Select value={formData.source_book_id} onValueChange={(value) => setFormData({ ...formData, source_book_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source book" />
                </SelectTrigger>
                <SelectContent>
                  {books.map((book) => (
                    <SelectItem key={book.id} value={book.id.toString()}>
                      {book.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="target-book">Target Book</Label>
              <Select value={formData.target_book_id} onValueChange={(value) => setFormData({ ...formData, target_book_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target book" />
                </SelectTrigger>
                <SelectContent>
                  {books.map((book) => (
                    <SelectItem key={book.id} value={book.id.toString()}>
                      {book.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="relationship-type">Relationship Type</Label>
            <Select value={formData.relationship_type} onValueChange={(value) => setFormData({ ...formData, relationship_type: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sequel">Sequel</SelectItem>
                <SelectItem value="prequel">Prequel</SelectItem>
                <SelectItem value="related">Related</SelectItem>
                <SelectItem value="companion">Companion</SelectItem>
                <SelectItem value="series">Series</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="strength">Relationship Strength (1-5)</Label>
            <Input
              id="strength"
              type="number"
              min="1"
              max="5"
              value={formData.strength}
              onChange={(e) => setFormData({ ...formData, strength: parseInt(e.target.value) })}
            />
          </div>
          <div>
            <Label htmlFor="rel-description">Description</Label>
            <Textarea
              id="rel-description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Relationship</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}