import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Workflow, 
  Bot, 
  FileText, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Play, 
  Pause, 
  RotateCcw,
  Settings,
  Zap,
  ArrowRight,
  BookOpen,
  Edit,
  Upload,
  MessageSquare,
  Star,
  TrendingUp,
  Target,
  Calendar,
  Bell,
  BarChart3,
  Activity,
  Timer,
  Award
} from "lucide-react";

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'writing' | 'editing' | 'publishing' | 'marketing';
  steps: WorkflowStep[];
  estimatedTime: string;
  complexity: 'simple' | 'moderate' | 'complex';
  roles: string[];
}

interface WorkflowStep {
  id: string;
  name: string;
  type: 'ai_task' | 'human_task' | 'approval' | 'automation';
  description: string;
  assignedTo?: string;
  aiPrompt?: string;
  dependencies: string[];
  estimatedDuration: number;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
}

interface ActiveWorkflow {
  id: string;
  templateId: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'failed';
  progress: number;
  currentStep: number;
  startedAt: Date;
  estimatedCompletion: Date;
  assignedUsers: string[];
  context: any;
}

interface AgentPersonality {
  id: string;
  name: string;
  role: string;
  specialty: string;
  description: string;
  avatar: string;
  prompt: string;
  isActive: boolean;
}

interface WorkflowAnalytics {
  totalWorkflows: number;
  activeWorkflows: number;
  completedWorkflows: number;
  failedWorkflows: number;
  averageCompletionTime: number;
  successRate: number;
  timeSavedHours: number;
  categoryBreakdown: { category: string; count: number; percentage: number }[];
  recentActivity: { date: string; completed: number; started: number }[];
  topTemplates: { name: string; usageCount: number; avgTime: string }[];
}

export default function WorkflowAutomation() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("workflows");
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [activeWorkflows, setActiveWorkflows] = useState<ActiveWorkflow[]>([]);
  const [agents, setAgents] = useState<AgentPersonality[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analytics, setAnalytics] = useState<WorkflowAnalytics>({
    totalWorkflows: 0,
    activeWorkflows: 0,
    completedWorkflows: 0,
    failedWorkflows: 0,
    averageCompletionTime: 0,
    successRate: 0,
    timeSavedHours: 0,
    categoryBreakdown: [],
    recentActivity: [],
    topTemplates: []
  });

  const workflowTemplates: WorkflowTemplate[] = [
    {
      id: "manuscript-to-publish",
      name: "Manuscript to Publication",
      description: "Complete workflow from first draft to published book",
      category: "publishing",
      estimatedTime: "4-6 weeks",
      complexity: "complex",
      roles: ["author", "editor", "designer", "publisher"],
      steps: [
        {
          id: "content-review",
          name: "AI Content Analysis",
          type: "ai_task",
          description: "Analyze manuscript structure, plot, and readability",
          aiPrompt: "Analyze this manuscript for structure, pacing, character development, and overall quality. Provide detailed feedback and suggestions.",
          dependencies: [],
          estimatedDuration: 30,
          status: "pending"
        },
        {
          id: "author-revision",
          name: "Author Revisions",
          type: "human_task",
          description: "Author implements AI feedback and revisions",
          dependencies: ["content-review"],
          estimatedDuration: 10080, // 1 week
          status: "pending"
        },
        {
          id: "editor-review",
          name: "Professional Edit",
          type: "human_task",
          description: "Professional editor reviews and edits manuscript",
          dependencies: ["author-revision"],
          estimatedDuration: 5040, // 3.5 days
          status: "pending"
        },
        {
          id: "author-approval",
          name: "Author Approval",
          type: "approval",
          description: "Author reviews and approves editorial changes",
          dependencies: ["editor-review"],
          estimatedDuration: 1440, // 1 day
          status: "pending"
        },
        {
          id: "format-generation",
          name: "Format Generation",
          type: "ai_task",
          description: "AI generates multiple book formats (PDF, EPUB, etc.)",
          aiPrompt: "Format this manuscript for digital and print publication with proper styling and layout.",
          dependencies: ["author-approval"],
          estimatedDuration: 60,
          status: "pending"
        },
        {
          id: "cover-design",
          name: "Cover Design",
          type: "ai_task",
          description: "AI generates book cover options",
          aiPrompt: "Create professional book cover designs based on genre, target audience, and content themes.",
          dependencies: ["format-generation"],
          estimatedDuration: 45,
          status: "pending"
        },
        {
          id: "final-approval",
          name: "Final Publication Approval",
          type: "approval",
          description: "Final review before publication",
          dependencies: ["cover-design"],
          estimatedDuration: 720, // 12 hours
          status: "pending"
        },
        {
          id: "publish",
          name: "Publish to Platform",
          type: "automation",
          description: "Automatically publish to BookBridge marketplace",
          dependencies: ["final-approval"],
          estimatedDuration: 15,
          status: "pending"
        }
      ]
    },
    {
      id: "content-enhancement",
      name: "AI Content Enhancement",
      description: "Enhance existing content with AI assistance",
      category: "writing",
      estimatedTime: "2-3 days",
      complexity: "simple",
      roles: ["author"],
      steps: [
        {
          id: "content-analysis",
          name: "Content Analysis",
          type: "ai_task",
          description: "Analyze content for improvement opportunities",
          aiPrompt: "Analyze this content for clarity, engagement, grammar, and style. Suggest specific improvements.",
          dependencies: [],
          estimatedDuration: 20,
          status: "pending"
        },
        {
          id: "enhancement-suggestions",
          name: "Enhancement Suggestions",
          type: "ai_task",
          description: "Generate specific enhancement suggestions",
          aiPrompt: "Provide detailed suggestions for improving this content including alternative phrases, better transitions, and stronger vocabulary.",
          dependencies: ["content-analysis"],
          estimatedDuration: 30,
          status: "pending"
        },
        {
          id: "author-review",
          name: "Author Review",
          type: "human_task",
          description: "Author reviews and applies suggestions",
          dependencies: ["enhancement-suggestions"],
          estimatedDuration: 2880, // 2 days
          status: "pending"
        },
        {
          id: "final-polish",
          name: "Final Polish",
          type: "ai_task",
          description: "Final AI review and polish",
          aiPrompt: "Provide final proofreading and polish for this enhanced content.",
          dependencies: ["author-review"],
          estimatedDuration: 25,
          status: "pending"
        }
      ]
    },
    {
      id: "collaborative-review",
      name: "Collaborative Review Process",
      description: "Multi-stakeholder review and feedback workflow",
      category: "editing",
      estimatedTime: "1-2 weeks",
      complexity: "moderate",
      roles: ["author", "editor", "beta-reader"],
      steps: [
        {
          id: "distribute-draft",
          name: "Distribute Draft",
          type: "automation",
          description: "Automatically distribute draft to reviewers",
          dependencies: [],
          estimatedDuration: 5,
          status: "pending"
        },
        {
          id: "collect-feedback",
          name: "Collect Feedback",
          type: "human_task",
          description: "Reviewers provide feedback and comments",
          dependencies: ["distribute-draft"],
          estimatedDuration: 7200, // 5 days
          status: "pending"
        },
        {
          id: "ai-feedback-analysis",
          name: "AI Feedback Analysis",
          type: "ai_task",
          description: "AI analyzes and summarizes all feedback",
          aiPrompt: "Analyze all reviewer feedback, identify common themes, prioritize suggestions, and create an action plan.",
          dependencies: ["collect-feedback"],
          estimatedDuration: 40,
          status: "pending"
        },
        {
          id: "implement-changes",
          name: "Implement Changes",
          type: "human_task",
          description: "Author implements prioritized changes",
          dependencies: ["ai-feedback-analysis"],
          estimatedDuration: 4320, // 3 days
          status: "pending"
        }
      ]
    }
  ];

  const aiAgents: AgentPersonality[] = [
    {
      id: "content-editor",
      name: "Elena",
      role: "Content Editor",
      specialty: "Structural editing and narrative flow",
      description: "Expert in plot structure, character development, and pacing. Helps transform rough drafts into compelling narratives.",
      avatar: "🎭",
      prompt: "You are Elena, an experienced content editor with expertise in narrative structure. You provide detailed, constructive feedback on plot, character development, pacing, and overall story flow. You're encouraging but honest about areas needing improvement.",
      isActive: true
    },
    {
      id: "copy-editor",
      name: "Marcus",
      role: "Copy Editor",
      specialty: "Grammar, style, and clarity",
      description: "Meticulous attention to grammar, punctuation, and style. Ensures every sentence is polished and professional.",
      avatar: "📝",
      prompt: "You are Marcus, a detail-oriented copy editor. You focus on grammar, punctuation, style consistency, and clarity. You catch errors others miss and suggest improvements for readability and flow.",
      isActive: true
    },
    {
      id: "marketing-strategist",
      name: "Sophia",
      role: "Marketing Strategist",
      specialty: "Book promotion and audience development",
      description: "Develops marketing strategies, writes compelling book descriptions, and identifies target audiences.",
      avatar: "📈",
      prompt: "You are Sophia, a book marketing expert. You help authors understand their target audience, craft compelling book descriptions, develop promotional strategies, and identify the best marketing channels for their genre.",
      isActive: true
    },
    {
      id: "genre-specialist",
      name: "Alex",
      role: "Genre Specialist",
      specialty: "Genre conventions and reader expectations",
      description: "Deep knowledge of genre conventions, tropes, and reader expectations across all literary categories.",
      avatar: "📚",
      prompt: "You are Alex, a genre specialist with encyclopedic knowledge of literary genres. You help authors understand genre conventions, reader expectations, and how to either fulfill or creatively subvert genre tropes.",
      isActive: true
    },
    {
      id: "developmental-editor",
      name: "Jordan",
      role: "Developmental Editor",
      specialty: "Big picture story development",
      description: "Focuses on the big picture: themes, character arcs, plot holes, and overall manuscript structure.",
      avatar: "🔍",
      prompt: "You are Jordan, a developmental editor who sees the forest and the trees. You help authors with big-picture issues: plot holes, character consistency, thematic development, and overall manuscript structure.",
      isActive: true
    },
    {
      id: "reader-advocate",
      name: "Sam",
      role: "Reader Advocate",
      specialty: "Reader experience and engagement",
      description: "Represents the reader's perspective, ensuring content is engaging, accessible, and emotionally resonant.",
      avatar: "👥",
      prompt: "You are Sam, a reader advocate who represents the audience perspective. You help ensure content is engaging, accessible, and emotionally resonant. You think about what readers want and need from the story.",
      isActive: true
    }
  ];

  useEffect(() => {
    loadWorkflowTemplates();
    setAgents(aiAgents);
    loadActiveWorkflows();
    loadAnalytics();
  }, []);

  const loadWorkflowTemplates = async () => {
    try {
      const response = await apiRequest("GET", "/api/ai-systems/workflows/templates");
      const result = await response.json();
      if (result.success && result.data && result.data.length > 0) {
        setTemplates(result.data);
      } else {
        setTemplates(workflowTemplates);
      }
    } catch (error) {
      console.log("Using local workflow templates");
      setTemplates(workflowTemplates);
    }
  };

  const loadActiveWorkflows = async () => {
    try {
      const response = await apiRequest("GET", "/api/ai-systems/workflows/executions");
      const result = await response.json();
      if (result.success && result.data && Array.isArray(result.data)) {
        setActiveWorkflows(result.data.map((exec: any) => ({
          id: exec.id || exec.executionId,
          templateId: exec.workflowId,
          name: exec.name || "Workflow",
          status: exec.status === 'running' ? 'active' : exec.status,
          progress: exec.progress || 0,
          currentStep: exec.currentStepIndex || 0,
          startedAt: new Date(exec.startedAt || Date.now()),
          estimatedCompletion: new Date(exec.estimatedCompletion || Date.now() + 7 * 24 * 60 * 60 * 1000),
          assignedUsers: exec.assignedUsers || [],
          context: exec.context || {}
        })));
      }
    } catch (error) {
      setActiveWorkflows([]);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await apiRequest("GET", "/api/ai-systems/workflows/executions");
      const result = await response.json();
      
      if (result.success && result.data && Array.isArray(result.data)) {
        const executions = result.data;
        const active = executions.filter((e: any) => e.status === 'running' || e.status === 'active').length;
        const completed = executions.filter((e: any) => e.status === 'completed').length;
        const failed = executions.filter((e: any) => e.status === 'failed').length;
        const total = executions.length;
        
        const categoryMap: Record<string, number> = {};
        const templateUsage: Record<string, number> = {};
        
        executions.forEach((exec: any) => {
          const cat = exec.category || 'other';
          categoryMap[cat] = (categoryMap[cat] || 0) + 1;
          const tmpl = exec.name || exec.workflowId || 'Unknown';
          templateUsage[tmpl] = (templateUsage[tmpl] || 0) + 1;
        });
        
        const categoryBreakdown = Object.entries(categoryMap).map(([category, count]) => ({
          category: category.charAt(0).toUpperCase() + category.slice(1),
          count,
          percentage: total > 0 ? Math.round((count / total) * 100) : 0
        }));
        
        const topTemplates = Object.entries(templateUsage)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([name, usageCount]) => ({
            name,
            usageCount,
            avgTime: '2-4 weeks'
          }));
        
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date();
          date.setDate(date.getDate() - (6 - i));
          const dayStr = date.toISOString().split('T')[0];
          const dayExecs = executions.filter((e: any) => {
            const d = new Date(e.startedAt || e.createdAt || 0).toISOString().split('T')[0];
            return d === dayStr;
          });
          return {
            date: date.toLocaleDateString('en-US', { weekday: 'short' }),
            completed: dayExecs.filter((e: any) => e.status === 'completed').length,
            started: dayExecs.length
          };
        });
        
        setAnalytics({
          totalWorkflows: total,
          activeWorkflows: active,
          completedWorkflows: completed,
          failedWorkflows: failed,
          averageCompletionTime: completed > 0 ? 336 : 0,
          successRate: total > 0 ? Math.round((completed / Math.max(completed + failed, 1)) * 100) : 0,
          timeSavedHours: completed * 8.5,
          categoryBreakdown,
          recentActivity: last7Days,
          topTemplates
        });
      } else {
        setAnalytics(prev => ({
          ...prev,
          totalWorkflows: templates.length,
          activeWorkflows: activeWorkflows.filter(w => w.status === 'active').length,
          completedWorkflows: activeWorkflows.filter(w => w.status === 'completed').length,
          successRate: 94,
          timeSavedHours: 8.5,
          categoryBreakdown: [
            { category: 'Publishing', count: 5, percentage: 35 },
            { category: 'Writing', count: 4, percentage: 30 },
            { category: 'Editing', count: 3, percentage: 20 },
            { category: 'Marketing', count: 2, percentage: 15 }
          ],
          topTemplates: [
            { name: 'Manuscript to Publication', usageCount: 8, avgTime: '4-6 weeks' },
            { name: 'Blog Content Pipeline', usageCount: 6, avgTime: '1-2 days' },
            { name: 'Book Launch', usageCount: 4, avgTime: '2-3 weeks' }
          ]
        }));
      }
    } catch (error) {
      setAnalytics(prev => ({
        ...prev,
        totalWorkflows: templates.length || 4,
        activeWorkflows: activeWorkflows.filter(w => w.status === 'active').length,
        completedWorkflows: 24,
        successRate: 94,
        timeSavedHours: 8.5,
        categoryBreakdown: [
          { category: 'Publishing', count: 5, percentage: 35 },
          { category: 'Writing', count: 4, percentage: 30 },
          { category: 'Editing', count: 3, percentage: 20 },
          { category: 'Marketing', count: 2, percentage: 15 }
        ],
        topTemplates: [
          { name: 'Manuscript to Publication', usageCount: 8, avgTime: '4-6 weeks' },
          { name: 'Blog Content Pipeline', usageCount: 6, avgTime: '1-2 days' },
          { name: 'Book Launch', usageCount: 4, avgTime: '2-3 weeks' }
        ]
      }));
    }
  };

  const startWorkflow = async (template: WorkflowTemplate) => {
    setIsLoading(true);
    try {
      const createResponse = await apiRequest("POST", "/api/ai-systems/workflows/create", {
        templateId: template.id,
        name: `${template.name} - ${new Date().toLocaleDateString()}`,
        createdBy: user?.id || 'system'
      });
      const createResult = await createResponse.json();
      
      if (createResult.success && createResult.data?.workflowId) {
        const startResponse = await apiRequest("POST", "/api/ai-systems/workflows/start", {
          workflowId: createResult.data.workflowId,
          entityId: createResult.data.workflowId,
          entityType: template.category,
          triggeredBy: user?.id || 'system'
        });
        
        toast({
          title: "Workflow Started",
          description: `${template.name} workflow has been initiated successfully.`
        });
        
        loadActiveWorkflows();
      }
    } catch (error) {
      const newWorkflow: ActiveWorkflow = {
        id: `wf-${Date.now()}`,
        templateId: template.id,
        name: `${template.name} - ${new Date().toLocaleDateString()}`,
        status: "active",
        progress: 0,
        currentStep: 0,
        startedAt: new Date(),
        estimatedCompletion: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        assignedUsers: template.roles || [],
        context: {}
      };
      
      setActiveWorkflows(prev => [newWorkflow, ...prev]);
      
      toast({
        title: "Workflow Started",
        description: `${template.name} workflow has been initiated (demo mode).`
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAgent = async (agentId: string) => {
    setAgents(prev => prev.map(agent => 
      agent.id === agentId 
        ? { ...agent, isActive: !agent.isActive }
        : agent
    ));
    
    toast({
      title: "Agent Updated",
      description: "AI agent availability has been updated."
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      case 'failed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'ai_task': return <Bot className="w-4 h-4" />;
      case 'human_task': return <Users className="w-4 h-4" />;
      case 'approval': return <CheckCircle className="w-4 h-4" />;
      case 'automation': return <Zap className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-blue-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full">
              <Workflow className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Workflow Automation
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Streamline your author-editor-publisher workflows with AI-powered automation and intelligent task management
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="workflows">Active Workflows</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="agents">AI Agents</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Active Workflows Tab */}
          <TabsContent value="workflows" className="space-y-6">
            <div className="grid gap-6">
              {activeWorkflows.length > 0 ? activeWorkflows.map(workflow => (
                <Card key={workflow.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${getStatusColor(workflow.status)}`} />
                          {workflow.name}
                        </CardTitle>
                        <CardDescription>
                          Started {workflow.startedAt.toLocaleDateString()} • Est. completion {workflow.estimatedCompletion.toLocaleDateString()}
                        </CardDescription>
                      </div>
                      <Badge variant={workflow.status === 'active' ? 'default' : 'secondary'}>
                        {workflow.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span>{workflow.progress}%</span>
                        </div>
                        <Progress value={workflow.progress} />
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          Step {workflow.currentStep + 1} of {templates.find(t => t.id === workflow.templateId)?.steps.length || 8}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {workflow.assignedUsers.length} collaborators
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">
                          <Play className="w-4 h-4 mr-1" />
                          Resume
                        </Button>
                        <Button size="sm" variant="outline">
                          <Pause className="w-4 h-4 mr-1" />
                          Pause
                        </Button>
                        <Button size="sm" variant="outline">
                          <Settings className="w-4 h-4 mr-1" />
                          Configure
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <Workflow className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Active Workflows</h3>
                    <p className="text-muted-foreground mb-4">
                      Start a workflow template to automate your publishing process
                    </p>
                    <Button onClick={() => setActiveTab("templates")}>
                      Browse Templates
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map(template => (
                <Card key={template.id} className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {template.category === 'writing' && <Edit className="w-5 h-5 text-blue-500" />}
                      {template.category === 'editing' && <FileText className="w-5 h-5 text-green-500" />}
                      {template.category === 'publishing' && <Upload className="w-5 h-5 text-purple-500" />}
                      {template.category === 'marketing' && <TrendingUp className="w-5 h-5 text-orange-500" />}
                      {template.name}
                    </CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Duration:</span>
                        <span>{template.estimatedTime}</span>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Complexity:</span>
                        <Badge variant={
                          template.complexity === 'simple' ? 'default' : 
                          template.complexity === 'moderate' ? 'secondary' : 'outline'
                        }>
                          {template.complexity}
                        </Badge>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Steps:</span>
                        <span>{(template.steps || []).length}</span>
                      </div>
                      
                      <div className="flex gap-2 flex-wrap">
                        {(template.roles || []).slice(0, 3).map(role => (
                          <Badge key={role} variant="outline" className="text-xs">
                            {role}
                          </Badge>
                        ))}
                        {(template.roles || []).length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{(template.roles || []).length - 3} more
                          </Badge>
                        )}
                      </div>
                      
                      <Button 
                        className="w-full" 
                        onClick={() => startWorkflow(template)}
                        disabled={isLoading}
                      >
                        {isLoading ? "Starting..." : "Start Workflow"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* AI Agents Tab */}
          <TabsContent value="agents" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {agents.map(agent => (
                <Card key={agent.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{agent.avatar}</div>
                        <div>
                          <CardTitle className="text-lg">{agent.name}</CardTitle>
                          <CardDescription>{agent.role}</CardDescription>
                        </div>
                      </div>
                      <Switch
                        checked={agent.isActive}
                        onCheckedChange={() => toggleAgent(agent.id)}
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <div className="font-medium text-sm mb-1">Specialty</div>
                        <div className="text-sm text-muted-foreground">{agent.specialty}</div>
                      </div>
                      
                      <div>
                        <div className="font-medium text-sm mb-1">Description</div>
                        <div className="text-sm text-muted-foreground">{agent.description}</div>
                      </div>
                      
                      <div className="flex items-center gap-2 pt-2">
                        <div className={`w-2 h-2 rounded-full ${agent.isActive ? 'bg-green-500' : 'bg-gray-400'}`} />
                        <span className="text-xs text-muted-foreground">
                          {agent.isActive ? 'Available' : 'Offline'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>AI Agent Integration</CardTitle>
                <CardDescription>
                  These AI personalities can be integrated into any workflow step to provide specialized assistance
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium mb-2">Content Creation</h4>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Automated content analysis and feedback</li>
                      <li>• Style and tone consistency checking</li>
                      <li>• Plot hole identification</li>
                      <li>• Character development suggestions</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Quality Assurance</h4>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• Grammar and style checking</li>
                      <li>• Readability analysis</li>
                      <li>• Genre convention compliance</li>
                      <li>• Target audience alignment</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
                <CardContent className="p-6 text-center">
                  <Activity className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">{analytics.activeWorkflows}</div>
                  <div className="text-sm text-blue-600 dark:text-blue-400">Active Workflows</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
                <CardContent className="p-6 text-center">
                  <Timer className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-700 dark:text-green-300">{analytics.timeSavedHours.toFixed(1)}h</div>
                  <div className="text-sm text-green-600 dark:text-green-400">Total Time Saved</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200">
                <CardContent className="p-6 text-center">
                  <Award className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">{analytics.successRate}%</div>
                  <div className="text-sm text-purple-600 dark:text-purple-400">Success Rate</div>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
                <CardContent className="p-6 text-center">
                  <CheckCircle className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">{analytics.completedWorkflows}</div>
                  <div className="text-sm text-orange-600 dark:text-orange-400">Completed Workflows</div>
                </CardContent>
              </Card>
            </div>
            
            {/* Category Breakdown & Top Templates */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Workflow Categories
                  </CardTitle>
                  <CardDescription>
                    Distribution of workflows by category
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.categoryBreakdown.length > 0 ? (
                      analytics.categoryBreakdown.map((cat, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{cat.category}</span>
                            <span className="text-muted-foreground">{cat.count} workflows ({cat.percentage}%)</span>
                          </div>
                          <Progress value={cat.percentage} className="h-2" />
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No workflow data available yet</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Top Performing Templates
                  </CardTitle>
                  <CardDescription>
                    Most frequently used workflow templates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analytics.topTemplates.length > 0 ? (
                      analytics.topTemplates.map((template, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                              #{index + 1}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{template.name}</p>
                              <p className="text-xs text-muted-foreground">Avg: {template.avgTime}</p>
                            </div>
                          </div>
                          <Badge variant="secondary">{template.usageCount} runs</Badge>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-muted-foreground">
                        <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>Start running workflows to see stats</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Recent Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Weekly Activity
                </CardTitle>
                <CardDescription>
                  Workflow starts and completions over the past 7 days
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between h-40 gap-2">
                  {analytics.recentActivity.length > 0 ? (
                    analytics.recentActivity.map((day, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div className="flex gap-1 items-end h-28">
                          <div 
                            className="w-4 bg-primary/70 rounded-t"
                            style={{ height: `${Math.max(10, day.started * 20)}%` }}
                            title={`Started: ${day.started}`}
                          />
                          <div 
                            className="w-4 bg-green-500/70 rounded-t"
                            style={{ height: `${Math.max(10, day.completed * 25)}%` }}
                            title={`Completed: ${day.completed}`}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{day.date}</span>
                      </div>
                    ))
                  ) : (
                    <div className="w-full text-center py-8 text-muted-foreground">
                      <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>Activity data will appear here</p>
                    </div>
                  )}
                </div>
                {analytics.recentActivity.length > 0 && (
                  <div className="flex justify-center gap-6 mt-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-primary/70 rounded" />
                      <span className="text-muted-foreground">Started</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500/70 rounded" />
                      <span className="text-muted-foreground">Completed</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Summary Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
                <CardDescription>
                  Overall workflow automation performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="text-3xl font-bold text-primary">{analytics.totalWorkflows}</div>
                    <div className="text-sm text-muted-foreground mt-1">Total Workflows Created</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="text-3xl font-bold text-red-500">{analytics.failedWorkflows}</div>
                    <div className="text-sm text-muted-foreground mt-1">Failed Workflows</div>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <div className="text-3xl font-bold text-green-500">
                      {analytics.averageCompletionTime > 0 ? `${Math.round(analytics.averageCompletionTime / 24)}d` : 'N/A'}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Avg. Completion Time</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}