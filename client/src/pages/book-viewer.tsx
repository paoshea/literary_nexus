import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ExternalLink, FileText, FileDown, BookOpen, CheckCircle } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { BookListingBadges } from "@/components/book-listing-badges";

// Simple Book interface for typing
interface Book {
  id: string;
  title: string;
  [key: string]: any; // Allow other properties
}

export default function BookViewer() {
  const [, params] = useRoute("/book/:bookId/view");
  const bookId = params?.bookId;
  const [format, setFormat] = useState<'html' | 'pdf' | 'astro-pdf'>('html');
  const [downloading, setDownloading] = useState<string | null>(null);
  const { toast } = useToast();

  const { data: bookHtml, isLoading: htmlLoading, error: htmlError } = useQuery({
    queryKey: [`/api/books/${bookId}/compile/html`],
    queryFn: async () => {
      const response = await fetch(`/api/books/${bookId}/compile/html`);
      if (!response.ok) {
        throw new Error('Failed to fetch book HTML');
      }
      return response.text();
    },
    enabled: !!bookId && format === 'html',
  });

  const { data: book } = useQuery<Book>({
    queryKey: [`/api/books/${bookId}`],
    enabled: !!bookId,
  });

  const handleDownload = async (downloadFormat: 'html' | 'pdf' | 'astro-pdf') => {
    if (!book || !bookId) return;

    setDownloading(downloadFormat);
    try {
      if (downloadFormat === 'html') {
        if (bookHtml) {
          const blob = new Blob([bookHtml], { type: 'text/html' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${book.title || 'book'}.html`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        }
      } else {
        // For PDF and Astro PDF, use POST endpoints for forced download
        const response = await fetch(`/api/books/${bookId}/compile/${downloadFormat}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          throw new Error(`Failed to generate ${downloadFormat.toUpperCase()}`);
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${book.title || 'book'}${downloadFormat === 'astro-pdf' ? '-astro' : ''}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
      
      // Show success notification
      toast({
        title: "Download Complete",
        description: `${book.title || 'Book'} downloaded as ${downloadFormat.toUpperCase()}`,
        duration: 3000,
      });
    } catch (error) {
      console.error(`Failed to download ${downloadFormat}:`, error);
      toast({
        title: "Download Failed",
        description: `Failed to download ${downloadFormat.toUpperCase()}. Please try again.`,
        variant: "destructive",
        duration: 5000,
      });
    } finally {
      setDownloading(null);
    }
  };

  const openInNewTab = async (openFormat: 'html' | 'pdf' | 'astro-pdf') => {
    if (!bookId) return;

    try {
      if (openFormat === 'html' && bookHtml) {
        const blob = new Blob([bookHtml], { type: 'text/html' });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        window.URL.revokeObjectURL(url);
      } else {
        // For PDF and Astro PDF, use GET endpoints for viewing in browser
        const url = `/api/books/${bookId}/compile/${openFormat}`;
        window.open(url, '_blank');
      }
    } catch (error) {
      console.error(`Failed to open ${openFormat}:`, error);
      alert(`Failed to open ${openFormat.toUpperCase()}. Please try again.`);
    }
  };

  const isLoading = htmlLoading;
  const error = htmlError;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
              Unable to load book
            </h2>
            <p className="text-red-600 dark:text-red-300">
              {error.message || "Failed to load the compiled book."}
            </p>
            <Link href={`/book-editor/${bookId}`}>
              <Button className="mt-4" variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Editor
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 sm:gap-4">
              <Link href={`/book-editor/${bookId}`}>
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  <span className="hidden xs:inline">Back to Editor</span>
                  <span className="xs:hidden">Back</span>
                </Button>
              </Link>
              <div className="min-w-0 flex-1">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white truncate">
                  {book?.title || "Book Preview"}
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                  Compiled {format.toUpperCase()} Version
                </p>
                {bookId && Number.isFinite(Number(bookId)) && (
                  <BookListingBadges
                    bookId={Number(bookId)}
                    publicMode
                    className="mt-2"
                  />
                )}
              </div>
            </div>
            
            {/* Format Actions */}
            <div className="min-w-0 space-y-3">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Available Formats</h3>
              
              {/* HTML Format */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center">
                  <FileText className="h-5 w-5 mr-3 text-blue-600" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">HTML</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Web-friendly format</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => openInNewTab('html')} variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open
                  </Button>
                  <Button 
                    onClick={() => handleDownload('html')} 
                    variant="outline" 
                    size="sm"
                    disabled={downloading === 'html'}
                  >
                    {downloading === 'html' ? (
                      <div className="h-4 w-4 mr-1 animate-spin border-2 border-current border-t-transparent rounded-full" />
                    ) : (
                      <Download className="h-4 w-4 mr-1" />
                    )}
                    {downloading === 'html' ? 'Downloading...' : 'Download'}
                  </Button>
                </div>
              </div>

              {/* PDF Format */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center">
                  <FileDown className="h-5 w-5 mr-3 text-red-600" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Standard PDF</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Classic PDF format</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => openInNewTab('pdf')} variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open
                  </Button>
                  <Button 
                    onClick={() => handleDownload('pdf')} 
                    variant="outline" 
                    size="sm"
                    disabled={downloading === 'pdf'}
                  >
                    {downloading === 'pdf' ? (
                      <div className="h-4 w-4 mr-1 animate-spin border-2 border-current border-t-transparent rounded-full" />
                    ) : (
                      <Download className="h-4 w-4 mr-1" />
                    )}
                    {downloading === 'pdf' ? 'Downloading...' : 'Download'}
                  </Button>
                </div>
              </div>

              {/* Astro PDF Format */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="flex items-center">
                  <BookOpen className="h-5 w-5 mr-3 text-purple-600" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Astro PDF</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Enhanced PDF with styling</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => openInNewTab('astro-pdf')} variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Open
                  </Button>
                  <Button 
                    onClick={() => handleDownload('astro-pdf')} 
                    variant="outline" 
                    size="sm"
                    disabled={downloading === 'astro-pdf'}
                  >
                    {downloading === 'astro-pdf' ? (
                      <div className="h-4 w-4 mr-1 animate-spin border-2 border-current border-t-transparent rounded-full" />
                    ) : (
                      <Download className="h-4 w-4 mr-1" />
                    )}
                    {downloading === 'astro-pdf' ? 'Downloading...' : 'Download'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Book Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border min-h-96">
          {bookHtml ? (
            <div 
              className="prose dark:prose-invert max-w-none p-8"
              dangerouslySetInnerHTML={{ __html: bookHtml }}
            />
          ) : (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              <p>No content available. Make sure you have published chapters.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}