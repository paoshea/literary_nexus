import React, { createContext, useContext, useEffect, useState } from 'react';
import { getUserTier, TIER_COLORS, type SubscriptionTier } from '@/lib/subscription-utils';
import { useAuth } from '@/hooks/useAuth';

type BaseTheme = 'light' | 'dark' | 'warm' | 'contrast' | 'blue-hour' | 'system';
type TierTheme = 'tier-personalized' | 'none';
type TimeBasedTheme = 'time-adaptive' | 'manual';

export interface ThemeSettings {
  baseTheme: BaseTheme;
  tierTheme: TierTheme;
  timeAdaptive: TimeBasedTheme;
  animationLevel: 'reduced' | 'standard' | 'enhanced';
  fontSize: 'compact' | 'comfortable' | 'large';
  colorIntensity: 'subtle' | 'vibrant' | 'high-contrast';
}

interface EnhancedThemeContextType {
  settings: ThemeSettings;
  updateSettings: (newSettings: Partial<ThemeSettings>) => void;
  currentTheme: string;
  availableThemes: ThemeOption[];
  previewTheme: (themeId: string) => void;
  resetPreview: () => void;
}

interface ThemeOption {
  id: string;
  name: string;
  description: string;
  preview: string;
  tier?: SubscriptionTier;
  category: 'core' | 'tier' | 'time' | 'accessibility';
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'light',
    name: 'Light Classic',
    description: 'Clean, professional white background',
    preview: 'bg-white text-gray-900',
    category: 'core'
  },
  {
    id: 'dark',
    name: 'Dark Premium',
    description: 'Sophisticated dark mode with subtle gradients',
    preview: 'bg-gray-900 text-gray-100',
    category: 'core'
  },
  {
    id: 'warm',
    name: 'Warm Reading',
    description: 'Sepia tones optimized for reading comfort',
    preview: 'bg-amber-50 text-amber-900',
    category: 'core'
  },
  {
    id: 'contrast',
    name: 'High Contrast',
    description: 'Accessibility-focused with strong contrast',
    preview: 'bg-black text-white',
    category: 'accessibility',
    tier: 'reader'
  },
  {
    id: 'blue-hour',
    name: 'Blue Hour',
    description: 'Deep blue tones for evening sessions',
    preview: 'bg-blue-950 text-blue-100',
    category: 'core',
    tier: 'author'
  }
];

const EnhancedThemeContext = createContext<EnhancedThemeContextType | undefined>(undefined);

export function EnhancedThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>({
    baseTheme: 'system',
    tierTheme: 'tier-personalized',
    timeAdaptive: 'time-adaptive',
    animationLevel: 'standard',
    fontSize: 'comfortable',
    colorIntensity: 'vibrant'
  });
  const [previewingTheme, setPreviewingTheme] = useState<string | null>(null);

  // Load settings from localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('enhanced-theme-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Failed to parse theme settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('enhanced-theme-settings', JSON.stringify(settings));
  }, [settings]);

  // Get current effective theme
  const getCurrentTheme = (): string => {
    if (previewingTheme) return previewingTheme;

    // Time-based adaptation
    if (settings.timeAdaptive === 'time-adaptive') {
      const hour = new Date().getHours();
      if (hour >= 20 || hour < 6) return 'dark'; // Night
      if (hour >= 6 && hour < 10) return 'light'; // Morning
      if (hour >= 16 && hour < 20) return 'warm'; // Evening
    }

    // System preference
    if (settings.baseTheme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    return settings.baseTheme;
  };

  // Apply theme to document
  useEffect(() => {
    const currentTheme = getCurrentTheme();
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour');
    
    // Apply current theme
    root.classList.add(currentTheme);
    
    // Apply tier-specific styling
    if (settings.tierTheme === 'tier-personalized' && user) {
      const userTier = getUserTier(user);
      const tierColors = TIER_COLORS[userTier];
      
      if (tierColors) {
        root.style.setProperty('--tier-primary', tierColors.primary);
        root.style.setProperty('--tier-accent', tierColors.accent);
        root.style.setProperty('--tier-light', tierColors.light);
      }
    }
    
    // Apply typography scaling
    root.classList.remove('text-compact', 'text-comfortable', 'text-large');
    root.classList.add(`text-${settings.fontSize}`);
    
    // Apply animation preferences
    root.classList.remove('motion-reduced', 'motion-standard', 'motion-enhanced');
    root.classList.add(`motion-${settings.animationLevel}`);
    
    // Apply color intensity
    root.classList.remove('colors-subtle', 'colors-vibrant', 'colors-high-contrast');
    root.classList.add(`colors-${settings.colorIntensity}`);
    
  }, [settings, user, previewingTheme]);

  // Listen for system theme changes
  useEffect(() => {
    if (settings.baseTheme !== 'system') return;
    
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const currentTheme = getCurrentTheme();
      document.documentElement.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour');
      document.documentElement.classList.add(currentTheme);
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [settings.baseTheme]);

  // Time-based theme updates
  useEffect(() => {
    if (settings.timeAdaptive !== 'time-adaptive') return;
    
    const checkTime = () => {
      const currentTheme = getCurrentTheme();
      document.documentElement.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour');
      document.documentElement.classList.add(currentTheme);
    };
    
    // Check every hour
    const interval = setInterval(checkTime, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, [settings.timeAdaptive]);

  const updateSettings = (newSettings: Partial<ThemeSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const getAvailableThemes = (): ThemeOption[] => {
    if (!user) return THEME_OPTIONS.filter(theme => !theme.tier);
    
    const userTier = getUserTier(user);
    const tierLevel = ['free', 'reader', 'author', 'self_publisher', 'publisher', 'platform_owner'].indexOf(userTier);
    
    return THEME_OPTIONS.filter(theme => {
      if (!theme.tier) return true;
      const requiredLevel = ['free', 'reader', 'author', 'self_publisher', 'publisher', 'platform_owner'].indexOf(theme.tier);
      return tierLevel >= requiredLevel;
    });
  };

  const previewTheme = (themeId: string) => {
    setPreviewingTheme(themeId);
    // Auto-reset preview after 10 seconds
    setTimeout(() => setPreviewingTheme(null), 10000);
  };

  const resetPreview = () => {
    setPreviewingTheme(null);
  };

  const value: EnhancedThemeContextType = {
    settings,
    updateSettings,
    currentTheme: getCurrentTheme(),
    availableThemes: getAvailableThemes(),
    previewTheme,
    resetPreview
  };

  return (
    <EnhancedThemeContext.Provider value={value}>
      {children}
    </EnhancedThemeContext.Provider>
  );
}

export const useEnhancedTheme = () => {
  const context = useContext(EnhancedThemeContext);
  if (!context) {
    console.error('useEnhancedTheme hook called outside of EnhancedThemeProvider');
    // Provide fallback values to prevent crashes
    return {
      currentTheme: THEME_DEFINITIONS[0],
      settings: {
        selectedTheme: 'light-classic',
        enableTimeAdaptive: false,
        enableTierPersonalization: true,
        typography: { scale: 'comfortable', family: 'inter' },
        animations: { level: 'standard', reduceMotion: false },
        accessibility: { highContrast: false, colorIntensity: 'standard' },
        advanced: { customCSS: '', enablePreview: true }
      } as ThemeSettings,
      updateTheme: () => {},
      updateSettings: () => {},
      previewTheme: () => {},
      resetPreview: () => {},
      getRecommendedThemes: () => []
    };
  }
  return context;
};