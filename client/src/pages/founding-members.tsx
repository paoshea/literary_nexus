import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Crown, Star, Trophy, Users, Clock, Gift } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FoundingMemberStatus {
  isFoundingAuthor: boolean;
  isFoundingReader: boolean;
  foundingMemberNumber: number | null;
  hasLifetimeMembership: boolean;
}

interface EligibilityData {
  authorsRemaining: number;
  readersRemaining: number;
  authorsCount: number;
  readersCount: number;
  authorsAvailable: boolean;
  readersAvailable: boolean;
}

interface FoundingMembers {
  authors: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    foundingMemberNumber: number;
    createdAt: string;
  }>;
  readers: Array<{
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    foundingMemberNumber: number;
    createdAt: string;
  }>;
}

export default function FoundingMembersPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [enrollmentType, setEnrollmentType] = useState<'author' | 'reader' | null>(null);

  // Fetch eligibility data
  const { data: eligibility, isLoading: eligibilityLoading } = useQuery({
    queryKey: ['/api/founding-members/eligibility'],
  });

  // Fetch user's founding status
  const { data: userStatus, isLoading: statusLoading } = useQuery({
    queryKey: ['/api/user/founding-status'],
    enabled: !!user,
  });

  // Fetch all founding members
  const { data: foundingMembers, isLoading: membersLoading } = useQuery({
    queryKey: ['/api/founding-members'],
  });

  // Enrollment mutation
  const enrollMutation = useMutation({
    mutationFn: async (memberType: 'author' | 'reader') => {
      return await apiRequest('POST', '/api/founding-members/enroll', { memberType });
    },
    onSuccess: (data) => {
      toast({
        title: "Congratulations!",
        description: (data as any).message,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/founding-members/eligibility'] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/founding-status'] });
      queryClient.invalidateQueries({ queryKey: ['/api/founding-members'] });
      setEnrollmentType(null);
    },
    onError: (error: any) => {
      toast({
        title: "Enrollment Failed",
        description: error.message || "Failed to enroll as founding member",
        variant: "destructive",
      });
    },
  });

  const handleEnroll = (memberType: 'author' | 'reader') => {
    setEnrollmentType(memberType);
    enrollMutation.mutate(memberType);
  };

  if (eligibilityLoading || statusLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  const isFoundingMember = (userStatus as any)?.isFoundingAuthor || (userStatus as any)?.isFoundingReader;
  const canEnrollAsAuthor = (eligibility as any)?.authorsAvailable && !(userStatus as any)?.isFoundingAuthor && !(userStatus as any)?.isFoundingReader;
  const canEnrollAsReader = (eligibility as any)?.readersAvailable && !(userStatus as any)?.isFoundingReader && !(userStatus as any)?.isFoundingAuthor;

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-2">
          <Crown className="h-8 w-8 text-yellow-500" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
            Founding Members Prize
          </h1>
          <Crown className="h-8 w-8 text-yellow-500" />
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Be among the first 100 authors or 100 readers to join our platform and receive lifetime membership with special recognition!
        </p>
      </div>

      {/* User Status Card */}
      {isFoundingMember && (
        <Card className="border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="h-6 w-6 text-yellow-600" />
              <span>Congratulations, Founding Member!</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Crown className="h-5 w-5 text-yellow-500" />
                <span className="font-semibold">
                  Founding {(userStatus as any)?.isFoundingAuthor ? 'Author' : 'Reader'} #{(userStatus as any)?.foundingMemberNumber}
                </span>
              </div>
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                <Gift className="h-4 w-4 mr-1" />
                Lifetime Membership
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              You have permanent access to all platform features with no subscription fees!
            </p>
          </CardContent>
        </Card>
      )}

      {/* Eligibility Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Authors Program */}
        <Card className={`transition-all ${canEnrollAsAuthor ? 'border-blue-200 hover:border-blue-300' : 'opacity-75'}`}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="h-5 w-5 text-blue-500" />
              <span>Founding Authors</span>
            </CardTitle>
            <CardDescription>
              First 100 authors to publish on our platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{(eligibility as any)?.authorsCount || 0}/100</span>
              </div>
              <Progress 
                value={(((eligibility as any)?.authorsCount || 0) / 100) * 100} 
                className="h-2"
              />
              <p className="text-sm text-muted-foreground">
                {(eligibility as any)?.authorsRemaining || 0} spots remaining
              </p>
            </div>
            
            {canEnrollAsAuthor ? (
              <Button 
                onClick={() => handleEnroll('author')}
                disabled={enrollMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {enrollmentType === 'author' && enrollMutation.isPending ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  <>
                    <Crown className="h-4 w-4 mr-2" />
                    Become Founding Author
                  </>
                )}
              </Button>
            ) : eligibility?.authorsCount >= 100 ? (
              <Button disabled className="w-full">
                <Trophy className="h-4 w-4 mr-2" />
                Author Program Full
              </Button>
            ) : (
              <Button disabled className="w-full">
                Already a Founding Member
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Readers Program */}
        <Card className={`transition-all ${canEnrollAsReader ? 'border-green-200 hover:border-green-300' : 'opacity-75'}`}>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <span>Founding Readers</span>
            </CardTitle>
            <CardDescription>
              First 100 readers to join our community
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{eligibility?.readersCount || 0}/100</span>
              </div>
              <Progress 
                value={((eligibility?.readersCount || 0) / 100) * 100} 
                className="h-2"
              />
              <p className="text-sm text-muted-foreground">
                {eligibility?.readersRemaining || 0} spots remaining
              </p>
            </div>
            
            {canEnrollAsReader ? (
              <Button 
                onClick={() => handleEnroll('reader')}
                disabled={enrollMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {enrollmentType === 'reader' && enrollMutation.isPending ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  <>
                    <Crown className="h-4 w-4 mr-2" />
                    Become Founding Reader
                  </>
                )}
              </Button>
            ) : eligibility?.readersCount >= 100 ? (
              <Button disabled className="w-full">
                <Trophy className="h-4 w-4 mr-2" />
                Reader Program Full
              </Button>
            ) : (
              <Button disabled className="w-full">
                Already a Founding Member
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Benefits Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gift className="h-5 w-5 text-purple-500" />
            <span>Founding Member Benefits</span>
          </CardTitle>
          <CardDescription>
            Exclusive perks for our first 200 community members
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center space-x-2">
                <Crown className="h-4 w-4 text-yellow-500" />
                <span>Lifetime Membership</span>
              </h4>
              <p className="text-sm text-muted-foreground">
                Never pay subscription fees - unlimited access forever
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center space-x-2">
                <Trophy className="h-4 w-4 text-yellow-500" />
                <span>Special Recognition</span>
              </h4>
              <p className="text-sm text-muted-foreground">
                Unique founding member badge and member number
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center space-x-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span>Priority Support</span>
              </h4>
              <p className="text-sm text-muted-foreground">
                Enhanced customer service and feature requests
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold flex items-center space-x-2">
                <Users className="h-4 w-4 text-yellow-500" />
                <span>Exclusive Community</span>
              </h4>
              <p className="text-sm text-muted-foreground">
                Access to founding members-only events and discussions
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Founding Members List */}
      {foundingMembers && (foundingMembers.authors?.length > 0 || foundingMembers.readers?.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-500" />
              <span>Our Founding Members</span>
            </CardTitle>
            <CardDescription>
              Celebrating our early adopters and community builders
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Founding Authors */}
              {foundingMembers.authors?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center space-x-2">
                    <Star className="h-4 w-4 text-blue-500" />
                    <span>Founding Authors ({foundingMembers.authors.length})</span>
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {foundingMembers.authors.map((author) => (
                      <div key={author.id} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                        <div>
                          <span className="font-medium">
                            {author.firstName} {author.lastName}
                          </span>
                          <Badge variant="outline" className="ml-2 text-xs">
                            #{author.foundingMemberNumber}
                          </Badge>
                        </div>
                        <Crown className="h-4 w-4 text-blue-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Founding Readers */}
              {foundingMembers.readers?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center space-x-2">
                    <Users className="h-4 w-4 text-green-500" />
                    <span>Founding Readers ({foundingMembers.readers.length})</span>
                  </h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {foundingMembers.readers.map((reader) => (
                      <div key={reader.id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                        <div>
                          <span className="font-medium">
                            {reader.firstName} {reader.lastName}
                          </span>
                          <Badge variant="outline" className="ml-2 text-xs">
                            #{reader.foundingMemberNumber}
                          </Badge>
                        </div>
                        <Crown className="h-4 w-4 text-green-500" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}