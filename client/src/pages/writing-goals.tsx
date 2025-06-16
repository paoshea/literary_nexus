import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Target, Calendar, BookOpen, PenTool, Plus, Edit } from "lucide-react";

const goals = [
  {
    id: 1,
    title: "Complete First Novel",
    description: "Finish writing my 80,000-word fantasy novel",
    target: 80000,
    current: 35000,
    deadline: "2024-12-31",
    category: "word-count",
    status: "active"
  },
  {
    id: 2,
    title: "Daily Writing Habit",
    description: "Write at least 500 words every day",
    target: 30,
    current: 12,
    deadline: "2024-12-31",
    category: "streak",
    status: "active"
  },
  {
    id: 3,
    title: "Short Story Collection",
    description: "Write 12 short stories for publication",
    target: 12,
    current: 4,
    deadline: "2024-06-30",
    category: "projects",
    status: "active"
  }
];

const categoryIcons = {
  "word-count": PenTool,
  "streak": Calendar,
  "projects": BookOpen
};

export default function WritingGoals() {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Writing Goals</h1>
          <p className="text-muted-foreground">Set targets and track your writing progress</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Goal
        </Button>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active Goals ({goals.filter(g => g.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {goals.filter(goal => goal.status === 'active').map((goal) => {
              const IconComponent = categoryIcons[goal.category as keyof typeof categoryIcons];
              const progress = (goal.current / goal.target) * 100;
              const daysUntilDeadline = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              
              return (
                <Card key={goal.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-5 w-5 text-primary" />
                        <div>
                          <CardTitle className="text-lg">{goal.title}</CardTitle>
                          <CardDescription className="mt-1">{goal.description}</CardDescription>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progress</span>
                        <span className="font-medium">
                          {goal.current.toLocaleString()} / {goal.target.toLocaleString()}
                          {goal.category === 'word-count' ? ' words' : 
                           goal.category === 'streak' ? ' days' : ' completed'}
                        </span>
                      </div>
                      <Progress value={progress} className="w-full" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{Math.round(progress)}% complete</span>
                        <span>{daysUntilDeadline} days left</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant={daysUntilDeadline > 30 ? "secondary" : daysUntilDeadline > 7 ? "default" : "destructive"}>
                        Due {new Date(goal.deadline).toLocaleDateString()}
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        {goal.category.replace('-', ' ')}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          <Card>
            <CardContent className="py-8">
              <div className="text-center space-y-2">
                <Target className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="font-medium">No completed goals yet</h3>
                <p className="text-sm text-muted-foreground">Keep working on your active goals to see them here!</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{goals.filter(g => g.status === 'active').length}</div>
                <p className="text-xs text-muted-foreground">Currently tracking</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Average Progress</CardTitle>
                <PenTool className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(goals.reduce((sum, goal) => sum + (goal.current / goal.target) * 100, 0) / goals.length)}%
                </div>
                <p className="text-xs text-muted-foreground">Across all goals</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Words Written</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {goals.filter(g => g.category === 'word-count').reduce((sum, goal) => sum + goal.current, 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Total this period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Streak Days</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {goals.filter(g => g.category === 'streak').reduce((max, goal) => Math.max(max, goal.current), 0)}
                </div>
                <p className="text-xs text-muted-foreground">Best current streak</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Goal Progress Overview</CardTitle>
              <CardDescription>Track how you're doing with each of your writing goals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {goals.map((goal) => {
                const progress = (goal.current / goal.target) * 100;
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{goal.title}</span>
                      <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="w-full" />
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}