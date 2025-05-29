import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, ExternalLink } from "lucide-react";
import { Link } from "wouter";

export default function BookViewer() {
  const [, params] = useRoute("/book/:bookId/view");
  const bookId = params?.bookId;

  const { data: bookHtml, isLoading, error } = useQuery({
    queryKey: [`/api/books/${bookId}/compile/html`],
    queryFn: async () => {
      const response = await fetch(`/api/books/${bookId}/compile/html`);
      if (!response.ok) {
        throw new Error('Failed to fetch book HTML');
      }
      return response.text();
    },
    enabled: !!bookId,
  });

  const { data: book } = useQuery({
    queryKey: [`/api/books/${bookId}`],
    enabled: !!bookId,
  });

  const handleDownload = () => {
    if (bookHtml && book) {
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
  };

  const openInNewTab = () => {
    if (bookHtml) {
      const blob = new Blob([bookHtml], { type: 'text/html' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);
    }
  };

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
                  Compiled HTML Version
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button onClick={openInNewTab} variant="outline" size="sm" className="flex-1 sm:flex-none">
                <ExternalLink className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Open in New Tab</span>
                <span className="sm:hidden">Open</span>
              </Button>
              <Button onClick={handleDownload} variant="outline" size="sm" className="flex-1 sm:flex-none">
                <Download className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Download HTML</span>
                <span className="sm:hidden">Download</span>
              </Button>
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