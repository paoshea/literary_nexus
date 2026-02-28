import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon } from "lucide-react";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { 
  Camera, 
  Upload, 
  Image as ImageIcon, 
  MapPin, 
  Calendar, 
  Tag, 
  Users, 
  Eye, 
  Share2, 
  Download, 
  Edit3, 
  Trash2, 
  Plus, 
  Grid, 
  List,
  Search,
  Filter,
  Star,
  Heart,
  BookOpen,
  Layers,
  Settings,
  Clock,
  Globe,
  Crown,
  X,
  SortAsc,
  SortDesc,
  FileImage,
  Hash
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PhotoBook {
  id: number;
  title: string;
  description: string;
  coverPhoto?: string;
  photoCount: number;
  createdAt: string;
  updatedAt: string;
  isPublic: boolean;
  tags: string[];
  author: string;
  views: number;
  likes: number;
  collaborators: Collaborator[];
  isCollaborative: boolean;
  collaborationSettings: {
    allowContributions: boolean;
    requireApproval: boolean;
    maxCollaborators: number;
    permissions: {
      canAddPhotos: boolean;
      canEditPhotos: boolean;
      canDeletePhotos: boolean;
      canEditBook: boolean;
    };
  };
  status: 'draft' | 'published' | 'archived';
}

interface Collaborator {
  id: string;
  name: string;
  email: string;
  profileImageUrl?: string;
  role: 'owner' | 'editor' | 'contributor' | 'viewer';
  joinedAt: string;
  contributionCount: number;
  lastActive: string;
  permissions: {
    canAddPhotos: boolean;
    canEditPhotos: boolean;
    canDeletePhotos: boolean;
    canEditBook: boolean;
    canInviteOthers: boolean;
  };
}

interface Photo {
  id: number;
  photoBookId: number;
  filename: string;
  url: string;
  thumbnail: string;
  title: string;
  description: string;
  dateTaken: string;
  location: {
    latitude?: number;
    longitude?: number;
    address?: string;
    city?: string;
    country?: string;
  };
  tags: string[];
  people: string[];
  fileSize: number;
  dimensions: {
    width: number;
    height: number;
  };
  metadata: {
    camera?: string;
    lens?: string;
    settings?: {
      aperture?: string;
      shutter?: string;
      iso?: number;
    };
  };
  contributor: {
    id: string;
    name: string;
    profileImageUrl?: string;
  };
  uploadedAt: string;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  comments: PhotoComment[];
  likes: number;
  order: number;
  isCollaborative: boolean;
}

interface PhotoComment {
  id: number;
  photoId: number;
  authorId: string;
  authorName: string;
  authorProfileImage?: string;
  content: string;
  createdAt: string;
  position?: {
    x: number;
    y: number;
  };
}

interface CollaborationInvite {
  id: number;
  photoBookId: number;
  inviterName: string;
  inviteeEmail: string;
  role: 'editor' | 'contributor' | 'viewer';
  status: 'pending' | 'accepted' | 'declined';
  invitedAt: string;
  expiresAt: string;
}

interface StorageInfo {
  used: number;
  total: number;
  percentage: number;
  plan: string;
  nextPlan?: string | null;
  upgradePrice?: string | null;
  foundingMemberBenefits?: {
    storage: string;
    photoBooks: string;
    sharing: string;
    formats: string;
    specialFeatures: string[];
  } | null;
  features?: {
    current: {
      storage: string;
      photoBooks: string;
      sharing: string;
      formats: string;
    };
    next?: {
      storage: string;
      photoBooks: string;
      sharing: string;
      formats: string;
    } | null;
  };
  breakdown?: {
    photoBooks: number;
    other: number;
  };
}

export default function PhotoBooks() {
  const [selectedPhotoBook, setSelectedPhotoBook] = useState<PhotoBook | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [isCollaborationDialogOpen, setIsCollaborationDialogOpen] = useState(false);
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [pendingApprovals, setPendingApprovals] = useState<Photo[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'editor' | 'contributor' | 'viewer'>('contributor');
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTag, setFilterTag] = useState("all");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [exportFormat, setExportFormat] = useState("zip");
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  
  // Advanced search and filtering states
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dateRange, setDateRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [fileTypeFilter, setFileTypeFilter] = useState("all");
  const [sizeFilter, setSizeFilter] = useState("all");
  const [cameraFilter, setCameraFilter] = useState("");
  const [peopleFilter, setPeopleFilter] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "name" | "size" | "likes">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Show access error if user doesn't have permission
  if (accessError) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center py-16">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Photo Books Access Restricted
            </h2>
            <Alert className="max-w-md mx-auto">
              <AlertDescription className="text-center">
                {accessError}
              </AlertDescription>
            </Alert>
            <div className="mt-6">
              <Button onClick={() => window.location.href = '/dashboard'}>
                Return to Dashboard
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: photoBooks, isLoading: loadingBooks } = useQuery({
    queryKey: ['/api/photo-books'],
    retry: (failureCount, error) => {
      if (error.message.includes('403') || error.message.includes('publishers_not_allowed')) {
        setAccessError("Photo Books is available to readers and authors only. Publishers need author status to access this feature.");
        return false;
      }
      return failureCount < 3;
    }
  });

  const { data: photos, isLoading: loadingPhotos } = useQuery({
    queryKey: ['/api/photo-books', selectedPhotoBook?.id, 'photos'],
    enabled: !!selectedPhotoBook,
  });

  const { data: storageInfo } = useQuery<StorageInfo>({
    queryKey: ['/api/photo-books/storage'],
  });

  const createPhotoBookMutation = useMutation({
    mutationFn: async (data: { title: string; description: string; isPublic: boolean }) => {
      return apiRequest("POST", "/api/photo-books", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-books'] });
      setIsCreateDialogOpen(false);
      toast({
        title: "Photo Book Created",
        description: "Your new photo book has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create photo book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadPhotosMutation = useMutation({
    mutationFn: async (data: { photoBookId: number; files: File[] }) => {
      const formData = new FormData();
      formData.append('photoBookId', data.photoBookId.toString());
      data.files.forEach(file => {
        formData.append('photos', file);
      });
      return apiRequest("POST", "/api/photo-books/upload", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-books', selectedPhotoBook?.id, 'photos'] });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-books/storage'] });
      setIsUploadDialogOpen(false);
      setUploadProgress(0);
      setIsUploading(false);
      toast({
        title: "Photos Uploaded",
        description: "Your photos have been uploaded successfully.",
      });
    },
    onError: () => {
      setIsUploading(false);
      toast({
        title: "Upload Failed",
        description: "Failed to upload photos. Please try again.",
        variant: "destructive",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async ({ bookId, format, quality = 'original', includeMetadata = true }: any) => {
      return apiRequest('POST', `/api/photo-books/${bookId}/export`, {
        format,
        quality,
        includeMetadata
      });
    },
    onSuccess: (data) => {
      if ((data as any).isPremium && (data as any).userAccess.level === 'basic') {
        toast({
          title: "Premium Format Required",
          description: `${(data as any).format.toUpperCase()} format requires a subscription. Available formats: ${(data as any).userAccess.availableFormats.join(', ')}.`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Export Started",
          description: `Your ${(data as any).format.toUpperCase()} export is being prepared. Download will be available for ${(data as any).userAccess.retentionDays} days.`,
        });
        setTimeout(() => {
          window.open((data as any).downloadUrl, '_blank');
        }, 2000);
      }
      setIsExportDialogOpen(false);
    },
    onError: (error: any) => {
      if (error.message.includes('402') || error.message.includes('premium_required')) {
        toast({
          title: "Premium Feature Required",
          description: "This export format requires a subscription. Upgrade to access professional formats.",
          variant: "destructive",
        });
      } else if (error.message.includes('403')) {
        toast({
          title: "Access Restricted",
          description: "Photo Books is available to readers and authors only.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Export Failed",
          description: "Failed to export photo book. Please try again.",
          variant: "destructive",
        });
      }
    },
  });

  // Collaboration mutations
  const inviteCollaboratorMutation = useMutation({
    mutationFn: async ({ photoBookId, email, role }: { photoBookId: number, email: string, role: string }) => {
      return apiRequest('POST', `/api/photo-books/${photoBookId}/invite`, { email, role });
    },
    onSuccess: () => {
      toast({
        title: "Invitation Sent",
        description: "Collaboration invitation has been sent successfully.",
      });
      setIsInviteDialogOpen(false);
      setInviteEmail('');
      queryClient.invalidateQueries({ queryKey: ["/api/photo-books"] });
    },
    onError: () => {
      toast({
        title: "Invitation Failed",
        description: "Failed to send collaboration invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const approvePhotoMutation = useMutation({
    mutationFn: async ({ photoId, action }: { photoId: number, action: 'approve' | 'reject' }) => {
      return apiRequest('POST', `/api/photos/${photoId}/approval`, { action });
    },
    onSuccess: () => {
      toast({
        title: "Photo Updated",
        description: "Photo approval status has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/photo-books"] });
    },
  });

  const updateCollaboratorRoleMutation = useMutation({
    mutationFn: async ({ photoBookId, collaboratorId, role }: { photoBookId: number, collaboratorId: string, role: string }) => {
      return apiRequest('PUT', `/api/photo-books/${photoBookId}/collaborators/${collaboratorId}`, { role });
    },
    onSuccess: () => {
      toast({
        title: "Role Updated",
        description: "Collaborator role has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/photo-books"] });
    },
  });

  const handleInviteCollaborator = () => {
    if (!selectedPhotoBook || !inviteEmail.trim()) return;
    
    inviteCollaboratorMutation.mutate({
      photoBookId: selectedPhotoBook.id,
      email: inviteEmail.trim(),
      role: inviteRole
    });
  };

  const handleApprovePhoto = (photoId: number, action: 'approve' | 'reject') => {
    approvePhotoMutation.mutate({ photoId, action });
  };

  const handleUpdateCollaboratorRole = (collaboratorId: string, newRole: string) => {
    if (!selectedPhotoBook) return;
    updateCollaboratorRoleMutation.mutate({
      photoBookId: selectedPhotoBook.id,
      collaboratorId,
      role: newRole
    });
  };

  const mockPhotoBooks: PhotoBook[] = [
    {
      id: 1,
      title: "Summer Vacation 2024",
      description: "Amazing trip to the Mediterranean coast with family and friends",
      coverPhoto: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop",
      photoCount: 127,
      createdAt: "2024-07-15T00:00:00Z",
      updatedAt: "2024-07-22T00:00:00Z",
      isPublic: false,
      tags: ["vacation", "family", "beach", "mediterranean"],
      author: "You",
      views: 0,
      likes: 0,
      isCollaborative: true,
      status: 'published',
      collaborators: [
        {
          id: 'user1',
          name: 'Alex Johnson',
          email: 'alex@example.com',
          role: 'owner',
          joinedAt: '2024-07-15T00:00:00Z',
          contributionCount: 85,
          lastActive: '2024-07-22T00:00:00Z',
          permissions: {
            canAddPhotos: true,
            canEditPhotos: true,
            canDeletePhotos: true,
            canEditBook: true,
            canInviteOthers: true
          }
        },
        {
          id: 'user2',
          name: 'Maria Garcia',
          email: 'maria@example.com',
          role: 'editor',
          joinedAt: '2024-07-16T00:00:00Z',
          contributionCount: 32,
          lastActive: '2024-07-21T00:00:00Z',
          permissions: {
            canAddPhotos: true,
            canEditPhotos: true,
            canDeletePhotos: false,
            canEditBook: true,
            canInviteOthers: false
          }
        },
        {
          id: 'user3',
          name: 'David Chen',
          email: 'david@example.com',
          role: 'contributor',
          joinedAt: '2024-07-18T00:00:00Z',
          contributionCount: 10,
          lastActive: '2024-07-20T00:00:00Z',
          permissions: {
            canAddPhotos: true,
            canEditPhotos: false,
            canDeletePhotos: false,
            canEditBook: false,
            canInviteOthers: false
          }
        }
      ],
      collaborationSettings: {
        allowContributions: true,
        requireApproval: true,
        maxCollaborators: 10,
        permissions: {
          canAddPhotos: true,
          canEditPhotos: true,
          canDeletePhotos: false,
          canEditBook: false
        }
      }
    },
    {
      id: 2,
      title: "Wedding Photography",
      description: "Beautiful moments from Sarah and John's special day",
      coverPhoto: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&h=300&fit=crop",
      photoCount: 89,
      createdAt: "2024-06-10T00:00:00Z",
      updatedAt: "2024-06-12T00:00:00Z",
      isPublic: true,
      tags: ["wedding", "ceremony", "celebration", "love"],
      author: "You",
      views: 234,
      likes: 18,
      collaborators: [],
      isCollaborative: false,
      collaborationSettings: {
        allowContributions: false,
        requireApproval: true,
        maxCollaborators: 5,
        permissions: {
          canAddPhotos: false,
          canEditPhotos: false,
          canDeletePhotos: false,
          canEditBook: false
        }
      },
      status: "published"
    },
    {
      id: 3,
      title: "Nature Collection",
      description: "Wildlife and landscapes from various hiking adventures",
      coverPhoto: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop",
      photoCount: 156,
      createdAt: "2024-05-01T00:00:00Z",
      updatedAt: "2024-11-20T00:00:00Z",
      isPublic: true,
      tags: ["nature", "wildlife", "landscape", "hiking"],
      author: "You",
      views: 567,
      likes: 42,
      collaborators: [],
      isCollaborative: false,
      collaborationSettings: {
        allowContributions: false,
        requireApproval: true,
        maxCollaborators: 5,
        permissions: {
          canAddPhotos: false,
          canEditPhotos: false,
          canDeletePhotos: false,
          canEditBook: false
        }
      },
      status: "published"
    }
  ];

  const mockPhotos: Photo[] = [
    {
      id: 1,
      photoBookId: selectedPhotoBook?.id || 1,
      filename: "sunset_beach.jpg",
      url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
      thumbnail: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=200&h=150&fit=crop",
      title: "Perfect Sunset",
      description: "The most beautiful sunset we witnessed during our Mediterranean vacation",
      dateTaken: "2024-07-18T19:45:00Z",
      location: {
        latitude: 43.7384,
        longitude: 7.4246,
        address: "Promenade des Anglais",
        city: "Nice",
        country: "France"
      },
      tags: ["sunset", "beach", "golden hour", "peaceful"],
      people: ["Sarah", "Mike"],
      fileSize: 2456789,
      dimensions: { width: 4032, height: 3024 },
      metadata: {
        camera: "iPhone 14 Pro",
        settings: {
          aperture: "f/1.8",
          shutter: "1/60",
          iso: 100
        }
      },
      contributor: {
        id: "user-1",
        name: "You",
        profileImageUrl: undefined
      },
      uploadedAt: "2024-07-18T20:00:00Z",
      approvalStatus: "approved",
      comments: [],
      likes: 15,
      order: 1,
      isCollaborative: false
    },
    {
      id: 2,
      photoBookId: selectedPhotoBook?.id || 1,
      filename: "family_dinner.jpg",
      url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop",
      thumbnail: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&h=150&fit=crop",
      title: "Family Dinner",
      description: "Delicious local cuisine at a charming seaside restaurant",
      dateTaken: "2024-07-19T20:30:00Z",
      location: {
        latitude: 43.7402,
        longitude: 7.4262,
        address: "Old Town",
        city: "Nice",
        country: "France"
      },
      tags: ["food", "family", "restaurant", "vacation"],
      people: ["Sarah", "Mike", "Emma", "Dad"],
      fileSize: 3234567,
      dimensions: { width: 4032, height: 3024 },
      metadata: {
        camera: "iPhone 14 Pro",
        settings: {
          aperture: "f/2.8",
          shutter: "1/30",
          iso: 200
        }
      },
      contributor: {
        id: "user-1", 
        name: "You",
        profileImageUrl: undefined
      },
      uploadedAt: "2024-07-19T21:00:00Z",
      approvalStatus: "approved",
      comments: [],
      likes: 8,
      order: 2,
      isCollaborative: false
    }
  ];

  const mockStorageInfo = {
    used: 1.2, // GB
    total: 5.0, // GB
    percentage: 24,
    plan: "Basic",
    nextPlan: "Pro",
    upgradePrice: "$9.99/month"
  };

  const apiPhotoBooks: PhotoBook[] = Array.isArray(photoBooks)
    ? (photoBooks as any[]).map((b: any) => ({
        ...b,
        coverPhoto: b.coverPhotoUrl || b.coverPhoto || null,
        photoCount: b.photoCount ?? 0,
        author: b.author || "You",
        collaborators: b.collaborators || []
      }))
    : mockPhotoBooks;

  const displayedPhotoBooks = apiPhotoBooks.filter(book =>
    book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (book.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (book.tags || []).some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const apiPhotos: Photo[] = Array.isArray(photos)
    ? (photos as any[]).map((p: any) => ({
        ...p,
        title: p.title || p.filename || "Untitled",
        description: p.description || p.caption || "",
        tags: p.tags || [],
        people: p.people || [],
        location: p.location || {},
        metadata: p.metadata || {},
        dateTaken: p.dateTaken || p.createdAt || new Date().toISOString(),
        likes: p.likes || 0,
        comments: p.comments || 0
      }))
    : mockPhotos;

  // Advanced filtering logic with comprehensive search capabilities
  const displayedPhotos = useMemo(() => {
    return apiPhotos.filter(photo => {
      // Basic search
      const matchesBasicSearch = !searchQuery || (
        photo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        photo.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        photo.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
        photo.people.some(person => person.toLowerCase().includes(searchQuery.toLowerCase()))
      );

      // Tag filter
      const matchesTagFilter = filterTag === "all" || photo.tags.includes(filterTag);

      // Advanced filters
      const matchesSelectedTags = selectedTags.length === 0 || 
        selectedTags.every(tag => photo.tags.includes(tag));

      const matchesDateRange = (!dateRange.start && !dateRange.end) ||
        (() => {
          const photoDate = new Date(photo.dateTaken);
          const afterStart = !dateRange.start || photoDate >= dateRange.start;
          const beforeEnd = !dateRange.end || photoDate <= dateRange.end;
          return afterStart && beforeEnd;
        })();

      const matchesLocation = !locationFilter ||
        (photo.location.address?.toLowerCase().includes(locationFilter.toLowerCase()) ||
         photo.location.city?.toLowerCase().includes(locationFilter.toLowerCase()) ||
         photo.location.country?.toLowerCase().includes(locationFilter.toLowerCase()));

      const matchesCamera = !cameraFilter ||
        photo.metadata.camera?.toLowerCase().includes(cameraFilter.toLowerCase());

      const matchesPeople = !peopleFilter ||
        photo.people.some(person => person.toLowerCase().includes(peopleFilter.toLowerCase()));

      const matchesFileType = fileTypeFilter === "all" ||
        (() => {
          const extension = photo.filename.split('.').pop()?.toLowerCase();
          return fileTypeFilter === extension;
        })();

      const matchesSize = sizeFilter === "all" ||
        (() => {
          const sizeInMB = photo.fileSize / (1024 * 1024);
          switch (sizeFilter) {
            case "small": return sizeInMB < 1;
            case "medium": return sizeInMB >= 1 && sizeInMB < 5;
            case "large": return sizeInMB >= 5;
            default: return true;
          }
        })();

      return matchesBasicSearch && matchesTagFilter && matchesSelectedTags && 
             matchesDateRange && matchesLocation && matchesCamera && 
             matchesPeople && matchesFileType && matchesSize;
    }).sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "date":
          aValue = new Date(a.dateTaken).getTime();
          bValue = new Date(b.dateTaken).getTime();
          break;
        case "name":
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case "size":
          aValue = a.fileSize;
          bValue = b.fileSize;
          break;
        case "likes":
          aValue = a.likes;
          bValue = b.likes;
          break;
        default:
          return 0;
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [searchQuery, filterTag, selectedTags, dateRange, locationFilter, 
      cameraFilter, peopleFilter, fileTypeFilter, sizeFilter, sortBy, sortOrder]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0 || !selectedPhotoBook) return;

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          // Trigger actual upload
          uploadPhotosMutation.mutate({ photoBookId: selectedPhotoBook.id, files });
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const allTags = Array.from(new Set(apiPhotos.flatMap(photo => photo.tags)));

  if (!selectedPhotoBook) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Photo Books</h1>
              <p className="text-gray-600 dark:text-gray-400">Create beautiful albums with your memories</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search photo books..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    New Photo Book
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Create New Photo Book</DialogTitle>
                    <DialogDescription>
                      Start a new collection of your favorite memories
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    createPhotoBookMutation.mutate({
                      title: formData.get('title') as string,
                      description: formData.get('description') as string,
                      isPublic: formData.get('isPublic') === 'on'
                    });
                  }} className="space-y-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input id="title" name="title" placeholder="My Amazing Trip" required />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" name="description" placeholder="Describe your photo book..." />
                    </div>
                    <div className="flex items-center space-x-2">
                      <input type="checkbox" id="isPublic" name="isPublic" className="rounded" />
                      <Label htmlFor="isPublic">Make this photo book public</Label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createPhotoBookMutation.isPending}>
                        {createPhotoBookMutation.isPending ? "Creating..." : "Create"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Storage Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Storage Usage
                {storageInfo?.foundingMemberBenefits && (
                  <Badge variant="default" className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                    <Crown className="w-3 h-3 mr-1" />
                    Founding Member
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{storageInfo?.used || mockStorageInfo.used}GB used of {storageInfo?.total || mockStorageInfo.total}GB</span>
                    <span>{storageInfo?.percentage || mockStorageInfo.percentage}%</span>
                  </div>
                  <Progress value={storageInfo?.percentage || mockStorageInfo.percentage} className="w-full" />
                </div>
                
                {storageInfo?.foundingMemberBenefits ? (
                  <div className="space-y-3">
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                      <div className="flex items-center gap-2 mb-2">
                        <Crown className="w-4 h-4 text-purple-600" />
                        <span className="font-medium text-purple-900 dark:text-purple-100">Founding Member Benefits</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-purple-800 dark:text-purple-200">
                        <div>✓ {storageInfo?.foundingMemberBenefits?.storage}</div>
                        <div>✓ {storageInfo?.foundingMemberBenefits?.formats}</div>
                        <div>✓ Priority processing</div>
                        <div>✓ Custom branding</div>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        Plan: {storageInfo?.plan}
                      </p>
                      <p className="text-xs text-gray-500">Lifetime access to all premium features</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Current plan: {storageInfo?.plan || mockStorageInfo.plan}</p>
                      {storageInfo?.nextPlan && (
                        <p className="text-xs text-gray-500">Upgrade to {storageInfo?.nextPlan} for more storage</p>
                      )}
                    </div>
                    {storageInfo?.upgradePrice && (
                      <Button variant="outline" size="sm">
                        Upgrade ({storageInfo?.upgradePrice})
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Photo Books Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPhotoBooks.map((book) => (
              <Card key={book.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedPhotoBook(book)}>
                <div className="aspect-video relative overflow-hidden rounded-t-lg">
                  {book.coverPhoto ? (
                    <img src={book.coverPhoto} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <ImageIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge variant={book.isPublic ? "default" : "secondary"}>
                      {book.isPublic ? <Globe className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
                      {book.isPublic ? "Public" : "Private"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">{book.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{book.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">{book.photoCount} photos</span>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        {book.isPublic && (
                          <>
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {book.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3" />
                              {book.likes}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    {book.isCollaborative && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-blue-600 font-medium">Collaborative</span>
                          <Badge variant="secondary" className="text-xs">
                            {book.collaborators.length} collaborators
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPhotoBook(book);
                            setIsCollaborationDialogOpen(true);
                          }}
                        >
                          <Settings className="w-3 h-3 mr-1" />
                          Manage
                        </Button>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1">
                      {book.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {book.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{book.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {displayedPhotoBooks.length === 0 && (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {searchQuery ? "No photo books found" : "No photo books yet"}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {searchQuery ? "Try adjusting your search terms" : "Create your first photo book to get started"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Photo Book
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setSelectedPhotoBook(null)}>
            ← Back to Photo Books
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedPhotoBook.title}</h1>
            <p className="text-gray-600 dark:text-gray-400">{selectedPhotoBook.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Share2 className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Export Photo Book</DialogTitle>
                  <DialogDescription>
                    Choose your export format and quality settings
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="export-format">Export Format</Label>
                    <Select value={exportFormat} onValueChange={setExportFormat}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="zip">ZIP Archive (Free)</SelectItem>
                        <SelectItem value="basic">Basic Album (Free)</SelectItem>
                        <SelectItem value="pdf">PDF Photobook (Premium) 📖</SelectItem>
                        <SelectItem value="photobook">Professional Photobook (Premium) ⭐</SelectItem>
                        <SelectItem value="album">Digital Album (Premium) 🎨</SelectItem>
                        <SelectItem value="professional">Professional Print (Premium) 🖨️</SelectItem>
                      </SelectContent>
                    </Select>
                    {(exportFormat === 'pdf' || exportFormat === 'photobook' || exportFormat === 'album' || exportFormat === 'professional') && (
                      <Alert>
                        <AlertDescription>
                          This premium format requires a subscription. Founding members get all formats free for life.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button variant="outline" onClick={() => setIsExportDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={() => exportMutation.mutate({ 
                        bookId: selectedPhotoBook.id, 
                        format: exportFormat,
                        quality: 'original',
                        includeMetadata: true
                      })}
                      disabled={exportMutation.isPending}
                    >
                      {exportMutation.isPending ? "Exporting..." : "Export"}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Upload className="w-4 h-4 mr-2" />
                  Add Photos
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Photos</DialogTitle>
                  <DialogDescription>
                    Add new photos to your photo book
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {isUploading ? (
                    <div className="text-center py-8">
                      <Progress value={uploadProgress} className="w-full mb-4" />
                      <p className="text-sm text-gray-600">Uploading photos... {uploadProgress}%</p>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium mb-2">Drop photos here or click to browse</p>
                      <p className="text-sm text-gray-500 mb-4">Supports JPEG, PNG, HEIC, and RAW formats</p>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="photo-upload"
                      />
                      <label htmlFor="photo-upload">
                        <Button asChild>
                          <span>Choose Files</span>
                        </Button>
                      </label>
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters and View Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search photos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            
            <Select value={filterTag} onValueChange={setFilterTag}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by tag" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All tags</SelectItem>
                {allTags.map((tag) => (
                  <SelectItem key={tag} value={tag}>
                    {tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button
              variant={showAdvancedFilters ? "default" : "outline"}
              size="sm"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Advanced Filters
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Select value={sortBy} onValueChange={(value: "date" | "name" | "size" | "likes") => setSortBy(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="size">Size</SelectItem>
                <SelectItem value="likes">Likes</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
            </Button>
            
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Advanced Filters Panel */}
        {showAdvancedFilters && (
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Date Range Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Date Range
                </Label>
                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange.start ? dateRange.start.toLocaleDateString() : "Start date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={dateRange.start || undefined}
                        onSelect={(date) => setDateRange(prev => ({ ...prev, start: date || null }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left font-normal">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateRange.end ? dateRange.end.toLocaleDateString() : "End date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={dateRange.end || undefined}
                        onSelect={(date) => setDateRange(prev => ({ ...prev, end: date || null }))}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Location Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </Label>
                <Input
                  placeholder="Search by location..."
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>

              {/* People Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  People
                </Label>
                <Input
                  placeholder="Search by people..."
                  value={peopleFilter}
                  onChange={(e) => setPeopleFilter(e.target.value)}
                />
              </div>

              {/* Camera Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  Camera
                </Label>
                <Input
                  placeholder="Search by camera..."
                  value={cameraFilter}
                  onChange={(e) => setCameraFilter(e.target.value)}
                />
              </div>

              {/* File Type Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <FileImage className="w-4 h-4" />
                  File Type
                </Label>
                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="jpg">JPEG</SelectItem>
                    <SelectItem value="png">PNG</SelectItem>
                    <SelectItem value="heic">HEIC</SelectItem>
                    <SelectItem value="raw">RAW</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* File Size Filter */}
              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Layers className="w-4 h-4" />
                  File Size
                </Label>
                <Select value={sizeFilter} onValueChange={setSizeFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sizes</SelectItem>
                    <SelectItem value="small">Small (&lt; 1MB)</SelectItem>
                    <SelectItem value="medium">Medium (1-5MB)</SelectItem>
                    <SelectItem value="large">Large (&gt; 5MB)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Multi-Tag Selection */}
            <div className="mt-6 space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Hash className="w-4 h-4" />
                Tags (Select multiple)
              </Label>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <div key={tag} className="flex items-center space-x-2">
                    <Checkbox
                      id={`tag-${tag}`}
                      checked={selectedTags.includes(tag)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedTags(prev => [...prev, tag]);
                        } else {
                          setSelectedTags(prev => prev.filter(t => t !== tag));
                        }
                      }}
                    />
                    <Label
                      htmlFor={`tag-${tag}`}
                      className="text-sm font-normal cursor-pointer"
                    >
                      {tag}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Clear Filters */}
            <div className="mt-6 flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {displayedPhotos.length} photos match your filters
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setFilterTag("all");
                  setSelectedTags([]);
                  setDateRange({ start: null, end: null });
                  setLocationFilter("");
                  setCameraFilter("");
                  setPeopleFilter("");
                  setFileTypeFilter("all");
                  setSizeFilter("all");
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Clear All Filters
              </Button>
            </div>
          </Card>
        )}

        {/* Photos Display */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {displayedPhotos.map((photo) => (
              <Card key={photo.id} className="cursor-pointer hover:shadow-lg transition-shadow overflow-hidden" onClick={() => setSelectedPhoto(photo)}>
                <div className="aspect-square relative">
                  <img src={photo.thumbnail} alt={photo.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all" />
                  <div className="absolute bottom-2 left-2 right-2">
                    <p className="text-white text-xs font-medium drop-shadow truncate">{photo.title}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedPhotos.map((photo) => (
              <Card key={photo.id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedPhoto(photo)}>
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <img src={photo.thumbnail} alt={photo.title} className="w-24 h-24 object-cover rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{photo.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{photo.description}</p>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <p className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(photo.dateTaken).toLocaleDateString()}
                          </p>
                          {photo.location.city && (
                            <p className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {photo.location.city}, {photo.location.country}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {photo.tags.map((tag) => (
                          <Badge key={tag} variant="outline" className="text-xs">
                            <Tag className="w-2 h-2 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                        {photo.people.map((person) => (
                          <Badge key={person} variant="secondary" className="text-xs">
                            <Users className="w-2 h-2 mr-1" />
                            {person}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {displayedPhotos.length === 0 && (
          <div className="text-center py-12">
            <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              {searchQuery || filterTag !== "all" ? "No photos found" : "No photos yet"}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {searchQuery || filterTag !== "all" ? "Try adjusting your search or filters" : "Upload your first photos to get started"}
            </p>
            {(!searchQuery && filterTag === "all") && (
              <Button onClick={() => setIsUploadDialogOpen(true)}>
                <Upload className="w-4 h-4 mr-2" />
                Upload Photos
              </Button>
            )}
          </div>
        )}

        {/* Photo Detail Modal */}
        {selectedPhoto && (
          <Dialog open={!!selectedPhoto} onOpenChange={() => setSelectedPhoto(null)}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="space-y-6">
                <div className="relative">
                  <img src={selectedPhoto.url} alt={selectedPhoto.title} className="w-full rounded-lg" />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{selectedPhoto.title}</h3>
                      <p className="text-gray-600 dark:text-gray-400">{selectedPhoto.description}</p>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(selectedPhoto.dateTaken).toLocaleString()}</span>
                      </div>
                      
                      {selectedPhoto.location.address && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4" />
                          <span>{selectedPhoto.location.address}, {selectedPhoto.location.city}, {selectedPhoto.location.country}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm">
                        <Camera className="w-4 h-4" />
                        <span>{selectedPhoto.metadata.camera}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Tags</Label>
                      <div className="flex flex-wrap gap-1">
                        {selectedPhoto.tags.map((tag) => (
                          <Badge key={tag} variant="outline">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {selectedPhoto.people.length > 0 && (
                      <div className="space-y-2">
                        <Label>People</Label>
                        <div className="flex flex-wrap gap-1">
                          {selectedPhoto.people.map((person) => (
                            <Badge key={person} variant="secondary">
                              {person}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-base font-medium">Image Details</Label>
                      <div className="mt-2 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Dimensions:</span>
                          <span>{selectedPhoto.dimensions.width} × {selectedPhoto.dimensions.height}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>File Size:</span>
                          <span>{(selectedPhoto.fileSize / 1024 / 1024).toFixed(1)} MB</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Format:</span>
                          <span>JPEG</span>
                        </div>
                      </div>
                    </div>
                    
                    {selectedPhoto.metadata.settings && (
                      <div>
                        <Label className="text-base font-medium">Camera Settings</Label>
                        <div className="mt-2 space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Aperture:</span>
                            <span>{selectedPhoto.metadata.settings.aperture}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shutter Speed:</span>
                            <span>{selectedPhoto.metadata.settings.shutter}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>ISO:</span>
                            <span>{selectedPhoto.metadata.settings.iso}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit3 className="w-4 h-4 mr-2" />
                        Edit Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Collaboration Management Dialog */}
        <Dialog open={isCollaborationDialogOpen} onOpenChange={setIsCollaborationDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Collaboration Management - {selectedPhotoBook?.title}
              </DialogTitle>
              <DialogDescription>
                Manage collaborators, permissions, and contributions for this photo book.
              </DialogDescription>
            </DialogHeader>

            <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="collaborators">Collaborators</TabsTrigger>
                <TabsTrigger value="approvals">Approvals</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Total Collaborators</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {selectedPhotoBook?.collaborators.length || 0}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        of {selectedPhotoBook?.collaborationSettings.maxCollaborators} max
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Total Contributions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {selectedPhotoBook?.collaborators.reduce((sum, c) => sum + c.contributionCount, 0) || 0}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        photos contributed
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {pendingApprovals.length}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        photos awaiting review
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Recent Activity</h3>
                  <div className="space-y-3">
                    {selectedPhotoBook?.collaborators.map((collaborator) => (
                      <div key={collaborator.id} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            {collaborator.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium">{collaborator.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {collaborator.contributionCount} contributions • Last active {new Date(collaborator.lastActive).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant={collaborator.role === 'owner' ? 'default' : 'secondary'}>
                          <Crown className={`w-3 h-3 mr-1 ${collaborator.role === 'owner' ? '' : 'hidden'}`} />
                          {collaborator.role}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="collaborators" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Manage Collaborators</h3>
                  <Button onClick={() => setIsInviteDialogOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Invite Collaborator
                  </Button>
                </div>

                <div className="space-y-4">
                  {selectedPhotoBook?.collaborators.map((collaborator) => (
                    <Card key={collaborator.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              {collaborator.profileImageUrl ? (
                                <img src={collaborator.profileImageUrl} alt={collaborator.name} className="w-full h-full rounded-full object-cover" />
                              ) : (
                                collaborator.name.charAt(0)
                              )}
                            </div>
                            <div>
                              <p className="font-medium">{collaborator.name}</p>
                              <p className="text-sm text-muted-foreground">{collaborator.email}</p>
                              <p className="text-xs text-muted-foreground">
                                Joined {new Date(collaborator.joinedAt).toLocaleDateString()} • {collaborator.contributionCount} contributions
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <Select 
                              value={collaborator.role} 
                              onValueChange={(value) => handleUpdateCollaboratorRole(collaborator.id, value)}
                              disabled={collaborator.role === 'owner'}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="editor">Editor</SelectItem>
                                <SelectItem value="contributor">Contributor</SelectItem>
                                <SelectItem value="viewer">Viewer</SelectItem>
                              </SelectContent>
                            </Select>
                            
                            {collaborator.role !== 'owner' && (
                              <Button variant="ghost" size="sm">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 pt-3 border-t">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            <div className={`flex items-center gap-1 ${collaborator.permissions.canAddPhotos ? 'text-green-600' : 'text-gray-400'}`}>
                              <Camera className="w-3 h-3" />
                              Add Photos
                            </div>
                            <div className={`flex items-center gap-1 ${collaborator.permissions.canEditPhotos ? 'text-green-600' : 'text-gray-400'}`}>
                              <Edit3 className="w-3 h-3" />
                              Edit Photos
                            </div>
                            <div className={`flex items-center gap-1 ${collaborator.permissions.canDeletePhotos ? 'text-green-600' : 'text-gray-400'}`}>
                              <Trash2 className="w-3 h-3" />
                              Delete Photos
                            </div>
                            <div className={`flex items-center gap-1 ${collaborator.permissions.canEditBook ? 'text-green-600' : 'text-gray-400'}`}>
                              <BookOpen className="w-3 h-3" />
                              Edit Book
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="approvals" className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Photo Approvals</h3>
                  <Badge variant={pendingApprovals.length > 0 ? 'destructive' : 'secondary'}>
                    {pendingApprovals.length} pending
                  </Badge>
                </div>

                {pendingApprovals.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                      <Camera className="w-8 h-8 text-green-600" />
                    </div>
                    <p className="text-muted-foreground">No photos pending approval</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pendingApprovals.map((photo) => (
                      <Card key={photo.id}>
                        <div className="aspect-square relative">
                          <img src={photo.thumbnail} alt={photo.title} className="w-full h-full object-cover rounded-t-lg" />
                          <Badge className="absolute top-2 left-2" variant="outline">
                            Pending
                          </Badge>
                        </div>
                        <CardContent className="p-4">
                          <h4 className="font-medium mb-1">{photo.title}</h4>
                          <p className="text-sm text-muted-foreground mb-2">{photo.description}</p>
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                              {photo.contributor.name.charAt(0)}
                            </div>
                            <span className="text-sm">{photo.contributor.name}</span>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleApprovePhoto(photo.id, 'approve')}>
                              Approve
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleApprovePhoto(photo.id, 'reject')}>
                              Reject
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="settings" className="space-y-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Collaboration Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-base">Allow Contributions</Label>
                          <p className="text-sm text-muted-foreground">Allow collaborators to contribute photos</p>
                        </div>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.allowContributions} />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-base">Require Approval</Label>
                          <p className="text-sm text-muted-foreground">All contributions need owner approval</p>
                        </div>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.requireApproval} />
                      </div>

                      <div className="space-y-2">
                        <Label>Maximum Collaborators</Label>
                        <Input 
                          type="number" 
                          defaultValue={selectedPhotoBook?.collaborationSettings.maxCollaborators} 
                          min="1" 
                          max="50"
                          className="w-32"
                        />
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Default Permissions</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label>Can Add Photos</Label>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.permissions.canAddPhotos} />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>Can Edit Photos</Label>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.permissions.canEditPhotos} />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>Can Delete Photos</Label>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.permissions.canDeletePhotos} />
                      </div>
                      <div className="flex items-center justify-between">
                        <Label>Can Edit Book Details</Label>
                        <input type="checkbox" defaultChecked={selectedPhotoBook?.collaborationSettings.permissions.canEditBook} />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button>Save Settings</Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>

        {/* Invite Collaborator Dialog */}
        <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Collaborator</DialogTitle>
              <DialogDescription>
                Send an invitation to collaborate on this photo book.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="invite-email">Email Address</Label>
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="Enter email address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="invite-role">Role</Label>
                <Select value={inviteRole} onValueChange={(value: any) => setInviteRole(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="editor">Editor - Can add, edit and manage photos</SelectItem>
                    <SelectItem value="contributor">Contributor - Can add photos</SelectItem>
                    <SelectItem value="viewer">Viewer - Can only view photos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsInviteDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleInviteCollaborator}
                disabled={!inviteEmail.trim() || inviteCollaboratorMutation.isPending}
              >
                {inviteCollaboratorMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}