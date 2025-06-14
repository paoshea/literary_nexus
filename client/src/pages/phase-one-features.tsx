import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContentOrganization } from "@/components/content-organization";
import { MobileReadingExperience } from "@/components/mobile-reading-experience";
import { 
  Tags, 
  Smartphone, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Target,
  BookOpen,
  Users,
  Zap
} from "lucide-react";

export default function PhaseOneFeaturesPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const features = [
    {
      id: "content-organization",
      name: "Advanced Content Organization",
      description: "Tag management, series organization, and content relationship mapping",
      status: "ready",
      effort: "Medium",
      impact: "High",
      icon: Tags,
      color: "blue",
      benefits: [
        "Improved content discoverability",
        "Better user experience through organized content",
        "Enhanced search and filtering capabilities",
        "Visual content relationship mapping"
      ]
    },
    {
      id: "mobile-reading",
      name: "Enhanced Mobile Reading Experience",
      description: "Mobile-optimized reading with touch controls and personalized settings",
      status: "ready",
      effort: "Medium", 
      impact: "High",
      icon: Smartphone,
      color: "green",
      benefits: [
        "Touch-optimized reading interface",
        "Customizable reading preferences",
        "Voice reading capabilities",
        "Reading analytics and progress tracking"
      ]
    }
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Phase 1 Implementation Features</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          High-impact, medium-effort features ready for immediate implementation. 
          These features have complete backend infrastructure and are designed to deliver significant user value.
        </p>
      </div>

      {/* Implementation Status */}
      <Card className="border-2 border-green-200 bg-green-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <CheckCircle className="h-6 w-6" />
            Implementation Status: Ready for Development
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-3">
                <Target className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-1">Backend Complete</h3>
              <p className="text-sm text-muted-foreground">
                Database schemas and API endpoints fully implemented
              </p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-3">
                <Zap className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-1">High Impact</h3>
              <p className="text-sm text-muted-foreground">
                Significant user experience improvements and business value
              </p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-3">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-1">Medium Effort</h3>
              <p className="text-sm text-muted-foreground">
                Balanced development effort with manageable complexity
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1">
          <TabsTrigger value="overview" className="text-sm sm:text-base px-3 py-2">
            <span className="hidden sm:inline">Feature Overview</span>
            <span className="sm:hidden">Overview</span>
          </TabsTrigger>
          <TabsTrigger value="content-organization" className="text-sm sm:text-base px-3 py-2">
            <span className="hidden sm:inline">Content Organization</span>
            <span className="sm:hidden">Content</span>
          </TabsTrigger>
          <TabsTrigger value="mobile-reading" className="text-sm sm:text-base px-3 py-2">
            <span className="hidden sm:inline">Mobile Reading</span>
            <span className="sm:hidden">Mobile</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Feature Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {features.map((feature) => {
              const IconComponent = feature.icon;
              return (
                <Card key={feature.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`p-3 bg-${feature.color}-100 dark:bg-${feature.color}-900 rounded-lg`}>
                        <IconComponent className={`h-6 w-6 text-${feature.color}-600 dark:text-${feature.color}-300`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          {feature.name}
                          <Badge variant="secondary" className="text-xs">
                            {feature.effort} effort
                          </Badge>
                          <Badge variant="default" className="text-xs">
                            {feature.impact} impact
                          </Badge>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium">Key Benefits:</h4>
                      <ul className="space-y-1">
                        {feature.benefits.map((benefit, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-3">
                        <Button 
                          size="sm" 
                          onClick={() => setActiveTab(feature.id)}
                          className="w-full"
                        >
                          Explore Feature
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Implementation Roadmap */}
          <Card>
            <CardHeader>
              <CardTitle>Implementation Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                    1
                  </div>
                  <div>
                    <h3 className="font-medium">Content Organization System</h3>
                    <p className="text-sm text-muted-foreground">
                      Implement tag management, series organization, and content relationships for improved discoverability
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Backend Ready</Badge>
                      <Badge variant="outline">Frontend Needed</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-600 rounded-full text-sm font-medium">
                    2
                  </div>
                  <div>
                    <h3 className="font-medium">Mobile Reading Experience</h3>
                    <p className="text-sm text-muted-foreground">
                      Deploy mobile-optimized reading interface with touch controls and personalization
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Mobile APIs Ready</Badge>
                      <Badge variant="outline">Analytics Infrastructure Complete</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-full text-sm font-medium">
                    3
                  </div>
                  <div>
                    <h3 className="font-medium">Integration & Testing</h3>
                    <p className="text-sm text-muted-foreground">
                      Comprehensive testing and integration with existing platform features
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">User Testing</Badge>
                      <Badge variant="outline">Performance Optimization</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Success Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Expected Success Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <BookOpen className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <p className="font-medium">Content Discovery</p>
                  <p className="text-sm text-muted-foreground">+40% improvement</p>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <p className="font-medium">Mobile Engagement</p>
                  <p className="text-sm text-muted-foreground">+60% time on platform</p>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <p className="font-medium">User Satisfaction</p>
                  <p className="text-sm text-muted-foreground">+35% rating increase</p>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <Target className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                  <p className="font-medium">Task Completion</p>
                  <p className="text-sm text-muted-foreground">+50% efficiency</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content-organization">
          <ContentOrganization />
        </TabsContent>

        <TabsContent value="mobile-reading">
          <MobileReadingExperience />
        </TabsContent>
      </Tabs>
    </div>
  );
}