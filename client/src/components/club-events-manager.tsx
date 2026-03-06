import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket, useWebSocketChannel } from "@/hooks/useWebSocket";
import {
  Calendar,
  Plus,
  Users,
  Clock,
  Video,
  BookOpen,
  MessageSquare,
  Award,
  Star,
  CheckCircle,
  XCircle,
  HelpCircle,
  Wifi,
  WifiOff,
  Bell,
  BellRing,
  ChevronDown,
  ChevronUp,
  Zap
} from "lucide-react";

interface ClubEvent {
  id: number;
  title: string;
  description?: string;
  eventType: string;
  scheduledAt: string;
  duration: number;
  maxAttendees?: number;
  meetingUrl?: string;
  status: string;
  creatorId: string;
  attendeeCount: number;
  userRsvpStatus?: string | null;
  creatorFirstName?: string;
  creatorLastName?: string;
}

interface Attendee {
  userId: string;
  name: string;
  avatarInitials: string;
  profileImageUrl: string | null;
  rsvpStatus: string;
}

interface ClubEventsManagerProps {
  clubId: number;
  userRole?: string;
  isUserMember: boolean;
}

const eventTypes = [
  { value: "all", label: "All Events", icon: Calendar },
  { value: "discussion", label: "Discussion Sessions", icon: MessageSquare },
  { value: "reading_marathon", label: "Reading Marathons", icon: BookOpen },
  { value: "author_qa", label: "Author Q&As", icon: Star },
  { value: "book_review", label: "Book Reviews", icon: Award }
];

const getEventTypeIcon = (type: string) => {
  const et = eventTypes.find(t => t.value === type);
  return et ? et.icon : Calendar;
};

const formatEventDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
    time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
};

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number } | null>(null);

  const update = useCallback(() => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) { setTimeLeft(null); return; }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    setTimeLeft({ days, hours, minutes, seconds });
  }, [targetDate]);

  useEffect(() => {
    update();
    const msUntil = new Date(targetDate).getTime() - Date.now();
    // Tick every second if within 24 hours, else every minute
    const interval = setInterval(update, msUntil < 86400000 ? 1000 : 60000);
    return () => clearInterval(interval);
  }, [update, targetDate]);

  return timeLeft;
}

function CountdownDisplay({ scheduledAt }: { scheduledAt: string }) {
  const countdown = useCountdown(scheduledAt);
  if (!countdown) return null;

  const msUntil = new Date(scheduledAt).getTime() - Date.now();
  const isStartingSoon = msUntil < 3600000; // < 1 hour
  const isToday = msUntil < 86400000;

  if (isStartingSoon) {
    return (
      <div className="flex items-center gap-2 mb-3">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        </span>
        <span className="text-sm font-semibold text-red-500">
          Starting in {countdown.hours > 0 ? `${countdown.hours}h ` : ''}{countdown.minutes}m {countdown.seconds}s
        </span>
        <Badge className="bg-red-500 text-white text-xs animate-pulse">Starting Soon!</Badge>
      </div>
    );
  }

  if (isToday) {
    return (
      <div className="flex items-center gap-2 mb-3 text-sm font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-1.5 w-fit">
        <Zap className="h-3.5 w-3.5" />
        <span>
          {countdown.hours}h {countdown.minutes}m {countdown.seconds}s until event
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 mb-3 text-sm font-medium text-primary bg-primary/5 rounded-lg px-3 py-1.5 w-fit">
      <Clock className="h-3.5 w-3.5" />
      <span>
        {countdown.days > 0 && `${countdown.days}d `}
        {countdown.hours > 0 && `${countdown.hours}h `}
        {countdown.minutes}m away
      </span>
    </div>
  );
}

function AttendeesPanel({ eventId, attendeeCount }: { eventId: number; attendeeCount: number }) {
  const [open, setOpen] = useState(false);

  const { data: attendees = [], isLoading } = useQuery<Attendee[]>({
    queryKey: ['/api/book-clubs/events', eventId, 'attendees'],
    queryFn: () => fetch(`/api/book-clubs/events/${eventId}/attendees`, { credentials: 'include' }).then(r => r.json()),
    enabled: open,
  });

  if (attendeeCount === 0) {
    return (
      <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
        <Users className="h-3 w-3" /> Be the first to RSVP!
      </p>
    );
  }

  return (
    <div className="mt-3">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
      >
        <Users className="h-4 w-4" />
        <span className="font-medium">{attendeeCount} attending</span>
        {open ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      </button>

      {open && (
        <div className="mt-2 p-3 rounded-lg bg-muted/30 border border-border/50">
          {isLoading ? (
            <div className="flex gap-1.5">
              {[...Array(Math.min(attendeeCount, 5))].map((_, i) => (
                <div key={i} className="h-8 w-8 rounded-full bg-muted animate-pulse" />
              ))}
            </div>
          ) : attendees.length === 0 ? (
            <p className="text-xs text-muted-foreground">Loading attendees...</p>
          ) : (
            <TooltipProvider>
              <div className="flex items-center gap-1.5 flex-wrap">
                {attendees.slice(0, 8).map(a => (
                  <Tooltip key={a.userId}>
                    <TooltipTrigger asChild>
                      <Avatar className="h-8 w-8 cursor-default ring-2 ring-background">
                        {a.profileImageUrl && <AvatarImage src={a.profileImageUrl} alt={a.name} />}
                        <AvatarFallback className={`text-xs font-semibold ${a.rsvpStatus === 'maybe' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' : 'bg-primary/10 text-primary'}`}>
                          {a.avatarInitials}
                        </AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <p className="font-medium">{a.name}</p>
                      <p className="text-muted-foreground capitalize">{a.rsvpStatus === 'not_attending' ? "Can't attend" : a.rsvpStatus}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
                {attendees.length > 8 && (
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground ring-2 ring-background">
                    +{attendees.length - 8}
                  </div>
                )}
              </div>
            </TooltipProvider>
          )}
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  clubId,
  onRsvp,
  rsvpPending,
}: {
  event: ClubEvent;
  clubId: number;
  onRsvp: (id: number, status: string) => void;
  rsvpPending: boolean;
}) {
  const { date, time } = formatEventDate(event.scheduledAt);
  const EventIcon = getEventTypeIcon(event.eventType);
  const isUpcoming = new Date(event.scheduledAt) > new Date();
  const capacityPct = event.maxAttendees ? Math.min(100, Math.round((event.attendeeCount / event.maxAttendees) * 100)) : null;
  const isFull = capacityPct !== null && capacityPct >= 100;
  const currentStatus = event.userRsvpStatus;

  return (
    <Card className={`transition-all hover:shadow-md ${new Date(event.scheduledAt).getTime() - Date.now() < 3600000 && isUpcoming ? 'ring-2 ring-red-400/40' : ''}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {/* Left: event type icon in colored circle */}
          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
            <EventIcon className="h-5 w-5 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            {/* Title + badge */}
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-base font-semibold leading-tight">{event.title}</h3>
              <Badge variant={
                event.eventType === 'author_qa' ? 'default' :
                event.eventType === 'reading_marathon' ? 'secondary' : 'outline'
              } className="text-xs shrink-0 mt-0.5">
                {event.eventType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Badge>
            </div>

            {/* Date/time/duration row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground mb-2">
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {date} at {time}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {event.duration} min
              </span>
            </div>

            {/* Countdown — only for upcoming events */}
            {isUpcoming && <CountdownDisplay scheduledAt={event.scheduledAt} />}

            {/* Description */}
            {event.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{event.description}</p>
            )}

            {/* Meeting link */}
            {event.meetingUrl && isUpcoming && (
              <a
                href={event.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline mb-3"
              >
                <Video className="h-4 w-4" />
                Join Meeting
              </a>
            )}

            {/* Capacity bar */}
            {capacityPct !== null && (
              <div className="mb-3">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>{event.attendeeCount} / {event.maxAttendees} spots filled</span>
                  {isFull && <span className="text-red-500 font-medium">Full</span>}
                </div>
                <Progress
                  value={capacityPct}
                  className={`h-1.5 ${capacityPct > 80 ? '[&>div]:bg-red-500' : capacityPct > 50 ? '[&>div]:bg-amber-500' : '[&>div]:bg-green-500'}`}
                />
              </div>
            )}

            {/* Who's attending */}
            <AttendeesPanel eventId={event.id} attendeeCount={event.attendeeCount} />
          </div>

          {/* RSVP buttons — right column for upcoming events */}
          {isUpcoming && (
            <div className="flex flex-col gap-2 shrink-0 ml-2">
              <Button
                size="sm"
                variant={currentStatus === 'attending' ? 'default' : 'outline'}
                onClick={() => onRsvp(event.id, 'attending')}
                disabled={rsvpPending || isFull}
                className="flex items-center gap-1 w-28"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                {currentStatus === 'attending' ? 'Attending ✓' : 'Attending'}
              </Button>
              <Button
                size="sm"
                variant={currentStatus === 'maybe' ? 'secondary' : 'outline'}
                onClick={() => onRsvp(event.id, 'maybe')}
                disabled={rsvpPending}
                className="flex items-center gap-1 w-28"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                {currentStatus === 'maybe' ? 'Maybe ✓' : 'Maybe'}
              </Button>
              <Button
                size="sm"
                variant={currentStatus === 'not_attending' ? 'destructive' : 'outline'}
                onClick={() => onRsvp(event.id, 'not_attending')}
                disabled={rsvpPending}
                className="flex items-center gap-1 w-28"
              >
                <XCircle className="h-3.5 w-3.5" />
                Can't Attend
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ClubEventsManager({ clubId, userRole, isUserMember }: ClubEventsManagerProps) {
  const [showUpcomingOnly, setShowUpcomingOnly] = useState(true);
  const [selectedEventType, setSelectedEventType] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    eventType: "discussion",
    scheduledAt: "",
    duration: 60,
    maxAttendees: "",
    meetingUrl: ""
  });
  const [liveEventNotifications, setLiveEventNotifications] = useState<{ eventId: number; type: string; message: string }[]>([]);
  const [upcomingEventReminders, setUpcomingEventReminders] = useState<ClubEvent[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isConnected } = useWebSocket();

  useWebSocketChannel(
    `book_club_${clubId}_events`,
    'book_club_activity',
    (data: any) => {
      if (data.type === 'new_event') {
        toast({ title: "New Event Scheduled", description: `${data.event.title} has been scheduled`, duration: 5000 });
        queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'events'] });
      } else if (data.type === 'event_rsvp') {
        queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'events'] });
        if (data.userName) {
          toast({ title: "RSVP Update", description: `${data.userName} RSVP'd to "${data.eventTitle}"`, duration: 3000 });
        }
      } else if (data.type === 'event_reminder') {
        const event = data.event;
        setUpcomingEventReminders(prev => {
          if (prev.find(e => e.id === event.id)) return prev;
          return [event, ...prev].slice(0, 3);
        });
        toast({ title: "Event Reminder", description: `"${event.title}" starts in ${data.timeUntil}`, duration: 8000 });
      } else if (data.type === 'event_starting') {
        toast({ title: "Event Starting Now!", description: `"${data.eventTitle}" is beginning. Join now!`, duration: 10000 });
        setLiveEventNotifications(prev => [
          { eventId: data.eventId, type: 'starting', message: `${data.eventTitle} is starting now` },
          ...prev.slice(0, 4)
        ]);
      }
    },
    isUserMember && isConnected
  );

  useEffect(() => {
    const cleanup = setInterval(() => {
      setUpcomingEventReminders(prev => prev.filter(e => new Date(e.scheduledAt) > new Date()));
      setLiveEventNotifications(prev => prev.slice(0, 3));
    }, 60000);
    return () => clearInterval(cleanup);
  }, []);

  const { data: events = [], isLoading } = useQuery<ClubEvent[]>({
    queryKey: ['/api/book-clubs', clubId, 'events', { upcoming: showUpcomingOnly, type: selectedEventType }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (showUpcomingOnly) params.set('upcoming', 'true');
      if (selectedEventType !== 'all') params.set('eventType', selectedEventType);
      const response = await fetch(`/api/book-clubs/${clubId}/events?${params}`, { credentials: 'include' });
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    },
    enabled: isUserMember
  });

  const createEventMutation = useMutation({
    mutationFn: async (eventData: any) => {
      const response = await fetch(`/api/book-clubs/${clubId}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...eventData,
          scheduledAt: new Date(eventData.scheduledAt).toISOString(),
          maxAttendees: eventData.maxAttendees ? parseInt(eventData.maxAttendees) : null
        }),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to create event');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Event Created", description: "Your event has been scheduled successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'events'] });
      setIsCreateDialogOpen(false);
      setNewEvent({ title: "", description: "", eventType: "discussion", scheduledAt: "", duration: 60, maxAttendees: "", meetingUrl: "" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    }
  });

  const rsvpMutation = useMutation({
    mutationFn: async ({ eventId, status }: { eventId: number; status: string }) => {
      const response = await fetch(`/api/book-clubs/${clubId}/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to update RSVP');
      return response.json();
    },
    onSuccess: (_, vars) => {
      const label = vars.status === 'attending' ? "You're attending!" : vars.status === 'maybe' ? "Marked as maybe" : "RSVP updated";
      toast({ title: label });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'events'] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update RSVP", variant: "destructive" });
    }
  });

  const handleCreateEvent = () => {
    if (!newEvent.title.trim() || !newEvent.scheduledAt) {
      toast({ title: "Missing Information", description: "Please fill in title and date/time", variant: "destructive" });
      return;
    }
    createEventMutation.mutate(newEvent);
  };

  const canCreateEvents = userRole === 'admin' || userRole === 'moderator';

  if (!isUserMember) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Join to Access Events</h3>
          <p className="text-muted-foreground">Join this book club to participate in events and virtual discussions.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Club Events
                {isConnected ? (
                  <Wifi className="h-4 w-4 text-green-500" title="Live event updates enabled" />
                ) : (
                  <WifiOff className="h-4 w-4 text-gray-400" title="Offline" />
                )}
                {liveEventNotifications.length > 0 && (
                  <BellRing className="h-4 w-4 text-orange-500" />
                )}
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                <span>Virtual discussions, reading marathons, and special events</span>
                {upcomingEventReminders.length > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    <Bell className="h-3 w-3 mr-1" />
                    {upcomingEventReminders.length} upcoming
                  </Badge>
                )}
              </div>
            </div>
            {canCreateEvents && (
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create New Event</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-4">
                    <div>
                      <Label htmlFor="event-title">Event Title</Label>
                      <Input
                        id="event-title"
                        placeholder="What's the event about?"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="event-type">Event Type</Label>
                      <Select value={newEvent.eventType} onValueChange={(value) => setNewEvent({ ...newEvent, eventType: value })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="discussion">Discussion Session</SelectItem>
                          <SelectItem value="reading_marathon">Reading Marathon</SelectItem>
                          <SelectItem value="author_qa">Author Q&A</SelectItem>
                          <SelectItem value="book_review">Book Review</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="scheduled-at">Date & Time</Label>
                        <Input
                          id="scheduled-at"
                          type="datetime-local"
                          value={newEvent.scheduledAt}
                          onChange={(e) => setNewEvent({ ...newEvent, scheduledAt: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={newEvent.duration}
                          onChange={(e) => setNewEvent({ ...newEvent, duration: parseInt(e.target.value) || 60 })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="max-attendees">Max Attendees (optional)</Label>
                      <Input
                        id="max-attendees"
                        type="number"
                        placeholder="Leave empty for unlimited"
                        value={newEvent.maxAttendees}
                        onChange={(e) => setNewEvent({ ...newEvent, maxAttendees: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="meeting-url">Meeting URL (optional)</Label>
                      <Input
                        id="meeting-url"
                        placeholder="Zoom, Google Meet, or other video link"
                        value={newEvent.meetingUrl}
                        onChange={(e) => setNewEvent({ ...newEvent, meetingUrl: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe what the event will cover..."
                        value={newEvent.description}
                        onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancel</Button>
                      <Button onClick={handleCreateEvent} disabled={createEventMutation.isPending}>
                        {createEventMutation.isPending ? "Creating..." : "Create Event"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-2">
            <div className="flex gap-2">
              <Button variant={showUpcomingOnly ? "default" : "outline"} size="sm" onClick={() => setShowUpcomingOnly(true)}>Upcoming</Button>
              <Button variant={!showUpcomingOnly ? "default" : "outline"} size="sm" onClick={() => setShowUpcomingOnly(false)}>All Events</Button>
            </div>
            <Select value={selectedEventType} onValueChange={setSelectedEventType}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {eventTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Events list */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
            <p className="text-muted-foreground mt-2">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Events Scheduled</h3>
              <p className="text-muted-foreground mb-4">
                {canCreateEvents
                  ? "Create the first event for your club members!"
                  : "No events are scheduled yet. Check back later!"}
              </p>
            </CardContent>
          </Card>
        ) : (
          events.map(event => (
            <EventCard
              key={event.id}
              event={event}
              clubId={clubId}
              onRsvp={(id, status) => rsvpMutation.mutate({ eventId: id, status })}
              rsvpPending={rsvpMutation.isPending}
            />
          ))
        )}
      </div>
    </div>
  );
}
