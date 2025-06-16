import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, Users, Star, Crown } from "lucide-react";

interface FoundingMemberLimits {
  authorsCount: number;
  readersCount: number;
  authorsLimit: number;
  readersLimit: number;
  foundingMembersEnabled: boolean;
  totalCount: number;
  totalLimit: number;
}

export default function FoundingMembersShowcase() {
  const [limits, setLimits] = useState<FoundingMemberLimits | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicData();
  }, []);

  const fetchPublicData = async () => {
    try {
      setLoading(true);
      // Fetch public founding member statistics (only counts, no personal data)
      const response = await fetch('/api/founding-members/public-stats');
      if (response.ok) {
        const data = await response.json();
        setLimits(data.limits);
      }
    } catch (error) {
      console.error('Error fetching public founding member data:', error);
      // Set default values if API fails
      setLimits({
        authorsCount: 5,
        readersCount: 0,
        authorsLimit: 100,
        readersLimit: 100,
        foundingMembersEnabled: true,
        totalCount: 5,
        totalLimit: 200
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-16">
          <div className="flex items-center justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Crown className="h-12 w-12 text-yellow-500 mr-4" />
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Founding Members
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-8">
            Join our exclusive community of founding members and help shape the future of collaborative writing and reading. 
            Get lifetime access to premium features and be part of BookBridge's founding story.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <div className="bg-white dark:bg-gray-800 rounded-lg px-6 py-3 shadow-lg">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                <span className="font-semibold text-gray-900 dark:text-white">Lifetime Access</span>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg px-6 py-3 shadow-lg">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-500" />
                <span className="font-semibold text-gray-900 dark:text-white">Exclusive Community</span>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-lg px-6 py-3 shadow-lg">
              <div className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-purple-500" />
                <span className="font-semibold text-gray-900 dark:text-white">Founding Recognition</span>
              </div>
            </div>
          </div>
        </div>

        {/* Current Founding Members Stats */}
        {limits && (
          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
              Current Founding Members
            </h2>
            <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
              <Card className="bg-blue-50 dark:bg-blue-950/20 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                        Founding Authors
                      </p>
                      <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                        {limits.authorsCount} / {limits.authorsLimit}
                      </p>
                    </div>
                    <TrendingUp className="h-10 w-10 text-blue-500" />
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min((limits.authorsCount / limits.authorsLimit) * 100, 100)}%`
                        }}
                      />
                    </div>
                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                      {Math.round((limits.authorsCount / limits.authorsLimit) * 100)}% filled
                    </p>
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mt-4">
                    Join our exclusive community of founding authors and get lifetime access to all premium features.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-green-50 dark:bg-green-950/20 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">
                        Founding Readers
                      </p>
                      <p className="text-3xl font-bold text-green-900 dark:text-green-100">
                        {limits.readersCount} / {limits.readersLimit}
                      </p>
                    </div>
                    <TrendingUp className="h-10 w-10 text-green-500" />
                  </div>
                  <div className="mt-4">
                    <div className="w-full bg-green-200 dark:bg-green-800 rounded-full h-3">
                      <div
                        className="bg-green-600 h-3 rounded-full transition-all duration-500"
                        style={{
                          width: `${limits.readersLimit > 0 ? Math.min((limits.readersCount / limits.readersLimit) * 100, 100) : 0}%`
                        }}
                      />
                    </div>
                    <p className="text-xs text-green-600 dark:text-green-400 mt-2">
                      {limits.readersLimit > 0 ? Math.round((limits.readersCount / limits.readersLimit) * 100) : 0}% filled
                    </p>
                  </div>
                  <p className="text-sm text-green-700 dark:text-green-300 mt-4">
                    {limits.readersCount === 0 ? "Be the first founding reader!" : "Join our founding readers community with exclusive benefits."}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
            Join Our Founding Community
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            Don't miss your chance to be part of BookBridge's founding story. Choose your path and get lifetime access to all premium features.
          </p>
          <div className="grid gap-6 md:grid-cols-3 max-w-4xl mx-auto">
            <Card className="hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <CardHeader>
                <CardTitle className="text-xl text-blue-600">Founding Reader</CardTitle>
                <CardDescription>Perfect for book lovers who want to discover and engage with content</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => window.location.href = '/signup?role=reader'}>
                  Join as Reader
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 transform hover:scale-105 border-2 border-purple-200">
              <CardHeader>
                <CardTitle className="text-xl text-purple-600">Founding Author</CardTitle>
                <CardDescription>For writers who want to create, collaborate, and publish their work</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={() => window.location.href = '/signup?role=author'}>
                  Join as Author
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <CardHeader>
                <CardTitle className="text-xl text-orange-600">Publisher Organization</CardTitle>
                <CardDescription>For publishing houses and content organizations</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-orange-600 hover:bg-orange-700" onClick={() => window.location.href = '/signup?role=publisher'}>
                  Join as Publisher
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}