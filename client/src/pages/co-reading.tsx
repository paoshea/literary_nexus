import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen,
  Plus,
  Users,
  LogIn,
  Copy,
  ArrowRight,
  Radio,
  BookMarked,
  Clock,
  Sparkles
} from "lucide-react";

function getInitials(firstName: string, lastName: string) {
  return `${(firstName?.[0] || '').toUpperCase()}${(lastName?.[0] || '').toUpperCase()}` || '?';
}

function timeSince(dateStr: string) {
  const ms = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function CoReading() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [inviteCode, setInviteCode] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createBookId, setCreateBookId] = useState("");
  const [createTitle, setCreateTitle] = useState("");

  const { data: sessions, isLoading } = useQuery<{ active: any[]; mine: any[] }>({
    queryKey: ['/api/co-reading/sessions'],
  });

  const { data: myBooks } = useQuery<any[]>({
    queryKey: ['/api/books'],
  });

  const joinByCodeMutation = useMutation({
    mutationFn: (code: string) =>
      apiRequest('POST', '/api/co-reading/join', { inviteCode: code }),
    onSuccess: async (res) => {
      const session = await res.json();
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions'] });
      navigate(`/co-reading/${session.id}`);
    },
    onError: (e: any) => {
      toast({ title: 'Could not join', description: e.message || 'Invalid or expired invite code', variant: 'destructive' });
    }
  });

  const createMutation = useMutation({
    mutationFn: (data: { bookId: number; title?: string }) =>
      apiRequest('POST', '/api/co-reading/sessions', data),
    onSuccess: async (res) => {
      const session = await res.json();
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions'] });
      setCreateOpen(false);
      navigate(`/co-reading/${session.id}`);
    },
    onError: (e: any) => {
      toast({ title: 'Could not create session', description: e.message, variant: 'destructive' });
    }
  });

  const handleJoinByCode = () => {
    if (!inviteCode.trim()) return;
    joinByCodeMutation.mutate(inviteCode.trim());
  };

  const handleCreate = () => {
    if (!createBookId) {
      toast({ title: 'Select a book first', variant: 'destructive' });
      return;
    }
    createMutation.mutate({ bookId: Number(createBookId), title: createTitle || undefined });
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Invite code copied!' });
  };

  const mySessionIds = new Set((sessions?.mine || []).map((s: any) => s.id));
  const otherActive = (sessions?.active || []).filter((s: any) => !mySessionIds.has(s.id));

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Co-Reading</h1>
            <p className="text-muted-foreground text-sm">Read together with friends in a shared live session</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Join by code */}
          <div className="flex items-center gap-2">
            <Input
              placeholder="Invite code (e.g. A1B2C3D4)"
              value={inviteCode}
              onChange={e => setInviteCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleJoinByCode()}
              className="w-44 font-mono text-sm"
              maxLength={8}
            />
            <Button
              variant="outline"
              onClick={handleJoinByCode}
              disabled={!inviteCode.trim() || joinByCodeMutation.isPending}
            >
              <LogIn className="h-4 w-4 mr-1.5" />
              Join
            </Button>
          </div>

          {/* Create session */}
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 gap-2">
                <Plus className="h-4 w-4" />
                New Session
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-500" />
                  Start a Co-Reading Session
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Label>Book *</Label>
                  <Select value={createBookId} onValueChange={setCreateBookId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a book…" />
                    </SelectTrigger>
                    <SelectContent>
                      {(myBooks || []).filter((b: any) => b.status === 'published' || b.visibility === 'public').map((b: any) => (
                        <SelectItem key={b.id} value={String(b.id)}>{b.title}</SelectItem>
                      ))}
                      {(!myBooks || myBooks.length === 0) && (
                        <SelectItem value="__none" disabled>No books available</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Session name (optional)</Label>
                  <Input
                    placeholder="e.g. Sunday evening read-along"
                    value={createTitle}
                    onChange={e => setCreateTitle(e.target.value)}
                  />
                </div>
                <div className="bg-muted rounded-lg p-3 text-sm text-muted-foreground">
                  A unique invite code will be generated. Share it with friends to let them join.
                </div>
                <Button
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0"
                  onClick={handleCreate}
                  disabled={createMutation.isPending || !createBookId}
                >
                  {createMutation.isPending ? 'Creating…' : 'Start Session'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* My active sessions */}
      {sessions?.mine && sessions.mine.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <BookMarked className="h-4.5 w-4.5 text-blue-500" />
            Your Sessions
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.mine.map((s: any) => (
              <SessionCard key={s.id} session={s} isOwn onCopy={copyCode} />
            ))}
          </div>
        </section>
      )}

      {/* Community sessions */}
      <section>
        <h2 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Users className="h-4.5 w-4.5 text-purple-500" />
          Community Sessions
          {otherActive.length > 0 && (
            <Badge variant="secondary" className="ml-1">{otherActive.length} live</Badge>
          )}
        </h2>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3].map(i => (
              <div key={i} className="h-36 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : otherActive.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Radio className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground">No community sessions right now.</p>
              <p className="text-muted-foreground text-sm mt-1">Start one and invite a friend!</p>
              <Button
                className="mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Start a Session
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherActive.map((s: any) => (
              <SessionCard key={s.id} session={s} onCopy={copyCode} />
            ))}
          </div>
        )}
      </section>

      {/* Explainer */}
      <div className="mt-12 grid sm:grid-cols-3 gap-4">
        {[
          { icon: BookOpen, title: "Read Together", desc: "See where everyone is in the book in real time as you read.", color: "text-blue-500" },
          { icon: Users, title: "Live Chat", desc: "React, discuss, and share thoughts without leaving the reader.", color: "text-purple-500" },
          { icon: Copy, title: "Instant Invite", desc: "Share an 8-character code and friends join in seconds.", color: "text-green-500" },
        ].map(({ icon: Icon, title, desc, color }) => (
          <Card key={title} className="bg-muted/30">
            <CardContent className="pt-6 text-center">
              <Icon className={`h-8 w-8 mx-auto mb-3 ${color}`} />
              <p className="font-semibold mb-1">{title}</p>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SessionCard({ session: s, isOwn, onCopy }: { session: any; isOwn?: boolean; onCopy: (code: string) => void }) {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const joinMutation = useMutation({
    mutationFn: () => apiRequest('POST', `/api/co-reading/sessions/${s.id}/join`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/co-reading/sessions'] });
      navigate(`/co-reading/${s.id}`);
    },
    onError: (e: any) => toast({ title: 'Could not join', description: e.message, variant: 'destructive' })
  });

  return (
    <Card className={`group hover:shadow-md transition-shadow ${isOwn ? 'ring-2 ring-blue-500/30' : ''}`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm truncate">
              {s.title || s.book_title}
            </CardTitle>
            {s.title && (
              <p className="text-xs text-muted-foreground truncate">{s.book_title}</p>
            )}
          </div>
          <div className="flex items-center gap-1 ml-2 shrink-0">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-muted-foreground">live</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {s.participant_count || 0}/{s.max_participants || 8}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5" />
            Ch. {s.current_chapter || 1}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {timeSince(s.created_at)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <code className="text-xs bg-muted px-2 py-1 rounded font-mono tracking-wider flex-1 text-center">
            {s.invite_code}
          </code>
          <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => onCopy(s.invite_code)}>
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>

        {isOwn ? (
          <Button
            size="sm"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
            onClick={() => navigate(`/co-reading/${s.id}`)}
          >
            <ArrowRight className="h-3.5 w-3.5" />
            Open Session
          </Button>
        ) : (
          <Button
            size="sm"
            className="w-full gap-1.5"
            variant="outline"
            onClick={() => joinMutation.mutate()}
            disabled={joinMutation.isPending}
          >
            <LogIn className="h-3.5 w-3.5" />
            {joinMutation.isPending ? 'Joining…' : 'Join Session'}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
