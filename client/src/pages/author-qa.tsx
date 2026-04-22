import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import {
  MessageSquare, Plus, Calendar, Users, Clock,
  ChevronRight, ThumbsUp, CheckCircle, BookOpen,
  Mic, Star, Send, X, Video
} from "lucide-react";

function meetingUrlFor(session: any): string | null {
  if (!session?.roomId) return null;
  // Jitsi Meet provides free, anonymous, password-less rooms — no API key required.
  return `https://meet.jit.si/${encodeURIComponent(session.roomId)}`;
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: string }> = {
    scheduled: { label: "Upcoming", variant: "bg-blue-100 text-blue-700" },
    live: { label: "Live Now", variant: "bg-green-100 text-green-700" },
    ended: { label: "Ended", variant: "bg-gray-100 text-gray-600" },
    cancelled: { label: "Cancelled", variant: "bg-red-100 text-red-700" },
  };
  const info = map[status] || { label: status, variant: "bg-gray-100 text-gray-600" };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${info.variant}`}>{info.label}</span>;
}

function SessionCard({ session, onOpen }: { session: any; onOpen: (s: any) => void }) {
  const date = new Date(session.scheduledTime);
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onOpen(session)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0 pr-3">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-2">{session.title}</h3>
            {session.book && (
              <p className="text-xs text-gray-500 mt-0.5">
                <BookOpen className="w-3 h-3 inline mr-1" />{session.book.title}
              </p>
            )}
          </div>
          <StatusBadge status={session.status} />
        </div>
        {session.description && (
          <p className="text-xs text-gray-500 line-clamp-2 mb-2">{session.description}</p>
        )}
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span><Calendar className="w-3 h-3 inline mr-0.5" />{date.toLocaleDateString()}</span>
          <span><Clock className="w-3 h-3 inline mr-0.5" />{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
          <span><Users className="w-3 h-3 inline mr-0.5" />{session.participantCount || 0}</span>
        </div>
        {session.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {session.tags.slice(0, 3).map((tag: string) => (
              <span key={tag} className="text-xs bg-gray-100 dark:bg-gray-800 rounded px-1.5 py-0.5">{tag}</span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function QuestionItem({ q, isAuthor, onAnswer }: { q: any; isAuthor: boolean; onAnswer: (id: number, answer: string) => void }) {
  const [answering, setAnswering] = useState(false);
  const [answerText, setAnswerText] = useState("");
  return (
    <div className={`rounded-lg border p-3 ${q.status === "answered" ? "bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800" : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700"}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{q.question}</p>
          <p className="text-xs text-gray-500 mt-0.5">Asked by {q.displayName}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-gray-400"><ThumbsUp className="w-3 h-3 inline mr-0.5" />{q.upvotes || 0}</span>
          {q.status === "answered" && <CheckCircle className="w-4 h-4 text-green-500" />}
        </div>
      </div>
      {q.answerContent && (
        <div className="mt-2 pl-3 border-l-2 border-green-400">
          <p className="text-sm text-gray-700 dark:text-gray-300">{q.answerContent}</p>
          <p className="text-xs text-gray-400 mt-0.5">Author's answer</p>
        </div>
      )}
      {isAuthor && q.status === "pending" && !answering && (
        <Button size="sm" variant="outline" className="mt-2 h-7 text-xs" onClick={() => setAnswering(true)}>
          Answer
        </Button>
      )}
      {answering && (
        <div className="mt-2 space-y-2">
          <Textarea
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            placeholder="Your answer…"
            className="min-h-20 text-sm"
          />
          <div className="flex gap-2">
            <Button size="sm" className="h-7 text-xs" onClick={() => { onAnswer(q.id, answerText); setAnswering(false); setAnswerText(""); }}>
              <Send className="w-3 h-3 mr-1" /> Post Answer
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setAnswering(false)}>
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuthorQA() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState<any>(null);
  const [newQuestion, setNewQuestion] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "", description: "", scheduledTime: "", duration: "60",
    maxParticipants: "100", isPublic: "true", bookId: ""
  });

  const { data: sessions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/qa-sessions"],
    queryFn: async () => {
      const res = await fetch("/api/qa-sessions?isPublic=true&limit=20");
      if (!res.ok) throw new Error("Failed to load sessions");
      const data = await res.json();
      return Array.isArray(data) ? data : data.sessions || [];
    },
  });

  const { data: questions = [] } = useQuery<any[]>({
    queryKey: ["/api/qa-sessions", selectedSession?.id, "questions"],
    queryFn: async () => {
      if (!selectedSession) return [];
      const res = await fetch(`/api/qa-sessions/${selectedSession.id}/questions`);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : data.questions || [];
    },
    enabled: !!selectedSession,
  });

  const { data: myBooks = [] } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
    enabled: !!user,
  });

  const createSession = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/qa-sessions", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qa-sessions"] });
      setCreateOpen(false);
      toast({ title: "Q&A session created!" });
    },
    onError: () => toast({ title: "Failed to create session", variant: "destructive" }),
  });

  const submitQuestion = useMutation({
    mutationFn: (data: any) => apiRequest("POST", `/api/qa-sessions/${selectedSession?.id}/questions`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qa-sessions", selectedSession?.id, "questions"] });
      setNewQuestion("");
      toast({ title: "Question submitted!" });
    },
    onError: () => toast({ title: "Failed to submit question", variant: "destructive" }),
  });

  const answerQuestion = useMutation({
    mutationFn: ({ questionId, answer }: { questionId: number; answer: string }) =>
      apiRequest("PATCH", `/api/qa-sessions/${selectedSession?.id}/questions/${questionId}`, { answerContent: answer, status: "answered" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qa-sessions", selectedSession?.id, "questions"] });
      toast({ title: "Answer posted!" });
    },
  });

  const handleCreateSubmit = () => {
    if (!createForm.title || !createForm.scheduledTime) {
      toast({ title: "Title and date/time are required", variant: "destructive" });
      return;
    }
    createSession.mutate({
      ...createForm,
      duration: parseInt(createForm.duration),
      maxParticipants: parseInt(createForm.maxParticipants),
      isPublic: createForm.isPublic === "true",
      bookId: createForm.bookId ? parseInt(createForm.bookId) : undefined,
    });
  };

  const isAuthorOfSession = (session: any) => user && session.authorId === (user as any).id;

  const upcomingSessions = sessions.filter((s: any) => s.status === "scheduled" || s.status === "live");
  const pastSessions = sessions.filter((s: any) => s.status === "ended");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-purple-600" /> Author Q&A
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Live Q&A sessions between authors and readers</p>
        </div>
        {user && (
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-4 h-4 mr-1.5" /> Host a Session</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Q&A Session</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs">Session Title *</Label>
                  <Input
                    value={createForm.title}
                    onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                    placeholder="e.g. Ask Me Anything about 'The Last Chapter'"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Description</Label>
                  <Textarea
                    value={createForm.description}
                    onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                    placeholder="What will you be discussing?"
                    className="mt-1 min-h-20"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Date & Time *</Label>
                    <Input
                      type="datetime-local"
                      value={createForm.scheduledTime}
                      onChange={(e) => setCreateForm({ ...createForm, scheduledTime: e.target.value })}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Duration (minutes)</Label>
                    <Select value={createForm.duration} onValueChange={(v) => setCreateForm({ ...createForm, duration: v })}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 min</SelectItem>
                        <SelectItem value="60">60 min</SelectItem>
                        <SelectItem value="90">90 min</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {myBooks.length > 0 && (
                  <div>
                    <Label className="text-xs">Related Book (optional)</Label>
                    <Select value={createForm.bookId} onValueChange={(v) => setCreateForm({ ...createForm, bookId: v })}>
                      <SelectTrigger className="mt-1"><SelectValue placeholder="Select a book" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">No specific book</SelectItem>
                        {myBooks.map((b: any) => (
                          <SelectItem key={b.id} value={String(b.id)}>{b.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <Button onClick={handleCreateSubmit} className="w-full" disabled={createSession.isPending}>
                  {createSession.isPending ? "Creating…" : "Create Session"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Session list */}
        <div className="lg:col-span-1">
          <Tabs defaultValue="upcoming">
            <TabsList className="w-full mb-4">
              <TabsTrigger value="upcoming" className="flex-1">Upcoming</TabsTrigger>
              <TabsTrigger value="past" className="flex-1">Past</TabsTrigger>
            </TabsList>
            <TabsContent value="upcoming">
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />)}
                </div>
              ) : upcomingSessions.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center">
                    <Mic className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No upcoming sessions</p>
                    {user && (
                      <Button size="sm" variant="outline" className="mt-3" onClick={() => setCreateOpen(true)}>
                        Host one
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-2">
                  {upcomingSessions.map((s: any) => (
                    <SessionCard key={s.id} session={s} onOpen={setSelectedSession} />
                  ))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="past">
              {pastSessions.length === 0 ? (
                <Card><CardContent className="p-6 text-center text-sm text-gray-500">No past sessions yet</CardContent></Card>
              ) : (
                <div className="space-y-2">
                  {pastSessions.map((s: any) => (
                    <SessionCard key={s.id} session={s} onOpen={setSelectedSession} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Session detail / Q&A panel */}
        <div className="lg:col-span-2">
          {!selectedSession ? (
            <Card className="h-full flex items-center justify-center">
              <CardContent className="text-center p-8">
                <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <h3 className="text-base font-medium text-gray-700 dark:text-gray-300 mb-1">Select a session</h3>
                <p className="text-sm text-gray-500">Click a session to view questions and participate</p>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{selectedSession.title}</CardTitle>
                    {selectedSession.description && (
                      <p className="text-xs text-gray-500 mt-1">{selectedSession.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedSession.status} />
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => setSelectedSession(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {/* Join Meeting */}
                {(() => {
                  const meetingUrl = meetingUrlFor(selectedSession);
                  if (!meetingUrl || selectedSession.status === "ended" || selectedSession.status === "cancelled") return null;
                  return (
                    <div className="mb-4 flex items-center justify-between p-3 rounded-lg border border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                          {selectedSession.status === "live" ? "This session is live" : "Meeting room ready"}
                        </p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 truncate">
                          Audio + video room hosted on Jitsi Meet — no account required.
                        </p>
                      </div>
                      <Button asChild size="sm" className="shrink-0">
                        <a href={meetingUrl} target="_blank" rel="noopener noreferrer">
                          <Video className="w-4 h-4 mr-1" /> Join Meeting
                        </a>
                      </Button>
                    </div>
                  );
                })()}

                {/* Ask a question */}
                {user && (selectedSession.status === "scheduled" || selectedSession.status === "live") && (
                  <div className="flex gap-2 mb-4">
                    <Input
                      value={newQuestion}
                      onChange={(e) => setNewQuestion(e.target.value)}
                      placeholder="Ask the author a question…"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newQuestion.trim()) {
                          submitQuestion.mutate({
                            question: newQuestion.trim(),
                            displayName: (user as any).firstName || (user as any).first_name || user.email?.split("@")[0] || "Reader",
                          });
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (!newQuestion.trim()) return;
                        submitQuestion.mutate({
                          question: newQuestion.trim(),
                          displayName: (user as any).firstName || (user as any).first_name || user.email?.split("@")[0] || "Reader",
                        });
                      }}
                      disabled={!newQuestion.trim() || submitQuestion.isPending}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {/* Questions list */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {questions.length === 0 ? (
                    <div className="text-center py-6 text-sm text-gray-500">
                      No questions yet. Be the first to ask!
                    </div>
                  ) : (
                    questions.map((q: any) => (
                      <QuestionItem
                        key={q.id}
                        q={q}
                        isAuthor={!!isAuthorOfSession(selectedSession)}
                        onAnswer={(id, answer) => answerQuestion.mutate({ questionId: id, answer })}
                      />
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
