import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Play, Pause, Square, RotateCcw, BookOpen, Target, Trophy, Calendar } from "lucide-react";
import { motion } from "framer-motion";

interface ReadingSession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
  pagesRead: number;
  bookTitle: string;
  goal?: number;
}

export default function ReadingTimer() {
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(0);
  const [currentGoal, setCurrentGoal] = useState(25); // Default 25 minutes
  const [pagesRead, setPagesRead] = useState(0);
  const [currentBook, setCurrentBook] = useState("Select a book...");
  const [sessions, setSessions] = useState<ReadingSession[]>([]);

  // Timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isActive) {
      interval = setInterval(() => {
        setTime(time => time + 1);
      }, 1000);
    } else if (!isActive && time !== 0) {
      if (interval) clearInterval(interval);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, time]);

  const startTimer = () => setIsActive(true);
  const pauseTimer = () => setIsActive(false);
  const resetTimer = () => {
    setTime(0);
    setIsActive(false);
  };

  const completeSession = () => {
    if (time > 0) {
      const session: ReadingSession = {
        id: Date.now().toString(),
        startTime: new Date(Date.now() - time * 1000),
        endTime: new Date(),
        duration: time,
        pagesRead,
        bookTitle: currentBook,
        goal: currentGoal * 60
      };
      
      setSessions(prev => [session, ...prev]);
      resetTimer();
      setPagesRead(0);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = currentGoal > 0 ? (time / (currentGoal * 60)) * 100 : 0;
  const goalMet = time >= currentGoal * 60;

  // Statistics
  const totalSessions = sessions.length;
  const totalTime = sessions.reduce((acc, session) => acc + session.duration, 0);
  const totalPages = sessions.reduce((acc, session) => acc + session.pagesRead, 0);
  const averageSession = totalSessions > 0 ? totalTime / totalSessions : 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Reading Session Timer
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your reading sessions and build consistent reading habits
        </p>
      </div>

      <Tabs defaultValue="timer" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timer">Timer</TabsTrigger>
          <TabsTrigger value="sessions">Sessions</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="timer" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Timer Card */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Reading Timer
                </CardTitle>
                <CardDescription>
                  Stay focused with timed reading sessions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Timer Display */}
                <div className="text-center">
                  <motion.div
                    animate={{ scale: isActive ? [1, 1.02, 1] : 1 }}
                    transition={{ duration: 1, repeat: isActive ? Infinity : 0 }}
                    className="text-6xl font-mono font-bold text-primary mb-4"
                  >
                    {formatTime(time)}
                  </motion.div>
                  
                  {/* Progress Bar */}
                  <div className="space-y-2">
                    <Progress value={Math.min(progress, 100)} className="h-3" />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Goal: {currentGoal} min</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                  </div>

                  {goalMet && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4"
                    >
                      <Badge variant="default" className="bg-green-500">
                        <Trophy className="w-4 h-4 mr-1" />
                        Goal Achieved!
                      </Badge>
                    </motion.div>
                  )}
                </div>

                {/* Timer Controls */}
                <div className="flex justify-center gap-3">
                  {!isActive ? (
                    <Button onClick={startTimer} size="lg" className="glass-button">
                      <Play className="w-5 h-5 mr-2" />
                      Start
                    </Button>
                  ) : (
                    <Button onClick={pauseTimer} variant="secondary" size="lg">
                      <Pause className="w-5 h-5 mr-2" />
                      Pause
                    </Button>
                  )}
                  
                  <Button onClick={resetTimer} variant="outline" size="lg">
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Reset
                  </Button>
                  
                  {time > 0 && (
                    <Button onClick={completeSession} variant="default" size="lg">
                      <Square className="w-5 h-5 mr-2" />
                      Complete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Session Details */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Current Session
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Goal Setting */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Reading Goal (minutes)</label>
                  <div className="flex gap-2">
                    {[15, 25, 45, 60].map((goal) => (
                      <Button
                        key={goal}
                        variant={currentGoal === goal ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentGoal(goal)}
                        disabled={isActive}
                      >
                        {goal}m
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Book Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Current Book</label>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    disabled={isActive}
                  >
                    {currentBook}
                  </Button>
                </div>

                {/* Pages Read */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Pages Read</label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagesRead(Math.max(0, pagesRead - 1))}
                    >
                      -
                    </Button>
                    <div className="flex-1 text-center py-2 px-4 border rounded-md">
                      {pagesRead}
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPagesRead(pagesRead + 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
              <CardDescription>
                Your reading session history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No reading sessions yet. Start your first session!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.slice(0, 10).map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{session.bookTitle}</p>
                          <p className="text-sm text-muted-foreground">
                            {session.startTime.toLocaleDateString()} at{" "}
                            {session.startTime.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatTime(session.duration)}</p>
                        <p className="text-sm text-muted-foreground">
                          {session.pagesRead} pages
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalSessions}</div>
                <p className="text-xs text-muted-foreground">Reading sessions</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatTime(totalTime)}</div>
                <p className="text-xs text-muted-foreground">Hours:Minutes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pages Read</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalPages}</div>
                <p className="text-xs text-muted-foreground">Total pages</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Session</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatTime(Math.round(averageSession))}</div>
                <p className="text-xs text-muted-foreground">Per session</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}