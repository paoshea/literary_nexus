import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, Crown, Eye, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export function DiscoverCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 mb-8">
      <Card className="border-2 border-blue-300 bg-blue-50 dark:bg-blue-900/20 hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Clock className="h-6 w-6 text-blue-600" />
            <CardTitle className="text-lg">Coming Soon</CardTitle>
          </div>
          <CardDescription>
            Discover upcoming features and platform roadmap
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Explore our exciting roadmap including real-time analytics, AI-powered predictions, 
            community collaboration tools, and advanced publishing features.
          </p>
          <Link href="/coming-soon">
            <Button className="w-full">
              <Eye className="h-4 w-4 mr-2" />
              Explore Features
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card className="border-2 border-purple-300 bg-purple-50 dark:bg-purple-900/20 hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Crown className="h-6 w-6 text-purple-600" />
            <CardTitle className="text-lg">Platform Highlights</CardTitle>
          </div>
          <CardDescription>
            Current features and platform showcases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Discover BookBridge's powerful AI tagging, real-time analytics, 
            collaborative writing tools, and enterprise-grade publishing capabilities.
          </p>
          <Link href="/featuring-now">
            <Button className="w-full" variant="outline">
              <ArrowRight className="h-4 w-4 mr-2" />
              View Highlights
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}