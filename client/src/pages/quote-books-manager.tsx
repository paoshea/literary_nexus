import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Plus, 
  Users, 
  Settings, 
  MoreVertical,
  Edit3,
  Trash2,
  UserPlus,
  Globe,
  Lock,
  Eye,
  Calendar
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const createQuoteBookSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  isCollaborative: z.boolean().default(false),
  theme: z.string().default("inspiration")
});

type CreateQuoteBookForm = z.infer<typeof createQuoteBookSchema>;

interface QuoteBook {
  id: number;
  title: string;
  description: string;
  userId: string;
  template: string;
  isCollaborative: boolean;
  quotesCount: number;
  collaboratorCount: number;
  createdAt: string;
  updatedAt: string;
}

export default function QuoteBooksManager() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<QuoteBook | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const form = useForm<CreateQuoteBookForm>({
    resolver: zodResolver(createQuoteBookSchema),
    defaultValues: {
      title: "",
      description: "",
      isCollaborative: false,
      theme: "inspiration"
    }
  });

  const editForm = useForm<CreateQuoteBookForm>({
    resolver: zodResolver(createQuoteBookSchema),
    defaultValues: {
      title: "",
      description: "",
      isCollaborative: false,
      theme: "inspiration"
    }
  });

  // Fetch user's quote books using existing photo stories endpoint
  const { data: allStories = [], isLoading } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: isAuthenticated
  });

  // Filter to get only personal (non-collaborative) quote books owned by this user
  const quoteBooks = (allStories as any[]).filter((story: any) => 
    story.template === 'quote_book' && 
    story.userId === user?.id && 
    !(story.storyData?.settings?.isCollaborative || story.title === 'Family Book of Favorite Quotes')
  ).map((story: any) => ({
    id: story.id,
    title: story.title,
    description: story.description,
    userId: story.userId,
    template: story.template,
    isCollaborative: story.storyData?.settings?.isCollaborative || false,
    quotesCount: story.storyData?.quotes?.length || 0,
    collaboratorCount: story.collaborators?.length || 0,
    createdAt: story.createdAt,
    updatedAt: story.updatedAt
  }));

  // Create quote book mutation using existing photo stories endpoint
  const createQuoteBookMutation = useMutation({
    mutationFn: async (data: CreateQuoteBookForm) => {
      const response = await apiRequest("POST", "/api/photo-stories", {
        title: data.title,
        description: data.description || "",
        template: "quote_book",
        storyData: {
          quotes: [],
          settings: {
            theme: data.theme,
            isCollaborative: data.isCollaborative,
            publicViewEnabled: false
          }
        }
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Quote Book Created",
        description: "Your new quote book has been created successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Create Quote Book",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  // Delete quote book mutation
  const deleteQuoteBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      await apiRequest("DELETE", `/api/photo-stories/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setIsDeleteDialogOpen(false);
      setSelectedBook(null);
      toast({
        title: "Quote Book Deleted",
        description: "The quote book has been permanently deleted."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Delete Quote Book",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const handleCreateSubmit = (data: CreateQuoteBookForm) => {
    createQuoteBookMutation.mutate(data);
  };

  const handleDeleteBook = () => {
    if (selectedBook) {
      deleteQuoteBookMutation.mutate(selectedBook.id);
    }
  };

  // Update quote book mutation
  const updateQuoteBookMutation = useMutation({
    mutationFn: async ({ bookId, data }: { bookId: number; data: CreateQuoteBookForm }) => {
      const response = await apiRequest("PUT", `/api/photo-stories/${bookId}`, {
        title: data.title,
        description: data.description || "",
        storyData: {
          settings: {
            theme: data.theme,
            isCollaborative: data.isCollaborative,
            publicViewEnabled: false
          }
        }
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setIsEditDialogOpen(false);
      editForm.reset();
      toast({
        title: "Quote Book Updated",
        description: "Your quote book settings have been updated successfully."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Update Quote Book",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  // Move to community mutation
  const moveToCommunityMutation = useMutation({
    mutationFn: async (bookId: number) => {
      await apiRequest("PATCH", `/api/photo-stories/${bookId}/move-to-community`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      toast({
        title: "Moved to Community",
        description: "The quote book is now available in the Community section for all members."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Move",
        description: error.message || "Please try again later.",
        variant: "destructive"
      });
    }
  });

  const handleEditSettings = (book: QuoteBook) => {
    setSelectedBook(book);
    editForm.reset({
      title: book.title,
      description: book.description,
      isCollaborative: book.isCollaborative,
      theme: "inspiration" // Default since we don't store theme separately
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = (data: CreateQuoteBookForm) => {
    if (selectedBook) {
      updateQuoteBookMutation.mutate({ bookId: selectedBook.id, data });
    }
  };

  const handleMoveToCommunity = (book: QuoteBook) => {
    if (confirm(`Move "${book.title}" to the Community section? This will make it accessible to all community members and remove it from your personal Quote Books.`)) {
      moveToCommunityMutation.mutate(book.id);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please sign in to manage your quote books.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">My Quote Books</h1>
          <p className="text-muted-foreground">
            Create and manage your personal quote collections
          </p>
        </div>
        
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create Quote Book
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Quote Book</DialogTitle>
              <DialogDescription>
                Start a new collection of your favorite quotes
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleCreateSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="My Inspirational Quotes" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="A collection of quotes that inspire me..."
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="theme"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Theme</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a theme" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="inspiration">Inspiration</SelectItem>
                          <SelectItem value="wisdom">Wisdom</SelectItem>
                          <SelectItem value="motivation">Motivation</SelectItem>
                          <SelectItem value="love">Love</SelectItem>
                          <SelectItem value="success">Success</SelectItem>
                          <SelectItem value="life">Life</SelectItem>
                          <SelectItem value="family">Family</SelectItem>
                          <SelectItem value="friendship">Friendship</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="isCollaborative"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="mt-1"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                          Allow others to contribute quotes
                        </FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Enable this to make your quote book collaborative
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button 
                    type="submit" 
                    disabled={createQuoteBookMutation.isPending}
                  >
                    {createQuoteBookMutation.isPending ? "Creating..." : "Create Quote Book"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-full"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : quoteBooks.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-lg font-semibold">No Quote Books Yet</h3>
                <p className="text-muted-foreground">
                  Create your first quote book to start collecting your favorite quotes
                </p>
              </div>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Quote Book
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quoteBooks.map((book: QuoteBook) => (
            <Card key={book.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">{book.title}</CardTitle>
                    {book.description && (
                      <CardDescription className="mt-1 line-clamp-2">
                        {book.description}
                      </CardDescription>
                    )}
                  </div>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditSettings(book)}>
                        <Settings className="w-4 h-4 mr-2" />
                        Edit Settings
                      </DropdownMenuItem>
                      {book.isCollaborative && (
                        <>
                          <DropdownMenuItem>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Manage Collaborators
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleMoveToCommunity(book)}>
                            <Globe className="w-4 h-4 mr-2" />
                            Move to Community
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => {
                          setSelectedBook(book);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center">
                      <BookOpen className="w-4 h-4 mr-1" />
                      {book.quotesCount} quotes
                    </span>
                    {book.isCollaborative && (
                      <span className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {book.collaboratorCount} contributors
                      </span>
                    )}
                  </div>
                  {book.isCollaborative ? (
                    <Globe className="w-4 h-4" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {book.isCollaborative && (
                    <Badge variant="secondary">
                      <Users className="w-3 h-3 mr-1" />
                      Collaborative
                    </Badge>
                  )}
                </div>
                
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => window.location.href = `/quote-books/${book.id}`}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  View Quotes
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Settings Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Quote Book Settings</DialogTitle>
            <DialogDescription>
              Update your quote book settings. You can change it from private to collaborative to enable moving it to the Community section.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(handleEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="My Quote Collection" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="A collection of quotes that inspire me..."
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="theme"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Theme</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a theme" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="inspiration">Inspiration</SelectItem>
                        <SelectItem value="wisdom">Wisdom</SelectItem>
                        <SelectItem value="motivation">Motivation</SelectItem>
                        <SelectItem value="love">Love</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                        <SelectItem value="life">Life</SelectItem>
                        <SelectItem value="family">Family</SelectItem>
                        <SelectItem value="friendship">Friendship</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={editForm.control}
                name="isCollaborative"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="mt-1"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Allow others to contribute quotes
                      </FormLabel>
                      <p className="text-sm text-muted-foreground">
                        Enable this to make your quote book collaborative and moveable to Community
                      </p>
                    </div>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={updateQuoteBookMutation.isPending}
                >
                  {updateQuoteBookMutation.isPending ? "Updating..." : "Update Settings"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Quote Book</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedBook?.title}"? This action cannot be undone.
              All quotes in this book will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeleteBook}
              disabled={deleteQuoteBookMutation.isPending}
            >
              {deleteQuoteBookMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}