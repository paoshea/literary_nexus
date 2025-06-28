import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThemeCustomizationPanel } from '@/components/theme-customization-panel';
import { ThemeTestPanel } from '@/components/theme-test-panel';
import { useAuth } from '@/hooks/useAuth';
import { getUserTier } from '@/lib/subscription-utils';
import { Palette, Sparkles, Crown, TestTube } from 'lucide-react';

export default function ThemeSettings() {
  const { user } = useAuth();
  const userTier = user ? getUserTier(user as any) : 'free';
  const isFoundingMember = (user?.isFoundingAuthor || user?.isFoundingReader) && user?.lifetimeMembership;
  const [showTesting, setShowTesting] = useState(false);

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
            <Palette className="w-8 h-8 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Theme Customization
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Personalize your BookBridge experience with advanced theming options
            </p>
          </div>
        </div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="glass-card border-l-4 border-l-blue-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-blue-500" />
                <h3 className="font-semibold text-blue-700 dark:text-blue-300">Smart Adaptation</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Themes that adapt to time of day and your reading habits
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-2xl border-l-4 border-l-emerald-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Palette className="w-4 h-4 text-emerald-500" />
                <h3 className="font-semibold text-emerald-700 dark:text-emerald-300">Tier Personalization</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Colors and styles that match your subscription level
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-2xl border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Crown className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-amber-700 dark:text-amber-300">Premium Themes</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Exclusive themes unlock with higher subscription tiers
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Current Status */}
        <Card className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-white/20 dark:border-gray-700/30 shadow-2xl border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    Enhanced Theme System Active
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {isFoundingMember ? 'Founding Member' : userTier.replace('_', ' ').toUpperCase()} tier • 
                    Full customization available
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTesting(!showTesting)}
                  className="text-xs"
                >
                  <TestTube className="w-3 h-3 mr-1" />
                  {showTesting ? 'Hide' : 'Show'} Testing
                </Button>
                <div className="text-right">
                  <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                    Theme Engine v2.0
                  </p>
                  <p className="text-xs text-gray-500">
                    Advanced personalization
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Testing Panel (if enabled) */}
      {showTesting && <ThemeTestPanel />}

      {/* Theme Customization Panel */}
      <ThemeCustomizationPanel />

      {/* Additional Information */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">What's New in Enhanced Themes</CardTitle>
            <CardDescription>
              Advanced features that set BookBridge apart
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Time-Based Adaptation</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Automatically switches to warmer tones in the evening and darker themes at night
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Reading Comfort</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Sepia and warm themes optimized for extended reading sessions
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
              <div>
                <p className="font-medium">Accessibility First</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  High contrast options and typography scaling for all users
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Theme Recommendations</CardTitle>
            <CardDescription>
              Based on your usage patterns and tier
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {userTier === 'free' && (
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="font-medium text-gray-900 dark:text-gray-100">For Free Users</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Try the Warm Reading theme for comfortable browsing sessions
                </p>
              </div>
            )}
            {userTier === 'reader' && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <p className="font-medium text-blue-900 dark:text-blue-100">For Readers</p>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Enable time-adaptive theming for optimal reading throughout the day
                </p>
              </div>
            )}
            {['author', 'self_publisher', 'publisher'].includes(userTier) && (
              <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <p className="font-medium text-purple-900 dark:text-purple-100">For Creators</p>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Use tier-personalized colors to reinforce your professional brand
                </p>
              </div>
            )}
            {isFoundingMember && (
              <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                <p className="font-medium text-purple-900 dark:text-purple-100">Founding Member</p>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  All themes available • Consider custom theme builder for unique branding
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}