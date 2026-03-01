import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket, useWebSocketChannel } from "@/hooks/useWebSocket";
import { 
  Calendar,
  Plus,
  Users,
  Clock,
  MapPin,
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
  BellRing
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
  userRsvpStatus?: string;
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
  const eventType = eventTypes.find(t => t.value === type);
  return eventType ? eventType.icon : Calendar;
};

const formatEventDate = (dateString: string) => {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString(),
    time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
};

function useCountdown(targetDate: string) {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number } | null>(null);

  useEffect(() => {
    const update = () => {
      const diff = new Date(targetDate).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft(null); return; }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const minutes = Math.floor((diff % 3600000) / 60000);
      setTimeLeft({ days, hours, minutes });
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

function EventCard({ event, onRsvp, rsvpPending }: { event: ClubEvent; onRsvp: (id: number, status: string) => void; rsvpPending: boolean }) {
  const countdown = useCountdown(event.scheduledAt);
  const { date, time } = formatEventDate(event.scheduledAt);
  const EventIcon = getEventTypeIcon(event.eventType);
  const isUpcoming = new Date(event.scheduledAt) > new Date();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <EventIcon className="h-5 w-5 text-primary" />
              <div>
                <h3 className="text-lg font-semibold">{event.title}</h3>
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {time} ({event.duration} min)
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {event.attendeeCount} attending
                    {event.maxAttendees && ` / ${event.maxAttendees}`}
                  </span>
                </div>
              </div>
            </div>

            {/* Countdown timer for upcoming events */}
            {isUpcoming && countdown && (
              <div className="flex items-center gap-2 mb-3 text-sm font-medium text-primary bg-primary/5 rounded-lg px-3 py-1.5 w-fit">
                <Clock className="h-3.5 w-3.5" />
                {countdown.days > 0 && `${countdown.days}d `}
                {countdown.hours > 0 && `${countdown.hours}h `}
                {countdown.minutes}m until event
              </div>
            )}

            <Badge variant={
              event.eventType === 'author_qa' ? 'default' :
              event.eventType === 'reading_marathon' ? 'secondary' : 'outline'
            } className="mb-3">
              {event.eventType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Badge>

            {event.description && (
              <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                {event.description}
              </p>
            )}

            {event.meetingUrl && isUpcoming && (
              <div className="flex items-center gap-2 text-sm text-primary mb-3">
                <Video className="h-4 w-4" />
                <a href={event.meetingUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  Join Meeting
                </a>
              </div>
            )}
          </div>

          {isUpcoming && (
            <div className="flex flex-col gap-2 ml-4">
              <Button
                size="sm"
                variant={event.userRsvpStatus === 'attending' ? 'default' : 'outline'}
                onClick={() => onRsvp(event.id, 'attending')}
                disabled={rsvpPending}
                className="flex items-center gap-1"
              >
                <CheckCircle className="h-3 w-3" />
                Attending
              </Button>
              <Button
                size="sm"
                variant={event.userRsvpStatus === 'maybe' ? 'secondary' : 'outline'}
                onClick={() => onRsvp(event.id, 'maybe')}
                disabled={rsvpPending}
                className="flex items-center gap-1"
              >
                <HelpCircle className="h-3 w-3" />
                Maybe
              </Button>
              <Button
                size="sm"
                variant={event.userRsvpStatus === 'not_attending' ? 'destructive' : 'outline'}
                onClick={() => onRsvp(event.id, 'not_attending')}
                disabled={rsvpPending}
                className="flex items-center gap-1"
              >
                <XCircle className="h-3 w-3" />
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
  const [liveEvents, setLiveEvents] = useState<ClubEvent[]>([]);
  const [liveEventNotifications, setLiveEventNotifications] = useState<{eventId: number, type: string, message: string}[]>([]);
  const [upcomingEventReminders, setUpcomingEventReminders] = useState<ClubEvent[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isConnected } = useWebSocket();

  // Subscribe to real-time event updates for this book club
  useWebSocketChannel(
    `book_club_${clubId}_events`,
    'book_club_activity',
    (data: any) => {
      if (data.type === 'new_event') {
        // Add new event to the list
        setLiveEvents(prev => [data.event, ...prev]);
        toast({
          title: "New Event Scheduled",
          description: `${data.event.title} has been scheduled for ${new Date(data.event.scheduledAt).toLocaleDateString()}`,
          duration: 5000
        });
        queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'events'] });
      } else if (data.type === 'event_rsvp') {
        // Update attendee count in real-time
        setLiveEvents(prev => 
          prev.map(event => 
            event.id === data.eventId 
              ? { ...event, attendeeCount: data.newAttendeeCount }
              : event
          )
        );
        toast({
          title: "RSVP Update",
          description: `${data.userName} ${data.rsvpStatus} "${data.eventTitle}"`,
          duration: 3000
        });
      } else if (data.type === 'event_reminder') {
        // Handle event reminders
        const event = data.event;
        setUpcomingEventReminders(prev => {
          const exists = prev.find(e => e.id === event.id);
          if (!exists) {
            return [event, ...prev].slice(0, 3); // Keep only 3 most recent reminders
          }
          return prev;
        });
        
        toast({
          title: "Event Reminder",
          description: `"${event.title}" starts in ${data.timeUntil}`,
          duration: 8000,
        });
      } else if (data.type === 'event_starting') {
        // Handle event starting notifications
        toast({
          title: "Event Starting Now!",
          description: `"${data.eventTitle}" is beginning. Join now!`,
          duration: 10000,
        });
        
        // Add notification for UI display
        setLiveEventNotifications(prev => [
          { eventId: data.eventId, type: 'starting', message: `${data.eventTitle} is starting now` },
          ...prev.slice(0, 4)
        ]);
      }
    },
    isUserMember && isConnected
  );

  // Subscribe to event presence/participation updates
  useWebSocketChannel(
    `book_club_${clubId}_event_presence`,
    'event_participation',
    (data: any) => {
      if (data.type === 'member_joined_event') {
        toast({
          title: "Member Joined Event",
          description: `${data.memberName} joined "${data.eventTitle}"`,
          duration: 2000
        });
      }
    },
    isUserMember && isConnected
  );

  // Clear old reminders and notifications periodically
  useEffect(() => {
    const cleanup = setInterval(() => {
      setUpcomingEventReminders(prev => 
        prev.filter(event => new Date(event.scheduledAt) > new Date())
      );
      setLiveEventNotifications(prev => prev.slice(0, 3));
    }, 60000); // Every minute

    return () => clearInterval(cleanup);
  }, []);

  // Fetch events
  const { data: events = [], isLoading } = useQuery({
    queryKey: ['/api/book-clubs', clubId, 'events', { upcoming: showUpcomingOnly, type: selectedEventType }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (showUpcomingOnly) params.set('upcoming', 'true');
      if (selectedEventType !== 'all') params.set('eventType', selectedEventType);
      
      const response = await fetch(`/api/book-clubs/${clubId}/events?${params}`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch events');
      return response.json();
    },
    enabled: isUserMember
  });

  // Create event mutation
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
      setNewEvent({
        title: "",
        description: "",
        eventType: "discussion",
        scheduledAt: "",
        duration: 60,
        maxAttendees: "",
        meetingUrl: ""
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create event", variant: "destructive" });
    }
  });

  // RSVP mutation
  const rsvpMutation = useMutation({
    mutationFn: async ({ eventId, status }: { eventId: number, status: string }) => {
      const response = await fetch(`/api/book-clubs/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to update RSVP');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "RSVP Updated", description: "Your attendance status has been updated!" });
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

  const handleRsvp = (eventId: number, status: string) => {
    rsvpMutation.mutate({ eventId, status });
  };

  const canCreateEvents = userRole === 'admin' || userRole === 'moderator';

  if (!isUserMember) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Join to Access Events</h3>
          <p className="text-muted-foreground">
            Join this book club to participate in events and virtual discussions.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Events Header & Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Club Events
                {/* Real-time connection indicator */}
                {isConnected ? (
                  <span title="Live event updates enabled">
                    <Wifi className="h-4 w-4 text-green-500" />
                  </span>
                ) : (
                  <span title="Offline - event updates will sync when reconnected">
                    <WifiOff className="h-4 w-4 text-gray-400" />
                  </span>
                )}
                {/* Live notifications indicator */}
                {liveEventNotifications.length > 0 && (
                  <span title={`${liveEventNotifications.length} active event notifications`}>
                    <BellRing className="h-4 w-4 text-orange-500" />
                  </span>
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
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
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
                      <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                        Cancel
                      </Button>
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
          {/* Filter Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex gap-2">
              <Button
                variant={showUpcomingOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowUpcomingOnly(true)}
              >
                Upcoming
              </Button>
              <Button
                variant={!showUpcomingOnly ? "default" : "outline"}
                size="sm"
                onClick={() => setShowUpcomingOnly(false)}
              >
                All Events
              </Button>
            </div>
            <Select value={selectedEventType} onValueChange={setSelectedEventType}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {eventTypes.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Events List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Events Scheduled</h3>
              <p className="text-muted-foreground mb-4">
                {canCreateEvents 
                  ? "Create the first event for this book club!" 
                  : "Check back later for upcoming events."}
              </p>
              {canCreateEvents && (
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Event
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          events.map((event: ClubEvent) => (
            <EventCard
              key={event.id}
              event={event}
              onRsvp={handleRsvp}
              rsvpPending={rsvpMutation.isPending}
            />
          ))
        )}
      </div>
    </div>
  );
}