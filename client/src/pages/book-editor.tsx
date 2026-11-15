import { useState, useEffect } from "react";
import { BookInstructionSettings } from "@/components/book-instruction-settings";
import { ManuscriptImport } from "@/components/manuscript-import";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { bookLoadError } from "@/lib/book-load-error";
import { PlusCircle, Edit, Trash2, Eye, FileText, Save, Download, Upload, FileDown, BookOpen } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { InspirationalQuote } from "@/components/inspirational-quote";

interface Chapter {
  id: number;
  bookId: number;
  title: string;
  content: string;
  chapterNumber: number;
  wordCount: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  authorUserId: string;
}

export default function BookEditor() {
  const { bookId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingBook, setIsCreatingBook] = useState(!bookId);
  const [bookForm, setBookForm] = useState({
    title: "",
    description: ""
  });
  const [chapterForm, setChapterForm] = useState({
    title: "",
    content: "",
    chapterNumber: 1
  });
  const [uploadForm, setUploadForm] = useState({
    title: "",
    chapterNumber: 1,
    file: null as File | null
  });
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Fetch book details
  const { data: book, isLoading: bookLoading, error: bookError, refetch: refetchBook, isFetching: bookFetching } = useQuery<any>({
    queryKey: [`/api/books/${bookId}`],
    enabled: !!bookId,
    retry: false,
  });

  // Fetch chapters
  const { data: chapters = [], isLoading: chaptersLoading, refetch: refetchChapters } = useQuery<any[]>({
    queryKey: [`/api/books/${bookId}/chapters`],
    enabled: !!bookId,
  });

  // Create chapter mutation
  const createChapterMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/books/${bookId}/chapters`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      refetchChapters();
      setIsCreating(false);
      setChapterForm({ title: "", content: "", chapterNumber: chapters.length + 1 });
      toast({ title: "Success", description: "Chapter created successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Update chapter mutation
  const updateChapterMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => 
      apiRequest("PUT", `/api/chapters/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      setEditingChapter(null);
      toast({ title: "Success", description: "Chapter updated successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Create book mutation
  const createBookMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/books", data);
      return response.json();
    },
    onSuccess: (newBook: any) => {
      setIsCreatingBook(false);
      if (newBook && newBook.id) {
        setLocation(`/book-editor/${newBook.id}`);
      } else {
        console.error("Book created but no ID returned:", newBook);
        setLocation("/author-dashboard");
      }
      toast({ title: "Success", description: "Book created successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Delete chapter mutation
  const deleteChapterMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/chapters/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      toast({ title: "Success", description: "Chapter deleted successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Publish chapter mutation
  const publishChapterMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/chapters/${id}/publish`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      toast({ title: "Success", description: "Chapter published successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const unpublishChapterMutation = useMutation({
    mutationFn: (id: number) => apiRequest("POST", `/api/chapters/${id}/unpublish`),
    onSuccess: (_response, id) => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      queryClient.invalidateQueries({ queryKey: [`/api/chapters/${id}`] });
      setEditingChapter(current => current?.id === id ? { ...current, isPublished: false } : current);
      toast({ title: "Chapter returned to draft", description: "Your text is preserved. The chapter is excluded from reader access and published-chapter exports." });
    },
    onError: (error: Error) => {
      toast({ title: "Could not return chapter to draft", description: error.message, variant: "destructive" });
    },
  });

  // Upload chapter mutation
  const uploadChapterMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await fetch(`/api/books/${bookId}/chapters/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Upload failed');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/books/${bookId}/chapters`] });
      refetchChapters();
      setShowUploadModal(false);
      setUploadForm({ title: "", chapterNumber: chapters.length + 2, file: null });
      toast({ title: "Success", description: "Chapter uploaded successfully!" });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Delete book mutation
  const deleteBookMutation = useMutation({
    mutationFn: () => apiRequest("DELETE", `/api/books/${bookId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      toast({ title: "Success", description: "Book deleted successfully!" });
      setLocation("/author-books");
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Book compilation mutations
  const compileBookMutation = useMutation({
    mutationFn: async (format: string) => {
      const response = await fetch(`/api/books/${bookId}/compile/${format}`, {
        method: format === 'html' ? 'GET' : 'POST',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Compilation failed');
      }
      return response.blob();
    },
    onSuccess: (blob, format) => {
      if (format === 'html') {
        // For HTML, open in new window and also provide download
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        
        // Also provide download option
        const a = document.createElement('a');
        a.href = url;
        a.download = `${book?.title || 'book'}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } else {
        // For PDF files, just download
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${book?.title || 'book'}.${format === 'astro-pdf' ? 'pdf' : format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
      toast({ title: "Success", description: `Book compiled to ${format.toUpperCase()} successfully!` });
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const handleCreateChapter = () => {
    if (!chapterForm.title.trim() || !chapterForm.content.trim()) {
      toast({ title: "Error", description: "Please fill in all fields", variant: "destructive" });
      return;
    }

    createChapterMutation.mutate(chapterForm);
  };

  const handleUpdateChapter = () => {
    if (!editingChapter) return;

    updateChapterMutation.mutate({
      id: editingChapter.id,
      data: {
        title: editingChapter.title,
        content: editingChapter.content,
        chapterNumber: editingChapter.chapterNumber
      }
    });
  };

  const handleDeleteChapter = (id: number) => {
    if (confirm("Are you sure you want to delete this chapter?")) {
      deleteChapterMutation.mutate(id);
    }
  };

  const handlePublishChapter = (id: number) => {
    publishChapterMutation.mutate(id);
  };

  const handlePublishAllChapters = () => {
    const unpublishedChapters = chapters.filter((c: any) => !c.isPublished);
    unpublishedChapters.forEach((chapter: any) => {
      publishChapterMutation.mutate(chapter.id);
    });
  };

  const handleUploadChapter = () => {
    if (!uploadForm.file || !uploadForm.title.trim()) {
      toast({ title: "Error", description: "Please provide a title and select a file", variant: "destructive" });
      return;
    }

    const formData = new FormData();
    formData.append('chapterFile', uploadForm.file);
    formData.append('title', uploadForm.title);
    formData.append('chapterNumber', uploadForm.chapterNumber.toString());

    uploadChapterMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadForm(prev => ({ ...prev, file }));
    }
  };

  const handleCompileBook = (format: string) => {
    compileBookMutation.mutate(format);
  };

  const downloadMarkdown = async () => {
    try {
      const response = await apiRequest("GET", `/api/books/${bookId}/markdown`);
      const data = await response.json();
      
      const blob = new Blob([data.markdown], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${book?.title || "book"}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      toast({ title: "Error", description: "Failed to download markdown", variant: "destructive" });
    }
  };

  if (bookLoading || chaptersLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Show book creation form if no bookId is provided
  if (isCreatingBook) {
    return (
      <div className="min-h-screen bg-literary pt-20 lg:pt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card className="glass-card content-reveal">
              <CardHeader>
                <div className="w-12 h-12 glass-widget bg-gradient-to-br from-amber-100/80 to-amber-200/60 rounded-xl shadow-lg flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-amber-600" />
                </div>
                <CardTitle className="font-display text-3xl text-primary-amber">Create New Book</CardTitle>
                <CardDescription className="font-body text-text-secondary text-lg">
                  Start your writing journey by creating a new book. You can add chapters and upload content after creation.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="font-body text-sm font-medium text-text-primary block mb-2">Book Title</label>
                  <Input
                    placeholder="Enter your book title"
                    value={bookForm.title}
                    onChange={(e) => setBookForm(prev => ({ ...prev, title: e.target.value }))}
                    className="glass-card font-body"
                  />
                </div>
                
                <div>
                  <label className="font-body text-sm font-medium text-text-primary block mb-2">Description</label>
                  <Textarea
                    placeholder="Describe your book"
                    value={bookForm.description}
                    onChange={(e) => setBookForm(prev => ({ ...prev, description: e.target.value }))}
                    rows={4}
                    className="glass-card font-body"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setLocation("/author-dashboard")}
                    className="glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 font-body touch-target"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => createBookMutation.mutate(bookForm)}
                    disabled={!bookForm.title.trim() || createBookMutation.isPending}
                    className="glass-button font-body touch-target"
                  >
                    {createBookMutation.isPending ? "Creating..." : "Create Book"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (bookLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  if (!book) {
    const failure = bookLoadError(bookError);
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">{failure.title}</h2>
          <p className="text-gray-600 mb-2">Book ID: {bookId}</p>
          <p role="alert" className="mb-4">{failure.message}</p>
          <Button className="mr-2" disabled={bookFetching} onClick={() => { void refetchBook(); }}>
            {bookFetching ? "Retrying…" : "Retry"}
          </Button>
          <Button onClick={() => setLocation("/author-dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 space-y-4 md:space-y-0">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 line-clamp-2">
                {book.title}
              </h1>
              <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                Chapter-by-chapter book editor
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              {bookId && <ManuscriptImport key={bookId} bookId={bookId} />}
              <Button
                onClick={() => {
                  setUploadForm({ title: "", chapterNumber: chapters.length + 1, file: null });
                  setShowUploadModal(true);
                }}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                <Upload className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Upload Chapter</span>
                <span className="sm:hidden">Upload</span>
              </Button>
              <Button
                onClick={downloadMarkdown}
                variant="outline"
                size="sm"
                disabled={chapters.filter((c: Chapter) => c.isPublished).length === 0}
                className="w-full sm:w-auto"
              >
                <Download className="h-4 w-4 mr-2" />
                <span>Published MD</span>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    <span className="hidden sm:inline">Delete Book</span>
                    <span className="sm:hidden">Delete</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Book</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{book?.title}"? This action will permanently delete the book and all its chapters. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => deleteBookMutation.mutate()}
                      disabled={deleteBookMutation.isPending}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {deleteBookMutation.isPending ? "Deleting..." : "Delete Book"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              
              <Button 
                onClick={() => setLocation("/author-books")}
                size="sm"
                className="w-full sm:w-auto"
              >
                <span className="hidden sm:inline">Back to Books</span>
                <span className="sm:hidden">Back</span>
              </Button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-3 text-xs md:text-sm text-gray-600 dark:text-gray-400">
            <span>{chapters.length} chapters total</span>
            <span>{chapters.filter((c: Chapter) => c.isPublished).length} published</span>
            <span>{chapters.reduce((sum: number, c: Chapter) => sum + c.wordCount, 0)} words</span>
          </div>

          {/* Book Compilation Section */}
          <div className="mt-4 md:mt-6 p-3 md:p-4 bg-white dark:bg-gray-800 rounded-lg border">
            <h3 className="text-base md:text-lg font-semibold mb-2 md:mb-3">Preview and export</h3>
            <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 mb-3 md:mb-4">
              Private preview includes every chapter, including unpublished drafts. PDF, HTML, and Markdown exports include published chapters only.
            </p>
            <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2">
              <Button asChild className="col-span-2 md:col-span-1 w-full md:w-auto" size="sm">
                <Link href={`/book/${bookId}/view`}>
                  <Eye className="h-4 w-4 mr-2" />
                  View private draft
                </Link>
              </Button>
              <Button
                onClick={() => handleCompileBook('pdf')}
                variant="outline"
                disabled={chapters.filter((c: Chapter) => c.isPublished).length === 0 || compileBookMutation.isPending}
                className="w-full md:w-auto"
                size="sm"
              >
                <FileDown className="h-4 w-4 mr-2" />
                Published PDF
              </Button>
              <Button
                onClick={() => handleCompileBook('astro-pdf')}
                variant="outline"
                disabled={chapters.filter((c: Chapter) => c.isPublished).length === 0 || compileBookMutation.isPending}
                className="w-full md:w-auto"
                size="sm"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                <span>Published Astro PDF</span>
              </Button>
              <Button
                onClick={() => handleCompileBook('html')}
                variant="outline"
                disabled={chapters.filter((c: Chapter) => c.isPublished).length === 0 || compileBookMutation.isPending}
                className="w-full md:w-auto"
                size="sm"
              >
                <FileText className="h-4 w-4 mr-2" />
                Published HTML
              </Button>
            </div>
          </div>
        </div>

        {bookId && <BookInstructionSettings bookId={Number(bookId)} />}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {/* Chapter List */}
          <div className="xl:col-span-1 order-2 xl:order-1">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-base md:text-lg">
                  <span>Chapters</span>
                  <div className="flex gap-2 mt-2 sm:mt-0">
                    {chapters.some((c: any) => !c.isPublished) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handlePublishAllChapters}
                        disabled={publishChapterMutation.isPending}
                        className="text-xs"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Publish All
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={() => {
                        setIsCreating(true);
                        setChapterForm({ 
                          title: "", 
                          content: "", 
                          chapterNumber: chapters.length + 1 
                        });
                      }}
                    >
                      <PlusCircle className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-2">
                  {chapters.map((chapter: Chapter) => (
                    <div
                      key={chapter.id}
                      className="p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 space-y-2 sm:space-y-0">
                        <h4 className="font-medium text-sm line-clamp-2">
                          Chapter {chapter.chapterNumber}: {chapter.title}
                        </h4>
                        <div className="flex gap-1">
                          {chapter.isPublished && (
                            <Badge variant="secondary" className="text-xs">
                              Published
                            </Badge>
                          )}
                          {!chapter.isPublished && <Badge variant="outline" className="text-xs">Private draft</Badge>}
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                        {chapter.wordCount} words
                      </div>
                      
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingChapter(chapter)}
                          className="text-xs"
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                        
                        {chapter.isPublished && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={unpublishChapterMutation.isPending}
                            onClick={() => unpublishChapterMutation.mutate(chapter.id)}
                          >
                            Return to draft
                          </Button>
                        )}
                        {!chapter.isPublished && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handlePublishChapter(chapter.id)}
                            className="text-xs"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            <span className="hidden sm:inline">Publish</span>
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteChapter(chapter.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {chapters.length === 0 && (
                    <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No chapters yet</p>
                      <p className="text-sm">Use Import Manuscript above or create your first chapter.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Editor */}
          <div className="xl:col-span-2 order-1 xl:order-2">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base md:text-lg">
                  {isCreating ? "Create New Chapter" : editingChapter ? "Edit Chapter" : "Markdown Editor"}
                </CardTitle>
                <CardDescription className="text-sm">
                  {isCreating || editingChapter ? 
                    "Write your chapter content in markdown format" : 
                    "Select a chapter to edit or create a new one"
                  }
                </CardDescription>
              </CardHeader>
              
              {(isCreating || editingChapter) && (
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Chapter Title</label>
                      <Input
                        value={isCreating ? chapterForm.title : editingChapter?.title || ""}
                        onChange={(e) => {
                          if (isCreating) {
                            setChapterForm({ ...chapterForm, title: e.target.value });
                          } else if (editingChapter) {
                            setEditingChapter({ ...editingChapter, title: e.target.value });
                          }
                        }}
                        placeholder="Enter chapter title"
                        className="text-sm"
                      />
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium mb-2 block">Chapter Number</label>
                      <Input
                        type="number"
                        value={isCreating ? chapterForm.chapterNumber : editingChapter?.chapterNumber || 1}
                        onChange={(e) => {
                          const num = parseInt(e.target.value) || 1;
                          if (isCreating) {
                            setChapterForm({ ...chapterForm, chapterNumber: num });
                          } else if (editingChapter) {
                            setEditingChapter({ ...editingChapter, chapterNumber: num });
                          }
                        }}
                        min="1"
                        className="text-sm"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Content (Markdown)</label>
                    <Textarea
                      value={isCreating ? chapterForm.content : editingChapter?.content || ""}
                      onChange={(e) => {
                        if (isCreating) {
                          setChapterForm({ ...chapterForm, content: e.target.value });
                        } else if (editingChapter) {
                          setEditingChapter({ ...editingChapter, content: e.target.value });
                        }
                      }}
                      placeholder="# Chapter Title

Write your chapter content here using markdown formatting...

## Section Header

- Bullet points
- **Bold text**
- *Italic text*

> Blockquotes for important notes"
                      className="min-h-[300px] md:min-h-[400px] font-mono text-sm resize-y"
                    />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsCreating(false);
                        setEditingChapter(null);
                      }}
                      className="w-full sm:w-auto order-2 sm:order-1"
                    >
                      Cancel
                    </Button>
                    
                    <Button
                      onClick={isCreating ? handleCreateChapter : handleUpdateChapter}
                      disabled={createChapterMutation.isPending || updateChapterMutation.isPending}
                      className="w-full sm:w-auto order-1 sm:order-2"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">
                        {isCreating ? "Create Chapter" : "Update Chapter"}
                      </span>
                      <span className="sm:hidden">
                        {isCreating ? "Create" : "Update"}
                      </span>
                    </Button>
                  </div>
                </CardContent>
              )}
              
              {!isCreating && !editingChapter && (
                <CardContent className="py-8 md:py-16 text-center text-gray-500 dark:text-gray-400 px-4">
                  <FileText className="h-12 w-12 md:h-16 md:w-16 mx-auto mb-4 opacity-50" />
                  <h3 className="text-base md:text-lg font-medium mb-2">Ready to write?</h3>
                  <p className="mb-4 text-sm md:text-base">Select a chapter to edit or create a new one to start writing your book</p>
                  <div className="flex flex-col gap-3 justify-center items-center max-w-md mx-auto">
                    <Button onClick={() => setIsCreating(true)} className="w-full sm:w-auto">
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Create New Chapter
                    </Button>
                    {chapters.length > 0 && (
                      <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                        <span className="text-sm">or</span>
                        <select 
                          onChange={(e) => {
                            const chapterId = parseInt(e.target.value);
                            if (chapterId) {
                              const chapter = chapters.find((c: Chapter) => c.id === chapterId);
                              if (chapter) {
                                setEditingChapter(chapter);
                              }
                            }
                          }}
                          className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md bg-white dark:bg-gray-800 dark:border-gray-600 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                          defaultValue=""
                        >
                          <option value="" disabled>Edit existing chapter</option>
                          {chapters.map((chapter: Chapter) => (
                            <option key={chapter.id} value={chapter.id}>
                              Ch. {chapter.chapterNumber}: {chapter.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          </div>
        </div>

        {/* Upload Chapter Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Upload Chapter</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Chapter Title</label>
                  <Input
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter chapter title"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Chapter Number</label>
                  <Input
                    type="number"
                    value={uploadForm.chapterNumber}
                    onChange={(e) => setUploadForm(prev => ({ ...prev, chapterNumber: parseInt(e.target.value) || 1 }))}
                    min="1"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Chapter File</label>
                  <Input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.docx,.md,.markdown,.txt"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Supported formats: PDF, DOCX, Markdown (.md), Text (.txt)
                  </p>
                </div>
                
                {uploadForm.file && (
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Selected: {uploadForm.file.name} ({Math.round(uploadForm.file.size / 1024)} KB)
                  </div>
                )}
              </div>
              
              <div className="flex gap-2 mt-6">
                <Button
                  onClick={() => setShowUploadModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUploadChapter}
                  disabled={uploadChapterMutation.isPending || !uploadForm.file || !uploadForm.title.trim()}
                  className="flex-1"
                >
                  {uploadChapterMutation.isPending ? "Uploading..." : "Upload Chapter"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}