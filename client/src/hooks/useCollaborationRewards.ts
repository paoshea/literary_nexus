import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface ContributionData {
  contributionType: 'chapter_write' | 'peer_review' | 'editing' | 'mentoring' | 'feedback';
  bookId: number;
  chapterId?: number;
  wordCount?: number;
  qualityScore?: number;
  collaborationScore?: number;
  timeSpentMinutes?: number;
  description?: string;
}

interface Achievement {
  id: number;
  achievementType: string;
  title: string;
  description: string;
  pointsAwarded: number;
  badgeColor: string;
  unlockedAt: Date;
}

interface CollaborationStats {
  totalContributions: number;
  totalPointsEarned: number;
  achievements: Achievement[];
  recentRewards: any[];
  contributionBreakdown: {
    chapters: number;
    reviews: number;
    edits: number;
    mentoring: number;
    feedback: number;
  };
}

/** Result the contribute API returns */
interface ContributionResponse {
  newAchievements?: Achievement[];
  contribution?: {
    pointsEarned?: number;
    [key: string]: any;
  };
  [key: string]: any;
}

export function useCollaborationRewards() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [pendingAchievements, setPendingAchievements] = useState<Achievement[]>([]);

  // Fetch user collaboration stats
  const { data: stats, isLoading, refetch } = useQuery<CollaborationStats>({
    queryKey: ['/api/collaboration/stats', user?.id],
    enabled: !!user?.id,
  });

  // Record collaboration contribution
  const contributionMutation = useMutation<ContributionResponse, Error, ContributionData>({
    mutationFn: async (contributionData: ContributionData) => {
      // Ensure apiRequest is typed to return parsed JSON matching ContributionResponse
      const response = await apiRequest('POST', '/api/collaboration/contribute', contributionData);
      return await response.json();
    },
    onSuccess: (data) => {
      // Show achievement notifications
      if (data?.newAchievements && data.newAchievements.length > 0) {
        data.newAchievements.forEach((achievement: Achievement) => {
          toast({
            title: "🏆 Achievement Unlocked!",
            description: `${achievement.title}: ${achievement.description}`,
            duration: 5000,
          });
        });
        setPendingAchievements(data.newAchievements);
      }

      // Show points earned notification
      if (data?.contribution?.pointsEarned) {
        toast({
          title: "Points Earned",
          description: `You earned ${data.contribution.pointsEarned} collaboration points!`,
          duration: 3000,
        });
      }

      // Refresh stats
      queryClient.invalidateQueries({ queryKey: ['/api/collaboration/stats'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record contribution",
        variant: "destructive",
      });
    },
  });

  // Auto-record contributions for certain actions
  const recordContribution = async (contributionData: ContributionData) => {
    return contributionMutation.mutateAsync(contributionData);
  };

  // Record chapter completion
  const recordChapterCompletion = async (bookId: number, chapterId: number, wordCount: number, timeSpentMinutes: number) => {
    return recordContribution({
      contributionType: 'chapter_write',
      bookId,
      chapterId,
      wordCount,
      timeSpentMinutes,
      qualityScore: 4.0, // Default quality score
      collaborationScore: 3.5, // Default collaboration score
      description: `Completed chapter ${chapterId} with ${wordCount} words`
    });
  };

  // Record peer review
  const recordPeerReview = async (bookId: number, chapterId: number, qualityScore: number) => {
    return recordContribution({
      contributionType: 'peer_review',
      bookId,
      chapterId,
      qualityScore,
      collaborationScore: 4.0,
      description: `Provided peer review for chapter ${chapterId}`
    });
  };

  // Record editing contribution
  const recordEditing = async (bookId: number, chapterId: number, timeSpentMinutes: number) => {
    return recordContribution({
      contributionType: 'editing',
      bookId,
      chapterId,
      timeSpentMinutes,
      qualityScore: 3.5,
      collaborationScore: 3.0,
      description: `Edited chapter ${chapterId} for ${timeSpentMinutes} minutes`
    });
  };

  // Record mentoring session
  const recordMentoring = async (bookId: number, timeSpentMinutes: number, menteeName: string) => {
    return recordContribution({
      contributionType: 'mentoring',
      bookId,
      timeSpentMinutes,
      qualityScore: 4.0,
      collaborationScore: 5.0,
      description: `Mentored ${menteeName} for ${timeSpentMinutes} minutes`
    });
  };

  // Record feedback given
  const recordFeedback = async (bookId: number, chapterId: number) => {
    return recordContribution({
      contributionType: 'feedback',
      bookId,
      chapterId,
      qualityScore: 3.0,
      collaborationScore: 3.5,
      description: `Provided feedback for chapter ${chapterId}`
    });
  };

  // Calculate user level based on total points
  const getCurrentLevel = (totalPoints: number) => {
    if (totalPoints >= 10000) return { level: 10, title: "Master Collaborator" };
    if (totalPoints >= 7500) return { level: 9, title: "Expert Mentor" };
    if (totalPoints >= 5000) return { level: 8, title: "Senior Writer" };
    if (totalPoints >= 3500) return { level: 7, title: "Experienced Author" };
    if (totalPoints >= 2500) return { level: 6, title: "Skilled Contributor" };
    if (totalPoints >= 1500) return { level: 5, title: "Active Writer" };
    if (totalPoints >= 1000) return { level: 4, title: "Emerging Author" };
    if (totalPoints >= 500) return { level: 3, title: "Dedicated Writer" };
    if (totalPoints >= 250) return { level: 2, title: "Aspiring Author" };
    return { level: 1, title: "Novice Writer" };
  };

  // Get next level requirements
  const getNextLevelRequirements = (totalPoints: number) => {
    const levelThresholds = [250, 500, 1000, 1500, 2500, 3500, 5000, 7500, 10000];
    const nextThreshold = levelThresholds.find(threshold => threshold > totalPoints);
    return nextThreshold ? nextThreshold - totalPoints : 0;
  };

  // Clear pending achievements
  const clearPendingAchievements = () => {
    setPendingAchievements([]);
  };

  return {
    stats,
    isLoading,
    pendingAchievements,
    recordContribution,
    recordChapterCompletion,
    recordPeerReview,
    recordEditing,
    recordMentoring,
    recordFeedback,
    getCurrentLevel,
    getNextLevelRequirements,
    clearPendingAchievements,
    refetch,
    isRecording: contributionMutation.isPending,
  };
}
