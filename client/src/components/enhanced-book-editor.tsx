import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useOfflineWriting } from '@/hooks/useOfflineWriting';
import { OfflineWritingIndicator } from './offline-writing-indicator';
import { Save, Download, Upload, BookOpen, Plus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Chapter {
  id: string;
  title: string;
  content: string;
  wordCount: number;
}

interface EnhancedBookEditorProps {
  bookId: string;
  bookTitle: string;
  initialChapters?: Chapter[];
  onSave?: (chapters: Chapter[]) => void;
  className?: string;
}

export function EnhancedBookEditor({ 
  bookId, 
  bookTitle, 
  initialChapters = [], 
  onSave,
  className 
}: EnhancedBookEditorProps) {
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters);
  const [activeChapterId, setActiveChapterId] = useState<string>(
    initialChapters[0]?.id || '1'
  );
  const [chapterTitle, setChapterTitle] = useState('');
  const { toast } = useToast();

  const activeChapter = chapters.find(c => c.id === activeChapterId) || {
    id: activeChapterId,
    title: chapterTitle || `Chapter ${activeChapterId}`,
    content: '',
    wordCount: 0
  };

  const {
    content,
    updateContent,
    state,
    actions
  } = useOfflineWriting(bookId, activeChapterId, activeChapter.content);

  // Update chapter title when it changes
  useEffect(() => {
    setChapterTitle(activeChapter.title);
  }, [activeChapter.title]);

  // Update chapters when content changes
  useEffect(() => {
    const wordCount = content.split(/\s+/).filter(word => word.length > 0).length;
    
    setChapters(prev => {
      const existing = prev.find(c => c.id === activeChapterId);
      const updatedChapter = {
        id: activeChapterId,
        title: chapterTitle || `Chapter ${activeChapterId}`,
        content,
        wordCount
      };

      if (existing) {
        return prev.map(c => c.id === activeChapterId ? updatedChapter : c);
      } else {
        return [...prev, updatedChapter];
      }
    });
  }, [content, activeChapterId, chapterTitle]);

  const addNewChapter = () => {
    const newChapterId = String(Math.max(...chapters.map(c => parseInt(c.id)), 0) + 1);
    const newChapter: Chapter = {
      id: newChapterId,
      title: `Chapter ${newChapterId}`,
      content: '',
      wordCount: 0
    };
    
    setChapters(prev => [...prev, newChapter]);
    setActiveChapterId(newChapterId);
    setChapterTitle(newChapter.title);
    
    toast({
      title: "New Chapter Created",
      description: `Chapter ${newChapterId} is ready for writing`,
    });
  };

  const deleteChapter = (chapterId: string) => {
    if (chapters.length <= 1) {
      toast({
        title: "Cannot Delete",
        description: "Must have at least one chapter",
        variant: "destructive"
      });
      return;
    }

    setChapters(prev => prev.filter(c => c.id !== chapterId));
    
    if (activeChapterId === chapterId) {
      const remainingChapters = chapters.filter(c => c.id !== chapterId);
      setActiveChapterId(remainingChapters[0]?.id || '1');
    }

    toast({
      title: "Chapter Deleted",
      description: `Chapter ${chapterId} has been removed`,
    });
  };

  const saveBook = async () => {
    try {
      await actions.manualSave();
      onSave?.(chapters);
      
      toast({
        title: "Book Saved",
        description: state.isOffline 
          ? "Saved locally, will sync when online" 
          : "Successfully saved to cloud",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const exportBook = () => {
    const bookContent = chapters
      .sort((a, b) => parseInt(a.id) - parseInt(b.id))
      .map(chapter => `# ${chapter.title}\n\n${chapter.content}`)
      .join('\n\n---\n\n');

    const blob = new Blob([bookContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bookTitle.replace(/[^a-z0-9]/gi, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Book Exported",
      description: "Downloaded as Markdown file",
    });
  };

  const totalWordCount = chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);

  return (
    <div className={cn("max-w-6xl mx-auto p-4 space-y-6", className)}>
      {/* Book Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5" />
              <span>{bookTitle}</span>
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">
                {chapters.length} chapter{chapters.length !== 1 ? 's' : ''}
              </Badge>
              <Badge variant="outline">
                {totalWordCount.toLocaleString()} words
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Offline Writing Status */}
      <OfflineWritingIndicator
        isOffline={state.isOffline}
        syncStatus={state.syncStatus}
        lastSaved={state.lastSaved}
        pendingChanges={state.pendingChanges}
        onManualSync={actions.syncPendingChanges}
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chapter Navigation */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm">Chapters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {chapters.map((chapter) => (
              <div
                key={chapter.id}
                className={cn(
                  "flex items-center justify-between p-2 rounded cursor-pointer transition-colors",
                  activeChapterId === chapter.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted"
                )}
                onClick={() => setActiveChapterId(chapter.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {chapter.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {chapter.wordCount} words
                  </div>
                </div>
                {chapters.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChapter(chapter.id);
                    }}
                    className="ml-2 h-6 w-6 p-0"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
            
            <Button
              variant="outline"
              size="sm"
              onClick={addNewChapter}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Chapter
            </Button>
          </CardContent>
        </Card>

        {/* Editor */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Input
                value={chapterTitle}
                onChange={(e) => setChapterTitle(e.target.value)}
                className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0"
                placeholder="Chapter Title"
              />
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={exportBook}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button
                  onClick={saveBook}
                  disabled={state.syncStatus === 'syncing'}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {state.syncStatus === 'syncing' ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Textarea
              value={content}
              onChange={(e) => updateContent(e.target.value)}
              placeholder="Start writing your chapter here..."
              className="min-h-[500px] resize-y text-base leading-relaxed"
            />
            
            <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
              <div>
                Words: {activeChapter.wordCount.toLocaleString()}
              </div>
              <div className="flex items-center space-x-4">
                <span>
                  Auto-save: {state.autoSaveEnabled ? 'On' : 'Off'}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={actions.toggleAutoSave}
                  className="h-6 px-2 text-xs"
                >
                  Toggle
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}