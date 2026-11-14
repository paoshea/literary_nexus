import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Navbar } from "@/components/navbar";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  BookOpen, 
  Search, 
  Upload, 
  Link as LinkIcon, 
  CheckCircle, 
  AlertCircle,
  Camera,
  FileText,
  ExternalLink
} from "lucide-react";
import { Link } from "wouter";
import { AuthoredBookFinder } from "@/components/authored-book-finder";

export default function BookVerification() {
  const { toast } = useToast();
  const [step, setStep] = useState<"search" | "verify" | "success">("search");
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isbnInput, setIsbnInput] = useState("");
  const [verificationMethod, setVerificationMethod] = useState<"isbn_scan" | "receipt_upload" | "digital_link">("isbn_scan");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [digitalLink, setDigitalLink] = useState("");

  const searchMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("GET", `/api/books/search?q=${encodeURIComponent(query)}`);
      return await response.json();
    },
    onSuccess: (response: any) => {
      if (response.length === 0) {
        toast({
          title: "No books found",
          description: "Try a different search term or add the book manually.",
          variant: "destructive",
        });
      }
    },
  });

    const isbnLookupMutation = useMutation({
      mutationFn: async (isbn: string) => {
        const response = await apiRequest("GET", `/api/books/isbn/${isbn}`);
        return await response.json();
      },
    onError: (error: any) => {
      if (error.message.includes("404")) {
        toast({
          title: "Book not found",
          description: "This book isn't in our database yet. We'll add it for you!",
        });
        // In a real app, you'd create the book from external APIs like Google Books
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to lookup book",
          variant: "destructive",
        });
      }
    },
  });

  const verifyOwnershipMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/book-ownership", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/my-books"] });
      setStep("success");
      toast({
        title: "Book verified!",
        description: "You can now access all features for this book.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Verification failed",
        description: error.message || "Failed to verify book ownership",
        variant: "destructive",
      });
    },
  });

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    searchMutation.mutate(searchQuery);
  };

  const handleISBNLookup = () => {
    if (!isbnInput.trim()) return;
    isbnLookupMutation.mutate(isbnInput);
  };

  const handleBookSelect = (book: any) => {
    setSelectedBook(book);
    setStep("verify");
  };

  const handleVerification = () => {
    if (!selectedBook) return;

    let verificationData: any = {};

    switch (verificationMethod) {
      case "isbn_scan":
        verificationData = { isbn: isbnInput || selectedBook.isbn };
        break;
      case "receipt_upload":
        if (!receiptFile) {
          toast({
            title: "Receipt required",
            description: "Please upload a receipt or purchase confirmation.",
            variant: "destructive",
          });
          return;
        }
        verificationData = { receiptFileName: receiptFile.name };
        break;
      case "digital_link":
        if (!digitalLink.trim()) {
          toast({
            title: "Link required", 
            description: "Please provide a link to your digital purchase.",
            variant: "destructive",
          });
          return;
        }
        verificationData = { digitalPurchaseLink: digitalLink };
        break;
    }

    verifyOwnershipMutation.mutate({
      bookId: selectedBook.id,
      verificationMethod,
      verificationData,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
    }
  };

  if (step === "success") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-neutral-900 mb-4">Book Verified!</h1>
              <p className="text-gray-600 mb-6">
                <strong>{selectedBook?.title}</strong> has been successfully added to your library.
                You can now access AI assistance, author messaging, and community discussions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/">
                  <Button>Go to Dashboard</Button>
                </Link>
                <Button variant="outline" onClick={() => {
                  setStep("search");
                  setSelectedBook(null);
                  setSearchQuery("");
                  setIsbnInput("");
                }}>
                  Verify Another Book
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2">
            Verify Book Ownership
          </h1>
          <p className="text-gray-600">
            Add books to your library to unlock AI assistance, author communication, and community features
          </p>
        </div>

        {step === "search" && (
          <div className="space-y-8">
            <AuthoredBookFinder />
            {/* Search by Title/Author */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Search className="w-5 h-5" />
                  <span>Search for Your Book</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter book title or author name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSearch}
                    disabled={searchMutation.isPending}
                  >
                    {searchMutation.isPending ? "Searching..." : "Search"}
                  </Button>
                </div>

                {searchMutation.data && searchMutation.data.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-medium text-neutral-900">Search Results:</h3>
                    {searchMutation.data.map((book: any) => (
                      <div
                        key={book.id}
                        className="flex items-start space-x-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50"
                        onClick={() => handleBookSelect(book)}
                      >
                        <div className="w-12 h-16 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-neutral-900">{book.title}</h4>
                          <p className="text-sm text-gray-600">by {book.author}</p>
                          {book.description && (
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                              {book.description}
                            </p>
                          )}
                          {book.category && (
                            <Badge variant="outline" className="mt-2">
                              {book.category}
                            </Badge>
                          )}
                        </div>
                        <Button variant="outline" size="sm">
                          Select
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="text-center">
              <Separator className="my-4" />
              <span className="text-sm text-gray-500 bg-gray-50 px-4">OR</span>
            </div>

            {/* ISBN Lookup */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Camera className="w-5 h-5" />
                  <span>Lookup by ISBN</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter ISBN (e.g., 978-0-123456-78-9)"
                    value={isbnInput}
                    onChange={(e) => setIsbnInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleISBNLookup()}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleISBNLookup}
                    disabled={isbnLookupMutation.isPending}
                  >
                    {isbnLookupMutation.isPending ? "Looking up..." : "Lookup"}
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Camera className="w-4 h-4" />
                  <span>Tip: Scan the barcode on your book's back cover</span>
                </div>

                {isbnLookupMutation.data && (
                  <div className="mt-4">
                    <h3 className="font-medium text-neutral-900 mb-3">Found Book:</h3>
                    <div
                      className="flex items-start space-x-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50"
                      onClick={() => handleBookSelect(isbnLookupMutation.data)}
                    >
                      <div className="w-12 h-16 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-neutral-900">{isbnLookupMutation.data.title}</h4>
                        <p className="text-sm text-gray-600">by {isbnLookupMutation.data.author}</p>
                        <p className="text-xs text-gray-500 mt-1">ISBN: {isbnLookupMutation.data.isbn}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        Select
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {step === "verify" && selectedBook && (
          <Card>
            <CardHeader>
              <CardTitle>Verify Your Ownership</CardTitle>
              <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-12 h-16 bg-gradient-to-br from-primary to-secondary rounded flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-900">{selectedBook.title}</h3>
                  <p className="text-sm text-gray-600">by {selectedBook.author}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="text-base font-medium">How would you like to verify ownership?</Label>
                <RadioGroup 
                  value={verificationMethod} 
                  onValueChange={(value: any) => setVerificationMethod(value)}
                  className="mt-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="isbn_scan" id="isbn_scan" />
                    <Label htmlFor="isbn_scan" className="flex items-center space-x-2 cursor-pointer">
                      <Camera className="w-4 h-4" />
                      <span>ISBN Scan (Physical Book)</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="receipt_upload" id="receipt_upload" />
                    <Label htmlFor="receipt_upload" className="flex items-center space-x-2 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Upload Receipt/Confirmation</span>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="digital_link" id="digital_link" />
                    <Label htmlFor="digital_link" className="flex items-center space-x-2 cursor-pointer">
                      <LinkIcon className="w-4 h-4" />
                      <span>Digital Purchase Link</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {verificationMethod === "isbn_scan" && (
                <div className="space-y-3">
                  <Label>Confirm ISBN</Label>
                  <Input
                    value={isbnInput || selectedBook.isbn}
                    onChange={(e) => setIsbnInput(e.target.value)}
                    placeholder="ISBN from your physical book"
                  />
                  <div className="flex items-start space-x-2 text-sm text-gray-600">
                    <AlertCircle className="w-4 h-4 mt-0.5" />
                    <span>Make sure the ISBN matches the one on your physical book</span>
                  </div>
                </div>
              )}

              {verificationMethod === "receipt_upload" && (
                <div className="space-y-3">
                  <Label>Upload Receipt or Purchase Confirmation</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      id="receipt-upload"
                    />
                    <label htmlFor="receipt-upload" className="cursor-pointer">
                      <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        {receiptFile ? receiptFile.name : "Click to upload receipt or drag and drop"}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Supports: JPG, PNG, PDF
                      </p>
                    </label>
                  </div>
                </div>
              )}

              {verificationMethod === "digital_link" && (
                <div className="space-y-3">
                  <Label>Digital Purchase Link</Label>
                  <Input
                    value={digitalLink}
                    onChange={(e) => setDigitalLink(e.target.value)}
                    placeholder="Link from Amazon, Apple Books, Google Books, etc."
                  />
                  <div className="text-sm text-gray-600">
                    <p className="font-medium mb-1">Supported platforms:</p>
                    <div className="flex items-center space-x-4 text-xs">
                      <span>• Amazon Kindle</span>
                      <span>• Apple Books</span>
                      <span>• Google Books</span>
                      <span>• Audible</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex space-x-4">
                <Button
                  variant="outline"
                  onClick={() => setStep("search")}
                >
                  Back
                </Button>
                <Button
                  onClick={handleVerification}
                  disabled={verifyOwnershipMutation.isPending}
                  className="flex-1"
                >
                  {verifyOwnershipMutation.isPending ? "Verifying..." : "Verify Ownership"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
