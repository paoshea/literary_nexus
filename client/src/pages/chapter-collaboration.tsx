import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Palette, 
  Users, 
  Lock, 
  Unlock, 
  Play, 
  Square, 
  History, 
  UserPlus,
  UserMinus,
  Clock,
  Edit3,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface ChapterWithColors {
  id: number;
  title: string;
  chapterNumber: number;
  chapterColor: string | null;
  editingStatus: 'available' | 'editing' | 'locked';
  wordCount: number | null;
  isPublished: boolean;
  assignedAuthor: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  } | null;
  currentEditor: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  lastEditor: {
    id: string;
    firstName: string | null;
    lastName: string | null;
  } | null;
  collaboratorIds: string[] | null;
  editingStartedAt: Date | null;
  lockedAt: Date | null;
  lockedBy: string | null;
  lockReason: string | null;
  updatedAt: Date | null;
}

interface CollaborationHistory {
  id: number;
  chapterId: number;
  userId: string;
  actionType: string;
  previousValue: string | null;
  newValue: string | null;
  comment: string | null;
  sessionDuration: number | null;
  createdAt: Date;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    profileImageUrl: string | null;
  };
}

const PREDEFINED_COLORS = [
  { name: 'Sky Blue', value: '#3b82f6', bg: 'bg-blue-500' },
  { name: 'Emerald', value: '#10b981', bg: 'bg-emerald-500' },
  { name: 'Amber', value: '#f59e0b', bg: 'bg-amber-500' },
  { name: 'Rose', value: '#f43f5e', bg: 'bg-rose-500' },
  { name: 'Purple', value: '#8b5cf6', bg: 'bg-purple-500' },
  { name: 'Orange', value: '#f97316', bg: 'bg-orange-500' },
  { name: 'Teal', value: '#14b8a6', bg: 'bg-teal-500' },
  { name: 'Pink', value: '#ec4899', bg: 'bg-pink-500' },
];

export default function ChapterCollaboration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedBookId, setSelectedBookId] = useState<number>(1); // Demo book ID
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [assignmentForm, setAssignmentForm] = useState({
    authorId: '',
    color: '',
  });
  const [lockReason, setLockReason] = useState('');
  const [collaboratorId, setCollaboratorId] = useState('');

  // Fetch chapters with color information
  const { data: chapters, isLoading, refetch } = useQuery<ChapterWithColors[]>({
    queryKey: ['/api/books', selectedBookId, 'chapters/colors'],
    enabled: !!selectedBookId,
  });

  // Fetch collaboration history for selected chapter
  const { data: history } = useQuery<CollaborationHistory[]>({
    queryKey: ['/api/chapters', selectedChapterId, 'history'],
    enabled: !!selectedChapterId,
  });

  // Mutations for various operations
  const assignChapterMutation = useMutation({
    mutationFn: async ({ chapterId, authorId, color }: { chapterId: number; authorId: string; color: string }) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/assign`, { authorId, color });
    },
    onSuccess: () => {
      toast({ title: 'Chapter assigned successfully' });
      queryClient.invalidateQueries({ queryKey: ['/api/books', selectedBookId, 'chapters/colors'] });
      setAssignmentForm({ authorId: '', color: '' });
    },
    onError: () => {
      toast({ title: 'Failed to assign chapter', variant: 'destructive' });
    },
  });

  const updateColorMutation = useMutation({
    mutationFn: async ({ chapterId, color }: { chapterId: number; color: string }) => {
      return await apiRequest('PATCH', `/api/chapters/${chapterId}/color`, { color });
    },
    onSuccess: () => {
      toast({ title: 'Chapter color updated' });
      queryClient.invalidateQueries({ queryKey: ['/api/books', selectedBookId, 'chapters/colors'] });
    },
    onError: () => {
      toast({ title: 'Failed to update color', variant: 'destructive' });
    },
  });

  const startEditingMutation = useMutation({
    mutationFn: async (chapterId: number) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/start-editing`);
    },
    onSuccess: () => {
      toast({ title: 'Started editing chapter' });
      refetch();
    },
    onError: () => {
      toast({ title: 'Failed to start editing', variant: 'destructive' });
    },
  });

  const endEditingMutation = useMutation({
    mutationFn: async (chapterId: number) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/end-editing`);
    },
    onSuccess: () => {
      toast({ title: 'Ended editing session' });
      refetch();
    },
    onError: () => {
      toast({ title: 'Failed to end editing', variant: 'destructive' });
    },
  });

  const lockChapterMutation = useMutation({
    mutationFn: async ({ chapterId, reason }: { chapterId: number; reason: string }) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/lock`, { reason });
    },
    onSuccess: () => {
      toast({ title: 'Chapter locked' });
      refetch();
      setLockReason('');
    },
    onError: () => {
      toast({ title: 'Failed to lock chapter', variant: 'destructive' });
    },
  });

  const unlockChapterMutation = useMutation({
    mutationFn: async (chapterId: number) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/unlock`);
    },
    onSuccess: () => {
      toast({ title: 'Chapter unlocked' });
      refetch();
    },
    onError: () => {
      toast({ title: 'Failed to unlock chapter', variant: 'destructive' });
    },
  });

  const addCollaboratorMutation = useMutation({
    mutationFn: async ({ chapterId, collaboratorId }: { chapterId: number; collaboratorId: string }) => {
      return await apiRequest('POST', `/api/chapters/${chapterId}/collaborators`, { collaboratorId });
    },
    onSuccess: () => {
      toast({ title: 'Collaborator added' });
      refetch();
      setCollaboratorId('');
    },
    onError: () => {
      toast({ title: 'Failed to add collaborator', variant: 'destructive' });
    },
  });

  const removeCollaboratorMutation = useMutation({
    mutationFn: async ({ chapterId, collaboratorId }: { chapterId: number; collaboratorId: string }) => {
      return await apiRequest('DELETE', `/api/chapters/${chapterId}/collaborators/${collaboratorId}`);
    },
    onSuccess: () => {
      toast({ title: 'Collaborator removed' });
      refetch();
    },
    onError: () => {
      toast({ title: 'Failed to remove collaborator', variant: 'destructive' });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'editing':
        return <Edit3 className="h-4 w-4 text-blue-500" />;
      case 'locked':
        return <Lock className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      available: 'bg-green-100 text-green-800',
      editing: 'bg-blue-100 text-blue-800',
      locked: 'bg-red-100 text-red-800',
    };
    return variants[status as keyof typeof variants] || 'bg-gray-100 text-gray-800';
  };

  const getUserDisplayName = (user: any) => {
    if (!user) return 'Unknown User';
    return `${user.firstName || ''} ${user.lastName || ''}`.trim() || `User ${user.id}`;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Chapter Collaboration</h1>
          <p className="text-muted-foreground">
            Manage multi-author chapter assignments and collaborative editing
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Color-Coded System
        </Badge>
      </div>

      {/* Chapter Overview Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {chapters?.map((chapter: ChapterWithColors) => (
          <Card 
            key={chapter.id} 
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedChapterId === chapter.id ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => setSelectedChapterId(chapter.id)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {chapter.chapterColor && (
                    <div 
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: chapter.chapterColor }}
                    />
                  )}
                  <CardTitle className="text-lg">Chapter {chapter.chapterNumber}</CardTitle>
                </div>
                {getStatusIcon(chapter.editingStatus)}
              </div>
              <CardDescription className="line-clamp-1">
                {chapter.title || 'Untitled Chapter'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className={getStatusBadge(chapter.editingStatus)}>
                    {chapter.editingStatus}
                  </Badge>
                  {chapter.wordCount && (
                    <span className="text-sm text-muted-foreground">
                      {chapter.wordCount.toLocaleString()} words
                    </span>
                  )}
                </div>

                {chapter.assignedAuthor && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{getUserDisplayName(chapter.assignedAuthor)}</span>
                  </div>
                )}

                {chapter.currentEditor && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <Edit3 className="h-4 w-4" />
                    <span>Editing: {getUserDisplayName(chapter.currentEditor)}</span>
                  </div>
                )}

                {chapter.editingStatus === 'locked' && chapter.lockReason && (
                  <div className="flex items-center gap-2 text-sm text-red-600">
                    <Lock className="h-4 w-4" />
                    <span className="line-clamp-1">{chapter.lockReason}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chapter Management Panel */}
      {selectedChapterId && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Assignment and Color Management */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Chapter Assignment
              </CardTitle>
              <CardDescription>
                Assign authors and set chapter colors for visual organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="authorId">Author ID</Label>
                <Input
                  id="authorId"
                  placeholder="Enter author user ID"
                  value={assignmentForm.authorId}
                  onChange={(e) => setAssignmentForm(prev => ({ ...prev, authorId: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Color Selection</Label>
                <div className="grid grid-cols-4 gap-2">
                  {PREDEFINED_COLORS.map((color) => (
                    <button
                      key={color.value}
                      className={`w-full h-10 rounded-md border-2 transition-all ${
                        assignmentForm.color === color.value 
                          ? 'border-primary ring-2 ring-primary/20' 
                          : 'border-gray-200 hover:border-gray-300'
                      } ${color.bg}`}
                      onClick={() => setAssignmentForm(prev => ({ ...prev, color: color.value }))}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>

              <Button 
                onClick={() => assignChapterMutation.mutate({
                  chapterId: selectedChapterId,
                  authorId: assignmentForm.authorId,
                  color: assignmentForm.color
                })}
                disabled={!assignmentForm.authorId || !assignmentForm.color || assignChapterMutation.isPending}
                className="w-full"
              >
                {assignChapterMutation.isPending ? 'Assigning...' : 'Assign Chapter'}
              </Button>
            </CardContent>
          </Card>

          {/* Chapter Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Chapter Controls
              </CardTitle>
              <CardDescription>
                Manage editing sessions and chapter access
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => startEditingMutation.mutate(selectedChapterId)}
                  disabled={startEditingMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Play className="h-4 w-4" />
                  Start Editing
                </Button>
                <Button
                  variant="outline"
                  onClick={() => endEditingMutation.mutate(selectedChapterId)}
                  disabled={endEditingMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Square className="h-4 w-4" />
                  End Editing
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="lockReason">Lock Reason (Optional)</Label>
                <Textarea
                  id="lockReason"
                  placeholder="Reason for locking this chapter..."
                  value={lockReason}
                  onChange={(e) => setLockReason(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="destructive"
                  onClick={() => lockChapterMutation.mutate({
                    chapterId: selectedChapterId,
                    reason: lockReason
                  })}
                  disabled={lockChapterMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Lock className="h-4 w-4" />
                  Lock
                </Button>
                <Button
                  variant="outline"
                  onClick={() => unlockChapterMutation.mutate(selectedChapterId)}
                  disabled={unlockChapterMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Unlock className="h-4 w-4" />
                  Unlock
                </Button>
              </div>

              <div className="space-y-2">
                <Label htmlFor="collaboratorId">Add Collaborator</Label>
                <div className="flex gap-2">
                  <Input
                    id="collaboratorId"
                    placeholder="Collaborator user ID"
                    value={collaboratorId}
                    onChange={(e) => setCollaboratorId(e.target.value)}
                  />
                  <Button
                    onClick={() => addCollaboratorMutation.mutate({
                      chapterId: selectedChapterId,
                      collaboratorId
                    })}
                    disabled={!collaboratorId || addCollaboratorMutation.isPending}
                    size="sm"
                  >
                    <UserPlus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Collaboration History */}
          {history && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5" />
                  Collaboration History
                </CardTitle>
                <CardDescription>
                  Track all chapter activities and edits
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {history.map((entry: CollaborationHistory) => (
                    <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">{getUserDisplayName(entry.user)}</span>
                          <Badge variant="secondary" className="text-xs">
                            {entry.actionType.replace('_', ' ')}
                          </Badge>
                          <span className="text-muted-foreground">
                            {new Date(entry.createdAt).toLocaleString()}
                          </span>
                        </div>
                        {entry.newValue && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {entry.newValue}
                          </p>
                        )}
                        {entry.comment && (
                          <p className="text-sm mt-1">{entry.comment}</p>
                        )}
                        {entry.sessionDuration && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Session duration: {Math.floor(entry.sessionDuration / 60)}m {entry.sessionDuration % 60}s
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}