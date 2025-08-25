import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  Target, 
  TrendingUp,
  Users,
  CheckCircle,
  AlertCircle
} from "lucide-react";

interface ReadingSchedule {
  id: number;
  bookTitle: string;
  currentChapter: number;
  totalChapters: number;
  targetDate: string;
  progress: number;
  membersOnTrack: number;
  totalMembers: number;
  status: "on_track" | "behind" | "ahead";
}

interface ChapterDiscussion {
  id: number;
  chapter: number;
  title: string;
  unreadMessages: number;
  lastActivity: string;
  isActive: boolean;
}

export function ReadingCoordination() {
  const [activeTab, setActiveTab] = useState("schedules");

  // Mock data for demonstration
  const schedules: ReadingSchedule[] = [
    {
      id: 1,
      bookTitle: "The Foundation Trilogy",
      currentChapter: 8,
      totalChapters: 24,
      targetDate: "2025-09-15",
      progress: 33,
      membersOnTrack: 18,
      totalMembers: 22,
      status: "on_track"
    },
    {
      id: 2,
      bookTitle: "Pride and Prejudice",
      currentChapter: 15,
      totalChapters: 61,
      targetDate: "2025-10-01",
      progress: 25,
      membersOnTrack: 12,
      totalMembers: 19,
      status: "behind"
    }
  ];

  const chapterDiscussions: ChapterDiscussion[] = [
    {
      id: 1,
      chapter: 8,
      title: "Hari Seldon's Trial",
      unreadMessages: 5,
      lastActivity: "2 hours ago",
      isActive: true
    },
    {
      id: 2,
      chapter: 7,
      title: "The Vault Opens",
      unreadMessages: 0,
      lastActivity: "1 day ago",
      isActive: false
    },
    {
      id: 3,
      chapter: 6,
      title: "The Mayor's Dilemma",
      unreadMessages: 2,
      lastActivity: "3 days ago",
      isActive: false
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "on_track": return "green";
      case "behind": return "red";
      case "ahead": return "blue";
      default: return "gray";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "on_track": return <CheckCircle className="h-4 w-4" />;
      case "behind": return <AlertCircle className="h-4 w-4" />;
      case "ahead": return <TrendingUp className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold">Reading Coordination</h2>
        <p className="text-muted-foreground">
          Synchronized reading schedules and chapter-by-chapter progress tracking
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schedules">Reading Schedules</TabsTrigger>
          <TabsTrigger value="progress">Progress Tracking</TabsTrigger>
          <TabsTrigger value="sync">Chapter Sync</TabsTrigger>
        </TabsList>

        <TabsContent value="schedules" className="space-y-4">
          <div className="grid gap-4">
            {schedules.map((schedule) => (
              <Card key={schedule.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{schedule.bookTitle}</CardTitle>
                    <Badge 
                      variant={schedule.status === "on_track" ? "default" : "destructive"}
                      className="flex items-center gap-1"
                    >
                      {getStatusIcon(schedule.status)}
                      {schedule.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span>Chapter {schedule.currentChapter} of {schedule.totalChapters}</span>
                    <span>Target: {new Date(schedule.targetDate).toLocaleDateString()}</span>
                  </div>
                  
                  <Progress value={schedule.progress} className="w-full" />
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {schedule.membersOnTrack}/{schedule.totalMembers} members on track
                    </div>
                    <Button variant="outline" size="sm">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Current Chapter
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personal Reading Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">8</div>
                  <div className="text-sm text-muted-foreground">Chapters Completed</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">16</div>
                  <div className="text-sm text-muted-foreground">Chapters Remaining</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">85%</div>
                  <div className="text-sm text-muted-foreground">Reading Pace</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Daily Reading Goal</span>
                  <span>2.5 chapters/week</span>
                </div>
                <Progress value={75} className="w-full" />
                <p className="text-xs text-muted-foreground">
                  You're ahead of schedule! Great job maintaining your reading pace.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Chapter Discussions</CardTitle>
              <p className="text-sm text-muted-foreground">
                Join discussions for each chapter as you progress
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {chapterDiscussions.map((discussion) => (
                  <div 
                    key={discussion.id}
                    className={`p-4 rounded-lg border ${
                      discussion.isActive ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">
                          Chapter {discussion.chapter}: {discussion.title}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          Last activity: {discussion.lastActivity}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {discussion.unreadMessages > 0 && (
                          <Badge variant="secondary">
                            {discussion.unreadMessages} new
                          </Badge>
                        )}
                        <Button 
                          variant={discussion.isActive ? "default" : "outline"} 
                          size="sm"
                        >
                          Join Discussion
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}