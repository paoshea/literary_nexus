import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Clock, 
  Users, 
  Video, 
  MessageCircle,
  Award,
  Mic,
  BookOpen,
  Star,
  MapPin
} from "lucide-react";

interface VirtualEvent {
  id: number;
  title: string;
  type: "discussion" | "author_qa" | "reading_marathon" | "workshop";
  date: string;
  time: string;
  duration: number;
  attendees: number;
  maxAttendees: number;
  host: {
    name: string;
    avatar?: string;
    badge?: string;
  };
  description: string;
  club: string;
  isRegistered: boolean;
  isPremium?: boolean;
}

interface AuthorSession {
  id: number;
  authorName: string;
  authorAvatar?: string;
  bookTitle: string;
  sessionType: "qa" | "reading" | "workshop";
  date: string;
  registeredUsers: number;
  maxUsers: number;
  description: string;
  isLive?: boolean;
}

export function VirtualEvents() {
  const [activeTab, setActiveTab] = useState("upcoming");

  const upcomingEvents: VirtualEvent[] = [
    {
      id: 1,
      title: "Foundation Discussion: Psychohistory Deep Dive",
      type: "discussion",
      date: "2025-08-28",
      time: "19:00",
      duration: 90,
      attendees: 15,
      maxAttendees: 25,
      host: {
        name: "Sarah Chen",
        avatar: undefined,
        badge: "Expert Reader"
      },
      description: "Let's explore Asimov's concept of psychohistory and its implications for the Foundation series.",
      club: "Science Fiction Explorers",
      isRegistered: true
    },
    {
      id: 2,
      title: "Pride & Prejudice Reading Marathon",
      type: "reading_marathon",
      date: "2025-08-30",
      time: "14:00",
      duration: 240,
      attendees: 8,
      maxAttendees: 15,
      host: {
        name: "Emma Rodriguez",
        avatar: undefined,
        badge: "Club Moderator"
      },
      description: "Join us for a 4-hour guided reading session with discussion breaks every chapter.",
      club: "Classic Literature Circle",
      isRegistered: false
    },
    {
      id: 3,
      title: "Writing Workshop: Character Development",
      type: "workshop",
      date: "2025-09-02",
      time: "18:30",
      duration: 120,
      attendees: 12,
      maxAttendees: 20,
      host: {
        name: "Michael Torres",
        avatar: undefined,
        badge: "Published Author"
      },
      description: "Learn advanced techniques for creating compelling, multi-dimensional characters.",
      club: "Writers' Workshop",
      isRegistered: false,
      isPremium: true
    }
  ];

  const authorSessions: AuthorSession[] = [
    {
      id: 1,
      authorName: "Rebecca Martinez",
      authorAvatar: undefined,
      bookTitle: "The Digital Divide",
      sessionType: "qa",
      date: "2025-09-05",
      registeredUsers: 45,
      maxUsers: 100,
      description: "Join bestselling author Rebecca Martinez for an exclusive Q&A about her latest dystopian thriller.",
      isLive: false
    },
    {
      id: 2,
      authorName: "James Wright",
      authorAvatar: undefined,
      bookTitle: "Finding Peace in Chaos",
      sessionType: "reading",
      date: "2025-09-08",
      registeredUsers: 28,
      maxUsers: 50,
      description: "Author James Wright will read excerpts from his new self-help book and discuss mindfulness techniques.",
      isLive: false
    }
  ];

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case "discussion": return <MessageCircle className="h-4 w-4" />;
      case "author_qa": return <Mic className="h-4 w-4" />;
      case "reading_marathon": return <BookOpen className="h-4 w-4" />;
      case "workshop": return <Award className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "discussion": return "blue";
      case "author_qa": return "purple";
      case "reading_marathon": return "green";
      case "workshop": return "orange";
      default: return "gray";
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Virtual Events & Author Interactions</h2>
        <p className="text-muted-foreground">
          Live discussions, reading marathons, and exclusive author sessions
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upcoming">Upcoming Events</TabsTrigger>
          <TabsTrigger value="authors">Author Sessions</TabsTrigger>
          <TabsTrigger value="premium">Premium Features</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="space-y-4">
          <div className="grid gap-4">
            {upcomingEvents.map((event) => (
              <Card key={event.id} className={event.isPremium ? "border-orange-200 bg-orange-50/30" : ""}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="flex items-center gap-2">
                        {getEventTypeIcon(event.type)}
                        {event.title}
                        {event.isPremium && (
                          <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                            <Star className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        )}
                      </CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(event.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {event.time} ({event.duration} min)
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {event.club}
                        </div>
                      </div>
                    </div>
                    <Badge 
                      variant="outline"
                      className={`bg-${getEventTypeColor(event.type)}-50 text-${getEventTypeColor(event.type)}-700`}
                    >
                      {event.type.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">{event.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={event.host.avatar} />
                        <AvatarFallback>{event.host.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{event.host.name}</p>
                        {event.host.badge && (
                          <p className="text-xs text-muted-foreground">{event.host.badge}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-medium">{event.attendees}/{event.maxAttendees}</p>
                        <p className="text-xs text-muted-foreground">registered</p>
                      </div>
                      <Button 
                        variant={event.isRegistered ? "outline" : "default"}
                        size="sm"
                      >
                        <Video className="h-4 w-4 mr-2" />
                        {event.isRegistered ? "Registered" : "Join Event"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="authors" className="space-y-4">
          <div className="grid gap-4">
            {authorSessions.map((session) => (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="flex items-center gap-2">
                        <Mic className="h-5 w-5" />
                        Author Q&A with {session.authorName}
                        {session.isLive && (
                          <Badge variant="destructive" className="animate-pulse">
                            LIVE
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Discussing: <span className="font-medium">{session.bookTitle}</span>
                      </p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {new Date(session.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {session.registeredUsers}/{session.maxUsers} registered
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm">{session.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={session.authorAvatar} />
                        <AvatarFallback>{session.authorName.split(' ').map(n => n.charAt(0)).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{session.authorName}</p>
                        <p className="text-sm text-muted-foreground">Published Author</p>
                      </div>
                    </div>
                    
                    <Button>
                      <Calendar className="h-4 w-4 mr-2" />
                      Register
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="premium" className="space-y-4">
          <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <Star className="h-5 w-5" />
                Premium Event Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <Award className="h-4 w-4" />
                    Exclusive Access
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Priority registration for author sessions</li>
                    <li>• Small-group Q&A opportunities</li>
                    <li>• Advanced writing workshops</li>
                    <li>• Industry professional events</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <Video className="h-4 w-4" />
                    Enhanced Experience
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• HD video quality and recording access</li>
                    <li>• Interactive polls and Q&A features</li>
                    <li>• Breakout room discussions</li>
                    <li>• Post-event content and resources</li>
                  </ul>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <Button className="w-full bg-orange-600 hover:bg-orange-700">
                  <Star className="h-4 w-4 mr-2" />
                  Upgrade to Premium
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}