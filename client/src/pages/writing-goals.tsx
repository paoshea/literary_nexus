import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, Calendar, BookOpen, PenTool, Plus, Edit } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { localCalendarDate, formatCalendarDate, calendarDaysUntil } from "@shared/calendar-date";

interface WritingGoal {
  id: number;
  userId: string;
  goalType: string;
  targetValue: number;
  currentProgress: number;
  deadline: string | null;
  isActive: boolean;
  metadata?: { title?: string; description?: string } | null;
}

const goalTypeMeta: Record<string, { label: string; unit: string; icon: typeof PenTool; category: string }> = {
  daily_words: { label: "Daily words", unit: "words", icon: PenTool, category: "word-count" },
  weekly_sessions: { label: "Weekly sessions", unit: "sessions", icon: PenTool, category: "word-count" },
  monthly_streak: { label: "Monthly streak", unit: "days", icon: Calendar, category: "streak" },
  project_completion: { label: "Project completion", unit: "projects", icon: BookOpen, category: "projects" },
  habit_building: { label: "Habit building", unit: "days", icon: Calendar, category: "streak" },
};

export default function WritingGoals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    goalType: "daily_words",
    targetValue: 5000,
    deadline: "",
  });

  const { data: goals = [], isLoading } = useQuery<WritingGoal[]>({
    queryKey: ["/api/writing-goals"],
    enabled: !!user,
  });

  const createGoal = useMutation({
    mutationFn: async () => {
      const defaultDeadline = new Date();
      defaultDeadline.setDate(defaultDeadline.getDate() + 30);
      return apiRequest("POST", "/api/writing-goals", {
        goalType: form.goalType,
        targetValue: Number(form.targetValue),
        currentProgress: 0,
        deadline: form.deadline || localCalendarDate(defaultDeadline),
        isActive: true,
        metadata: { title: form.title, description: form.description },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/writing-goals"] });
      toast({ title: "Goal created", description: "Your new writing goal is active." });
      setShowCreateModal(false);
      setForm({ title: "", description: "", goalType: "daily_words", targetValue: 5000, deadline: "" });
    },
    onError: () => toast({ title: "Could not create goal", variant: "destructive" }),
  });

  const activeGoals = goals.filter(g => g.isActive);
  const completedGoals = goals.filter(g => !g.isActive || (g.targetValue > 0 && g.currentProgress >= g.targetValue));

  const renderGoalCard = (goal: WritingGoal) => {
    const meta = goalTypeMeta[goal.goalType] ?? { label: goal.goalType, unit: "", icon: Target, category: "general" };
    const IconComponent = meta.icon;
    const progress = goal.targetValue > 0 ? (goal.currentProgress / goal.targetValue) * 100 : 0;
    const daysUntilDeadline = goal.deadline
      ? calendarDaysUntil(goal.deadline)
      : null;
    const title = goal.metadata?.title || meta.label;
    const description = goal.metadata?.description || `Target: ${goal.targetValue.toLocaleString()} ${meta.unit}`;
    return (
      <Card key={goal.id} className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <IconComponent className="h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription className="mt-1">{description}</CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="sm" disabled>
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Progress</span>
              <span className="font-medium">
                {goal.currentProgress.toLocaleString()} / {goal.targetValue.toLocaleString()} {meta.unit}
              </span>
            </div>
            <Progress value={Math.min(100, progress)} className="w-full" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{Math.round(progress)}% complete</span>
              {daysUntilDeadline !== null && <span>{daysUntilDeadline} days left</span>}
            </div>
          </div>
          <div className="flex items-center justify-between">
            {goal.deadline && (
              <Badge variant={daysUntilDeadline! > 30 ? "secondary" : daysUntilDeadline! > 7 ? "default" : "destructive"}>
                Due {formatCalendarDate(goal.deadline)}
              </Badge>
            )}
            <Badge variant="outline" className="capitalize">{meta.category.replace('-', ' ')}</Badge>
          </div>
        </CardContent>
      </Card>
    );
  };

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
          <TabsTrigger value="active">Active Goals ({activeGoals.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedGoals.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {isLoading ? (
            <p className="text-muted-foreground">Loading goals...</p>
          ) : activeGoals.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center space-y-2">
                <Target className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="font-medium">No active goals</h3>
                <p className="text-sm text-muted-foreground">Create a goal to start tracking your progress.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeGoals.map(renderGoalCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          {completedGoals.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center space-y-2">
                <Target className="h-12 w-12 mx-auto text-muted-foreground" />
                <h3 className="font-medium">No completed goals yet</h3>
                <p className="text-sm text-muted-foreground">Keep working on your active goals to see them here!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {completedGoals.map(renderGoalCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeGoals.length}</div>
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
                  {goals.length === 0
                    ? '0%'
                    : `${Math.round(goals.reduce((sum, g) => sum + (g.targetValue > 0 ? (g.currentProgress / g.targetValue) * 100 : 0), 0) / goals.length)}%`}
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
                  {goals
                    .filter(g => goalTypeMeta[g.goalType]?.unit === 'words')
                    .reduce((sum, g) => sum + (g.currentProgress || 0), 0)
                    .toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">Total this period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Completed Goals</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{completedGoals.length}</div>
                <p className="text-xs text-muted-foreground">All-time</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Goal Progress Overview</CardTitle>
              <CardDescription>Track how you're doing with each of your writing goals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {goals.length === 0 ? (
                <p className="text-sm text-muted-foreground">No goals to display.</p>
              ) : (
                goals.map((goal) => {
                  const progress = goal.targetValue > 0 ? (goal.currentProgress / goal.targetValue) * 100 : 0;
                  const title = goal.metadata?.title || goalTypeMeta[goal.goalType]?.label || goal.goalType;
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{title}</span>
                        <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                      </div>
                      <Progress value={Math.min(100, progress)} className="w-full" />
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a writing goal</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Finish first draft" />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optional" />
            </div>
            <div>
              <Label>Goal type</Label>
              <Select value={form.goalType} onValueChange={v => setForm({ ...form, goalType: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(goalTypeMeta).map(([k, m]) => (
                    <SelectItem key={k} value={k}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Target</Label>
              <Input type="number" min={1} value={form.targetValue} onChange={e => setForm({ ...form, targetValue: Number(e.target.value) })} />
            </div>
            <div>
              <Label>Deadline (optional)</Label>
              <Input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
              <p className="text-sm text-muted-foreground">If left blank, the deadline is 30 days from today.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Cancel</Button>
            <Button onClick={() => createGoal.mutate()} disabled={!form.targetValue || createGoal.isPending}>
              {createGoal.isPending ? "Creating..." : "Create goal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
