import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';

import { useEnhancedTheme } from './enhanced-theme-provider';
import type { ThemeSettings } from './enhanced-theme-provider';
import { ThemeStatusIndicator } from './theme-status-indicator';
import { CustomThemeBuilder } from './custom-theme-builder';
import { useAuth } from '@/hooks/useAuth';
import { getUserTier, TIER_COLORS } from '@/lib/subscription-utils';
import { useToast } from '@/hooks/use-toast';
import { Palette, Sun, Moon, Eye, Type, Zap, Clock, Star, Lock, CheckCircle, Sparkles } from 'lucide-react';

export function ThemeCustomizationPanel() {
  const { settings, updateSettings, previewTheme, resetPreview, currentTheme } = useEnhancedTheme();
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'themes' | 'personalization' | 'accessibility' | 'advanced'>('themes');

  const userTier = user ? getUserTier(user as any) : 'free';
  const tierColors = TIER_COLORS[userTier];
  const isFoundingMember = (user?.isFoundingAuthor || user?.isFoundingReader) && user?.lifetimeMembership;

  const hasAccess = (requiredTier: string) => {
    const tiers = ['free', 'reader', 'author', 'self_publisher', 'publisher', 'platform_owner'];
    const userLevel = tiers.indexOf(userTier);
    const requiredLevel = tiers.indexOf(requiredTier);
    return userLevel >= requiredLevel || isFoundingMember;
  };

  const ThemePreview = ({ 
    theme, 
    onClick, 
    className = '' 
  }: { 
    theme: any; 
    onClick?: () => void; 
    className?: string; 
  }) => (
    <div 
      className={`relative h-20 rounded-lg overflow-hidden border-2 transition-all ${
        currentTheme === theme.id ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-200 hover:border-gray-300'
      } ${className}`}
      onClick={onClick || (() => {
        if (hasAccess(theme.tier || 'free')) {
          console.log('Theme preview clicked:', theme.id);
          // Set as base theme immediately and disable time-adaptive if it's enabled
          updateSettings({ 
            baseTheme: theme.id as any,
            // Disable time-adaptive when user makes manual selection
            timeAdaptive: 'manual'
          });
          previewTheme(theme.id);
        }
      })}
    >
      <div className={`h-full w-full ${theme.preview}`}>
        <div className="p-2 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="w-8 h-2 bg-current opacity-70 rounded"></div>
            {theme.tier && !hasAccess(theme.tier) && (
              <Lock className="w-3 h-3 text-gray-400" />
            )}
          </div>
          <div className="space-y-1">
            <div className="w-12 h-1 bg-current opacity-50 rounded"></div>
            <div className="w-8 h-1 bg-current opacity-30 rounded"></div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Palette className="w-6 h-6" />
            Theme Customization
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Personalize your BookBridge experience with themes and customizations
          </p>
        </div>
        {isFoundingMember && (
          <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-200">
            <Star className="w-3 h-3 mr-1" />
            Founding Member Access
          </Badge>
        )}
      </div>

      {/* Tier Status */}
      <Card className={`glass-card border-l-4 ${tierColors.borderClass}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-full ${tierColors.bgClass}`}></div>
            <div>
              <p className="font-medium">Current Tier: {userTier.replace('_', ' ').toUpperCase()}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                5 themes available • Premium themes unlock at higher tiers
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-white/60 dark:bg-gray-800/60 backdrop-blur-md p-1 rounded-xl border border-white/20 dark:border-gray-700/30 shadow-lg">
        {[
          { id: 'themes', label: 'Themes', icon: Sun },
          { id: 'personalization', label: 'Personal', icon: Palette },
          { id: 'accessibility', label: 'Accessibility', icon: Eye },
          { id: 'advanced', label: 'Advanced', icon: Zap }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-white/90 dark:bg-gray-700/90 backdrop-blur-md text-gray-900 dark:text-gray-100 shadow-lg border border-white/30 dark:border-gray-600/30'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-white/50 dark:hover:bg-gray-700/50'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'themes' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Available Themes</CardTitle>
              <CardDescription>
                Choose from our collection of carefully crafted themes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[
                  { id: 'blue-hour', name: 'Blue Hour', tier: 'free', description: 'Deep blue tones for evening sessions', preview: 'bg-blue-950 text-blue-100' },
                  { id: 'light', name: 'Light Classic', tier: 'free', description: 'Clean, professional white background', preview: 'bg-white text-gray-900' },
                  { id: 'dark', name: 'Dark Premium', tier: 'free', description: 'Sophisticated dark mode', preview: 'bg-gray-900 text-gray-100' },
                  { id: 'warm', name: 'Warm Reading', tier: 'free', description: 'Sepia tones for reading comfort', preview: 'bg-amber-50 text-amber-900' },
                  { id: 'contrast', name: 'High Contrast', tier: 'reader', description: 'Accessibility-focused', preview: 'bg-black text-white' },
                  { id: 'forest', name: 'Forest Retreat', tier: 'author', description: 'Natural green tones', preview: 'bg-emerald-950 text-emerald-100' },
                  { id: 'lavender', name: 'Lavender Dreams', tier: 'author', description: 'Soft purple hues', preview: 'bg-purple-950 text-purple-100' },
                  { id: 'rose', name: 'Rose Gold', tier: 'self_publisher', description: 'Elegant pink tones', preview: 'bg-pink-950 text-pink-100' },
                  { id: 'ocean', name: 'Ocean Depths', tier: 'self_publisher', description: 'Deep sea blues', preview: 'bg-cyan-950 text-cyan-100' },
                  { id: 'sunset', name: 'Sunset Glow', tier: 'publisher', description: 'Warm orange evening tones', preview: 'bg-orange-950 text-orange-100' },
                  { id: 'midnight', name: 'Midnight Noir', tier: 'publisher', description: 'Pure black with silver', preview: 'bg-zinc-950 text-zinc-100' }
                ].map(theme => (
                  <div key={theme.id} className="space-y-2">
                    <div className="relative">
                      <ThemePreview 
                        theme={theme} 
                        onClick={() => {
                          if (hasAccess(theme.tier || 'free')) {
                            console.log('Theme preview clicked:', theme.id);
                            previewTheme(theme.id);
                          }
                        }}
                        className={hasAccess(theme.tier || 'free') ? 'cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all' : 'cursor-not-allowed opacity-50'}
                      />
                      {!hasAccess(theme.tier || 'free') && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                          <Lock className="w-6 h-6 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm flex items-center gap-2">
                        {theme.name}
                        {theme.tier && !hasAccess(theme.tier) && (
                          <Lock className="w-3 h-3 text-gray-400" />
                        )}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{(theme as any).description}</p>
                      {theme.tier && (
                        <Badge 
                          variant={hasAccess(theme.tier) ? "outline" : "secondary"} 
                          className={`text-xs mt-1 ${!hasAccess(theme.tier) ? 'opacity-50' : ''}`}
                        >
                          {theme.tier.replace('_', ' ')} tier
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Base Theme Selection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Primary Theme</Label>
                <Select 
                  value={settings.baseTheme} 
                  onValueChange={(value) => {
                    console.log('Base theme changed to:', value);
                    updateSettings({ 
                      baseTheme: value as any,
                      // Disable time-adaptive when user makes manual selection (unless selecting system)
                      ...(value !== 'system' ? { timeAdaptive: 'manual' } : {})
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blue-hour">Blue Hour</SelectItem>
                    <SelectItem value="system">System Preference</SelectItem>
                    <SelectItem value="light">Light Classic</SelectItem>
                    <SelectItem value="dark">Dark Premium</SelectItem>
                    <SelectItem value="warm">Warm Reading</SelectItem>
                    {hasAccess('reader') && <SelectItem value="contrast">High Contrast</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'personalization' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Tier Personalization</CardTitle>
              <CardDescription>
                Customize your interface based on your subscription tier
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Tier-Personalized Colors</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Apply your tier colors throughout the interface
                  </p>
                </div>
                <Switch
                  checked={settings.tierTheme === 'tier-personalized'}
                  onCheckedChange={(checked) => 
                    updateSettings({ tierTheme: checked ? 'tier-personalized' : 'none' })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Visual Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Color Intensity</Label>
                <Select 
                  value={settings.colorIntensity} 
                  onValueChange={(value) => updateSettings({ colorIntensity: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="subtle">Subtle</SelectItem>
                    <SelectItem value="vibrant">Vibrant</SelectItem>
                    <SelectItem value="high-contrast">High Contrast</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Animation Level</Label>
                <Select 
                  value={settings.animationLevel} 
                  onValueChange={(value) => updateSettings({ animationLevel: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="reduced">Reduced Motion</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="enhanced">Enhanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'accessibility' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Typography & Reading</CardTitle>
              <CardDescription>
                Adjust text size and reading comfort settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Font Size</Label>
                <Select 
                  value={settings.fontSize} 
                  onValueChange={(value) => updateSettings({ fontSize: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="comfortable">Comfortable</SelectItem>
                    <SelectItem value="large">Large Print</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'advanced' && (
        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle>Time-Based Adaptation</CardTitle>
              <CardDescription>
                Automatically adjust themes based on time of day
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Adaptive Theming
                  </Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Morning bright, evening warm, night dark
                  </p>
                </div>
                <Switch
                  checked={settings.timeAdaptive === 'time-adaptive'}
                  onCheckedChange={(checked) => {
                    console.log('Time adaptive changed to:', checked);
                    updateSettings({ 
                      timeAdaptive: checked ? 'time-adaptive' : 'manual',
                      // If enabling time adaptive, reset to system to allow it to work
                      ...(checked ? { baseTheme: 'system' } : {})
                    });
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {hasAccess('publisher') && (
            <Card>
              <CardHeader>
                <CardTitle>Professional Features</CardTitle>
                <CardDescription>
                  Advanced customization options for professional users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full hover:bg-purple-50 hover:border-purple-300 dark:hover:bg-purple-950 dark:hover:border-purple-700 transition-colors"
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      Custom Theme Builder
                      <Badge className="ml-2">Publisher</Badge>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                    <CustomThemeBuilder />
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-center gap-4">
        <Button 
          onClick={() => {
            console.log('Reset Preview clicked');
            resetPreview();
            // Simple visual feedback
            console.log('Theme preview reset successfully');
          }} 
          variant="outline" 
          size="sm"
          className="border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-700 hover:text-gray-900 shadow-sm transition-all"
        >
          Reset Preview
        </Button>
        <Button 
          onClick={async () => {
            console.log('Apply Changes clicked - Current settings:', settings);
            
            // Force manual mode to ensure user selection persists
            const settingsToApply: ThemeSettings = { 
              ...settings, 
              timeAdaptive: 'manual'
            };
            
            try {
              // First, force apply theme immediately with current settings
              const root = document.documentElement;
              
              // Remove all existing theme classes
              root.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour');
              root.classList.remove('text-compact', 'text-comfortable', 'text-large');
              root.classList.remove('motion-reduced', 'motion-standard', 'motion-enhanced');
              root.classList.remove('colors-subtle', 'colors-vibrant', 'colors-high-contrast');
              
              const effectiveTheme = settingsToApply.baseTheme === 'system' 
                ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
                : settingsToApply.baseTheme;
              
              root.classList.add(effectiveTheme);
              root.classList.add(`text-${settingsToApply.fontSize}`);
              root.classList.add(`motion-${settingsToApply.animationLevel}`);
              root.classList.add(`colors-${settingsToApply.colorIntensity}`);
              
              console.log('Theme applied immediately:', effectiveTheme, 'All themes equally savable:', true);
              
              // Save to localStorage immediately (with manual mode)
              localStorage.setItem('enhanced-theme-settings', JSON.stringify(settingsToApply));
              
              // Save to backend database (with manual mode)
              const response = await fetch('/api/user/theme-preferences', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify({
                  themeSettings: settingsToApply
                })
              });
              
              if (!response.ok) {
                throw new Error('Failed to save theme preferences');
              }
              
              // Trigger context update to sync with provider (using manual mode settings)
              updateSettings(settingsToApply);
              
              // Dispatch custom event for any listeners
              window.dispatchEvent(new CustomEvent('theme-applied', { 
                detail: { theme: effectiveTheme, settings: settingsToApply } 
              }));
              
              console.log('Theme settings saved to database successfully');
              
              // Show success notification
              toast({
                title: "Theme Settings Applied",
                description: `${effectiveTheme} theme applied successfully and saved to your account.`,
                duration: 3000,
              });
              
            } catch (error) {
              console.error('Failed to save theme settings:', error);
              
              // Still apply locally even if backend fails (with manual mode)
              localStorage.setItem('enhanced-theme-settings', JSON.stringify(settingsToApply));
              updateSettings(settingsToApply);
              
              toast({
                title: "Theme Applied Locally",
                description: "Theme changes applied but couldn't save to your account. Changes may not persist across sessions.",
                duration: 5000,
                variant: "destructive",
              });
            }
          }} 
          variant="default" 
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white border border-blue-600 hover:border-blue-700 shadow-sm transition-all"
        >
          Apply Changes
        </Button>
      </div>

      {/* Status Indicator */}
      <ThemeStatusIndicator />
    </div>
  );
}