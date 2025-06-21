import React, { createContext, useContext, useEffect, useState } from 'react';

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
  availableThemes: ThemeOption[];
  previewTheme: (themeId: string) => void;
  resetPreview: () => void;
}

interface ThemeOption {
  id: string;
  name: string;
  description: string;
  preview: string;
  tier?: string;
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
    const applyTheme = () => {
      const currentTheme = getCurrentTheme();
      const root = document.documentElement;
      
      console.log('Applying theme:', currentTheme, 'Settings:', settings);
      
      // Remove all theme classes
      root.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour');
      
      // Apply current theme
      root.classList.add(currentTheme);
      
      // Apply typography scaling
      root.classList.remove('text-compact', 'text-comfortable', 'text-large');
      root.classList.add(`text-${settings.fontSize}`);
      
      // Apply animation preferences
      root.classList.remove('motion-reduced', 'motion-standard', 'motion-enhanced');
      root.classList.add(`motion-${settings.animationLevel}`);
      
      // Apply color intensity
      root.classList.remove('colors-subtle', 'colors-vibrant', 'colors-high-contrast');
      root.classList.add(`colors-${settings.colorIntensity}`);
      
      // Set CSS custom properties for the current theme
      const themeVars = getThemeVariables(currentTheme);
      Object.entries(themeVars).forEach(([property, value]) => {
        root.style.setProperty(property, value);
      });
    };

    applyTheme();
    
    // Listen for manual theme refresh events
    const handleThemeRefresh = () => {
      console.log('Manual theme refresh triggered');
      applyTheme();
    };
    
    window.addEventListener('theme-refresh', handleThemeRefresh);
    
    return () => {
      window.removeEventListener('theme-refresh', handleThemeRefresh);
    };
  }, [settings, previewingTheme]);

  // Get theme CSS variables
  const getThemeVariables = (themeName: string) => {
    const themeVars: Record<string, string> = {};
    
    switch (themeName) {
      case 'light':
        themeVars['--background'] = '#ffffff';
        themeVars['--foreground'] = '#09090b';
        themeVars['--primary'] = '#18181b';
        themeVars['--primary-foreground'] = '#fafafa';
        break;
      case 'dark':
        themeVars['--background'] = '#09090b';
        themeVars['--foreground'] = '#fafafa';
        themeVars['--primary'] = '#fafafa';
        themeVars['--primary-foreground'] = '#09090b';
        break;
      case 'warm':
        themeVars['--background'] = '#fefbf3';
        themeVars['--foreground'] = '#78350f';
        themeVars['--primary'] = '#92400e';
        themeVars['--primary-foreground'] = '#fefbf3';
        break;
      case 'contrast':
        themeVars['--background'] = '#000000';
        themeVars['--foreground'] = '#ffffff';
        themeVars['--primary'] = '#ffffff';
        themeVars['--primary-foreground'] = '#000000';
        break;
      case 'blue-hour':
        themeVars['--background'] = '#0f172a';
        themeVars['--foreground'] = '#e2e8f0';
        themeVars['--primary'] = '#3b82f6';
        themeVars['--primary-foreground'] = '#f8fafc';
        break;
    }
    
    return themeVars;
  };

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
    console.log('Updating settings:', newSettings);
    setSettings(prev => {
      const updated = { ...prev, ...newSettings };
      console.log('New settings state:', updated);
      return updated;
    });
    
    // Force immediate theme application
    setTimeout(() => {
      const event = new CustomEvent('theme-refresh');
      window.dispatchEvent(event);
    }, 100);
  };

  const getAvailableThemes = (): ThemeOption[] => {
    // Return all themes - tier filtering will be handled by ThemeCustomizationPanel
    return THEME_OPTIONS;
  };

  const previewTheme = (themeId: string) => {
    console.log('Previewing theme:', themeId);
    setPreviewingTheme(themeId);
    
    // Force immediate application
    setTimeout(() => {
      const event = new CustomEvent('theme-refresh');
      window.dispatchEvent(event);
    }, 50);
    
    // Auto-reset preview after 10 seconds
    setTimeout(() => {
      console.log('Auto-resetting preview');
      setPreviewingTheme(null);
      // Trigger refresh after reset
      setTimeout(() => {
        const event = new CustomEvent('theme-refresh');
        window.dispatchEvent(event);
      }, 50);
    }, 10000);
  };

  const resetPreview = () => {
    console.log('Resetting preview');
    setPreviewingTheme(null);
    // Force theme refresh after reset
    setTimeout(() => {
      const event = new CustomEvent('theme-refresh');
      window.dispatchEvent(event);
    }, 50);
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