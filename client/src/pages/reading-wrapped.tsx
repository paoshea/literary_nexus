import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { wrappedWordCount } from "@/lib/wrapped-estimates";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import {
  BookOpen, Flame, Trophy, Star, PenTool, Calendar,
  TrendingUp, Heart, Share2, Download, ChevronRight,
  Clock, Target, Sparkles, Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const YEAR = new Date().getFullYear() - 1;

const PALETTE = [
  "from-purple-600 to-pink-600",
  "from-blue-600 to-cyan-500",
  "from-emerald-500 to-teal-600",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-pink-500",
];

function StatCard({ label, value, icon: Icon, gradient }: { label: string; value: string | number; icon: any; gradient: string }) {
  return (
    <Card className={`bg-gradient-to-br ${gradient} text-white border-0 shadow-lg`}>
      <CardContent className="p-5">
        <Icon className="w-6 h-6 mb-3 opacity-80" />
        <div className="text-3xl font-bold mb-1">{value}</div>
        <div className="text-sm opacity-80">{label}</div>
      </CardContent>
    </Card>
  );
}

function Section({ title, emoji, children }: { title: string; emoji: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
        <span>{emoji}</span> {title}
      </h2>
      {children}
    </div>
  );
}

export default function ReadingWrapped() {
  const { user } = useAuth();
  const { toast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);

  const { data: readingProgress = [] } = useQuery<any[]>({
    queryKey: ["/api/my-reading-progress"],
    enabled: !!user,
  });

  const { data: streakData } = useQuery<any>({
    queryKey: ["/api/gamification/streak"],
    enabled: !!user,
  });

  const { data: achievementStats } = useQuery<any>({
    queryKey: ["/api/achievements/stats"],
    enabled: !!user,
  });

  const { data: myBooks = [] } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
    enabled: !!user,
  });

  const { data: userAchievements = [] } = useQuery<any[]>({
    queryKey: ["/api/achievements/user"],
    enabled: !!user,
  });

  const booksRead = Array.isArray(readingProgress) ? readingProgress.filter((p: any) => (p.progressPercentage || 0) >= 80).length : 0;
  const booksInProgress = Array.isArray(readingProgress) ? readingProgress.filter((p: any) => (p.progressPercentage || 0) > 0 && (p.progressPercentage || 0) < 80).length : 0;
  const booksWritten = Array.isArray(myBooks) ? myBooks.length : 0;
  const writingWords = wrappedWordCount(Array.isArray(myBooks) ? myBooks : []);
  const totalWordsWritten = writingWords.total;
  const writingStreak = streakData?.longestStreak || streakData?.currentStreak || 0;
  const readingStreak = streakData?.longestReadingStreak || streakData?.readingStreak || 0;
  const achievementsEarned = achievementStats?.totalEarned || 0;
  const achievementPoints = achievementStats?.totalPoints || 0;
  const completedAchievements = Array.isArray(userAchievements) ? userAchievements.filter((ua: any) => ua.isCompleted).slice(0, 3) : [];

  const readingTimeHours = Math.round(booksRead * 5.5 + booksInProgress * 2);

  const genres = Array.isArray(readingProgress)
    ? Object.entries(
        readingProgress.reduce((acc: any, p: any) => {
          const genre = p.book?.genre || p.book?.category || "Fiction";
          acc[genre] = (acc[genre] || 0) + 1;
          return acc;
        }, {})
      )
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 4)
    : [];

  const handleShare = () => {
    const text = `My ${YEAR} BookBridge Wrapped: ${booksRead} books read, ${booksWritten} written, ${writingStreak}-day writing streak, ${achievementsEarned} achievements! 📚`;
    if (navigator.share) {
      navigator.share({ title: `My ${YEAR} BookBridge Wrapped`, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        toast({ title: "Copied!", description: "Your Wrapped summary copied to clipboard." });
      });
    }
  };

  const displayName = user
    ? `${(user as any).firstName || (user as any).first_name || ""}`.trim() || user.email?.split("@")[0] || "Reader"
    : "Reader";

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 pt-6">
      {/* Hero */}
      <div
        ref={cardRef}
        className="relative rounded-2xl overflow-hidden mb-8 bg-gradient-to-br from-purple-700 via-pink-600 to-orange-500 text-white p-8 text-center shadow-2xl"
      >
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(ellipse_at_top_right,_#fff_0%,_transparent_60%)]" />
        <Sparkles className="w-8 h-8 mx-auto mb-4 opacity-90" />
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">{YEAR} Wrapped</h1>
        <p className="text-lg opacity-90 mb-1">Your literary year in review</p>
        <p className="text-xl font-semibold">{displayName}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={handleShare} variant="secondary" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30">
            <Share2 className="w-4 h-4 mr-1.5" /> Share
          </Button>
          <Link href="/books">
            <Button size="sm" className="bg-white text-purple-700 hover:bg-white/90">
              <ChevronRight className="w-4 h-4 mr-1.5" /> Keep Reading
            </Button>
          </Link>
        </div>
      </div>

      {/* Overview stats */}
      <Section title="Your Year in Numbers" emoji="📊">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StatCard label="Books Read" value={booksRead} icon={BookOpen} gradient={PALETTE[0]} />
          <StatCard label="Books Written" value={booksWritten} icon={PenTool} gradient={PALETTE[1]} />
          <StatCard label="Estimated Reading Hours" value={readingTimeHours} icon={Clock} gradient={PALETTE[2]} />
          <StatCard label="Achievements" value={achievementsEarned} icon={Trophy} gradient={PALETTE[3]} />
        </div>
        {totalWordsWritten > 0 && (
          <Card className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-amber-200 dark:border-amber-800">
            <CardContent className="p-4 flex items-center gap-3">
              <PenTool className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <div className="text-xl font-bold text-amber-700 dark:text-amber-300">
                  {totalWordsWritten.toLocaleString()} words written{writingWords.estimated ? " (estimated)" : ""}
                </div>
                <div className="text-xs text-amber-600 dark:text-amber-400">
                  Across {booksWritten} book{booksWritten !== 1 ? "s" : ""}{writingWords.estimated ? " · Missing word counts estimated at 1,500 words per chapter." : ""}
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </Section>

      {/* Streaks */}
      {(writingStreak > 0 || readingStreak > 0) && (
        <Section title="Your Dedication" emoji="🔥">
          <div className="grid grid-cols-2 gap-3">
            {writingStreak > 0 && (
              <Card>
                <CardContent className="p-4 text-center">
                  <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-orange-600">{writingStreak}</div>
                  <div className="text-sm text-gray-500">Best writing streak (days)</div>
                </CardContent>
              </Card>
            )}
            {readingStreak > 0 && (
              <Card>
                <CardContent className="p-4 text-center">
                  <BookOpen className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-blue-600">{readingStreak}</div>
                  <div className="text-sm text-gray-500">Best reading streak (days)</div>
                </CardContent>
              </Card>
            )}
          </div>
        </Section>
      )}

      {/* Genres */}
      {genres.length > 0 && (
        <Section title="Your Literary Taste" emoji="📖">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Top genres this year</p>
              <div className="space-y-3">
                {genres.map(([genre, count], i) => {
                  const max = (genres[0]?.[1] as number) || 1;
                  const pct = Math.round(((count as number) / (max as number)) * 100);
                  return (
                    <div key={genre}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{genre}</span>
                        <span className="text-xs text-gray-500">{count} book{(count as number) !== 1 ? "s" : ""}</span>
                      </div>
                      <Progress value={pct} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </Section>
      )}

      {/* Achievements */}
      {achievementsEarned > 0 && (
        <Section title="Hall of Fame" emoji="🏆">
          <Card className="mb-3">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-2xl font-bold">{achievementPoints.toLocaleString()} pts</div>
                  <div className="text-sm text-gray-500">Total achievement points</div>
                </div>
                <Award className="w-10 h-10 text-yellow-500" />
              </div>
              {completedAchievements.length > 0 && (
                <div className="space-y-2">
                  {completedAchievements.map((ua: any) => (
                    <div key={ua.achievement?.id} className="flex items-center gap-2 text-sm">
                      <Star className="w-4 h-4 text-yellow-500 shrink-0" />
                      <span>{ua.achievement?.name}</span>
                      <Badge variant="secondary" className="ml-auto text-xs">{ua.achievement?.tier}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Section>
      )}

      {/* Empty state */}
      {booksRead === 0 && booksWritten === 0 && (
        <Card className="text-center p-8">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">Your journey starts now</h3>
          <p className="text-gray-500 text-sm mb-4">
            No activity recorded yet for {YEAR}. Start reading or writing to build your story.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/books">
              <Button size="sm"><BookOpen className="w-4 h-4 mr-1.5" /> Browse Books</Button>
            </Link>
            <Link href="/create-book">
              <Button size="sm" variant="outline"><PenTool className="w-4 h-4 mr-1.5" /> Start Writing</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Footer CTA */}
      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500 mb-3">Make {new Date().getFullYear()} even better</p>
        <div className="flex flex-wrap gap-2 justify-center">
          <Link href="/books">
            <Button variant="outline" size="sm"><BookOpen className="w-4 h-4 mr-1.5" /> Read More</Button>
          </Link>
          <Link href="/author-gamification">
            <Button variant="outline" size="sm"><Target className="w-4 h-4 mr-1.5" /> Set Goals</Button>
          </Link>
          <Link href="/achievements-dashboard">
            <Button variant="outline" size="sm"><Trophy className="w-4 h-4 mr-1.5" /> Achievements</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
