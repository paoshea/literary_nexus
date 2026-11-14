import { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { webSocketService } from "@/services/websocket-service";
import { fetchCoReadingSession, fetchCoReadingList } from "@/lib/co-reading-query";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Users,
  MessageSquare,
  Copy,
  LogOut,
  Send,
  Crown,
  Radio,
  X,
  PanelRightOpen,
  PanelRightClose,
  ArrowLeft
} from "lucide-react";

function getInitials(p: any) {
  return `${(p?.first_name?.[0] || '').toUpperCase()}${(p?.last_name?.[0] || '').toUpperCase()}` || '?';
}

function displayName(p: any) {
  if (p?.first_name || p?.last_name) return [p.first_name, p.last_name].filter(Boolean).join(' ');
  return p?.email?.split('@')[0] || 'Reader';
}

function formatTime(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}

export default function CoReadingSession() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const id = Number(sessionId);

  const [currentChapter, setCurrentChapter] = useState(1);
  const [chatInput, setChatInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const hasJoined = useRef(false);
  const [joined, setJoined] = useState(false);
  const lastMessageCount = useRef(0);

  // HTTP remains authoritative; the socket invalidates cached data immediately.
  // Polling remains a fallback if the connection is interrupted.
  useEffect(() => {
    if (!id || !user || !joined) return;
    const channel = `co_reading_${id}`;
    const off = webSocketService.onMessage("co_reading_updated", data => {
      if (data.sessionId === id) {
        queryClient.invalidateQueries({ queryKey: ["/api/co-reading/sessions", id] });
      }
    });
    webSocketService.connect(user.id);
    webSocketService.subscribeToChannel(channel);
    return () => {
      off();
      webSocketService.unsubscribeFromChannel(channel);
    };
  }, [id, user, joined]);

  // Fetch session info
  const { data: session, isLoading: sessionLoading } = useQuery<any>({
    queryKey: ['/api/co-reading/sessions', id],
    queryFn: async () => {
      const data = await fetchCoReadingSession(id);
      if (!data) setJoined(false);
      return data;
    },
    retry: false,
    refetchInterval: 10000,
  });

  // Fetch book chapters
  const { data: chapters } = useQuery<any[]>({
    queryKey: ['/api/books', session?.book_id, 'chapters'],
    queryFn: () => fetch(`/api/books/${session.book_id}/chapters`).then(r => r.json()),
    enabled: !!session?.book_id,
  });

  // Poll participants every 5s
  const { data: participants } = useQuery<any[]>({
    queryKey: ['/api/co-reading/sessions', id, 'participants'],
    queryFn: () => fetchCoReadingList(`/api/co-reading/sessions/${id}/participants`),
    enabled: !!session?.book_id,
    refetchInterval: 5000,
  });

  // Poll messages every 3s
  const { data: messages } = useQuery<any[]>({
    queryKey: ['/api/co-reading/sessions', id, 'messages'],
    queryFn: () => fetchCoReadingList(`/api/co-reading/sessions/${id}/messages`),
    enabled: !!session?.book_id,
    refetchInterval: 3000,
  });

  // Auto-scroll chat to bottom when new messages arrive
  useEffect(() => {
    if (!messages) return;
    if (messages.length > lastMessageCount.current) {
      lastMessageCount.current = messages.length;
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Join session on mount
  useEffect(() => {
    if (!id || !session?.book_id || hasJoined.current) return;
    hasJoined.current = true;
    apiRequest('POST', `/api/co-reading/sessions/${id}/join`)
      .then(() => setJoined(true))
      .catch(() => { hasJoined.current = false; });
  }, [id, session?.book_id]);

  // Membership survives reloads and navigation. Only the explicit Leave action
  // removes it; unload cannot distinguish leaving from refreshing the page.

  // Update position when chapter changes
  const positionMutation = useMutation({
    mutationFn: (chapter: number) =>
      apiRequest('POST', `/api/co-reading/sessions/${id}/position`, { chapter }),
  });

  const handleChapterChange = (newChapter: number) => {
    setCurrentChapter(newChapter);
    positionMutation.mutate(newChapter);
    queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions', id, 'participants'] });
  };

  // Send chat message
  const sendMutation = useMutation({
    mutationFn: (message: string) =>
      apiRequest('POST', `/api/co-reading/sessions/${id}/messages`, { message }),
    onSuccess: () => {
      setChatInput("");
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions', id, 'messages'] });
    },
  });

  const handleSend = () => {
    if (!chatInput.trim()) return;
    sendMutation.mutate(chatInput.trim());
  };

  // Leave session
  const leaveMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/co-reading/sessions/${id}/leave`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions'] });
      navigate('/co-reading');
    },
  });

  // End session (host only)
  const endMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/co-reading/sessions/${id}/end`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions'] });
      navigate('/co-reading');
    },
  });

  const copyInvite = () => {
    if (session?.invite_code) {
      navigator.clipboard.writeText(session.invite_code);
      toast({ title: 'Invite code copied!', description: `Share code: ${session.invite_code}` });
    }
  };

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="h-10 w-10 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading session…</p>
        </div>
      </div>
    );
  }

  if (!session || !session.book_id) {
    return (
      <div className="flex items-center justify-center h-screen flex-col gap-4">
        <Radio className="h-12 w-12 text-muted-foreground opacity-40" />
        <p className="text-muted-foreground">Session not found or has ended.</p>
        <Button variant="outline" onClick={() => navigate('/co-reading')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Co-Reading
        </Button>
      </div>
    );
  }

  const chapterList = chapters || [];
  const currentChapterData = chapterList.find((c: any) => c.chapterNumber === currentChapter || c.chapter_number === currentChapter);
  const isHost = user?.id === session.host_user_id;
  const totalChapters = chapterList.length || session.current_chapter || 1;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* ── Header ────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b bg-background/95 backdrop-blur shrink-0">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          onClick={() => navigate('/co-reading')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shrink-0" />
          <h1 className="font-semibold text-sm truncate">
            {session.title || session.book_title}
          </h1>
          {session.title && (
            <span className="text-xs text-muted-foreground truncate hidden sm:block">
              — {session.book_title}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className="font-mono text-xs hidden sm:flex items-center gap-1.5">
            <Radio className="h-3 w-3 text-green-500" />
            {session.invite_code}
          </Badge>
          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={copyInvite} title="Copy invite code">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={() => setSidebarOpen(o => !o)}
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          >
            {sidebarOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </Button>
          {isHost ? (
            <Button
              size="sm"
              variant="destructive"
              className="h-8 gap-1.5 text-xs"
              onClick={() => endMutation.mutate()}
              disabled={endMutation.isPending}
            >
              <X className="h-3.5 w-3.5" />
              End
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs"
              onClick={() => leaveMutation.mutate()}
              disabled={leaveMutation.isPending}
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </Button>
          )}
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="flex flex-1 min-h-0">
        {/* Reader panel */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Chapter nav */}
          <div className="flex items-center gap-2 px-4 py-2 border-b bg-muted/30 shrink-0">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              disabled={currentChapter <= 1}
              onClick={() => handleChapterChange(Math.max(1, currentChapter - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <span className="text-sm text-muted-foreground flex-1 text-center">
              {currentChapterData ? (
                <span className="font-medium text-foreground">{currentChapterData.title || `Chapter ${currentChapter}`}</span>
              ) : (
                `Chapter ${currentChapter}`
              )}
              {totalChapters > 0 && (
                <span className="ml-2 text-xs">({currentChapter} / {totalChapters})</span>
              )}
            </span>

            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              disabled={currentChapter >= totalChapters}
              onClick={() => handleChapterChange(Math.min(totalChapters, currentChapter + 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Chapter content */}
          <ScrollArea className="flex-1 px-6 sm:px-12 lg:px-20 py-8">
            <div className="max-w-2xl mx-auto">
              {currentChapterData ? (
                <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed text-base">
                  <div
                    dangerouslySetInnerHTML={{ __html: currentChapterData.content || '' }}
                    className="[&>p]:mb-5 [&>p]:leading-relaxed [&>h1]:text-2xl [&>h1]:font-serif [&>h2]:text-xl [&>h2]:font-serif"
                  />
                </div>
              ) : chapters === undefined ? (
                <div className="space-y-3 animate-pulse">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className={`h-4 bg-muted rounded ${i % 7 === 6 ? 'w-3/4' : 'w-full'}`} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                  <p className="text-muted-foreground">No content available for this chapter.</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* ── Sidebar ─────────────────────────────────────────── */}
        {sidebarOpen && (
          <div className="w-72 xl:w-80 border-l flex flex-col shrink-0 bg-background">
            {/* Who's reading */}
            <div className="p-3 border-b">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-2">
                <Users className="h-3.5 w-3.5" />
                Reading Now ({participants?.length || 0})
              </h3>
              <div className="space-y-2">
                {(participants || []).map((p: any) => {
                  const isMe = p.user_id === user?.id;
                  const isSessionHost = p.user_id === session.host_user_id;
                  return (
                    <div key={p.id} className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 ${isMe ? 'bg-blue-50 dark:bg-blue-950/30' : ''}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isMe ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground'}`}>
                        {getInitials(p)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-medium truncate">{displayName(p)}{isMe ? ' (you)' : ''}</span>
                          {isSessionHost && <Crown className="h-3 w-3 text-amber-500 shrink-0" />}
                        </div>
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-2.5 w-2.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Chapter {p.current_chapter || 1}</span>
                          {p.current_chapter !== currentChapter && (
                            <span className="text-xs text-amber-600 ml-1">
                              {p.current_chapter > currentChapter ? `+${p.current_chapter - currentChapter}` : `${p.current_chapter - currentChapter}`}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat */}
            <div className="flex-1 flex flex-col min-h-0">
              <div className="px-3 py-2 border-b">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Chat
                </h3>
              </div>

              <ScrollArea className="flex-1 p-3">
                <div className="space-y-2">
                  {(messages || []).map((m: any) => {
                    const isMe = m.user_id === user?.id;
                    const isSystem = m.message_type === 'system';

                    if (isSystem) {
                      return (
                        <div key={m.id} className="text-center">
                          <span className="text-xs text-muted-foreground italic">
                            {displayName(m)} {m.message}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div key={m.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${isMe ? 'bg-blue-600 text-white' : 'bg-muted text-muted-foreground'}`}>
                          {getInitials(m)}
                        </div>
                        <div className={`flex flex-col max-w-[80%] ${isMe ? 'items-end' : ''}`}>
                          <span className="text-xs text-muted-foreground mb-0.5">
                            {!isMe && <span className="font-medium text-foreground">{displayName(m)} · </span>}
                            {formatTime(m.created_at)}
                          </span>
                          <div className={`rounded-2xl px-3 py-1.5 text-sm ${isMe ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-muted rounded-tl-sm'}`}>
                            {m.message}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={chatBottomRef} />
                </div>
              </ScrollArea>

              {/* Chat input */}
              <div className="p-2 border-t">
                <form
                  className="flex gap-1.5"
                  onSubmit={e => { e.preventDefault(); handleSend(); }}
                >
                  <Input
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Say something…"
                    className="text-sm h-8"
                    disabled={sendMutation.isPending}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-8 w-8 shrink-0 bg-blue-600 hover:bg-blue-700 text-white"
                    disabled={!chatInput.trim() || sendMutation.isPending}
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
