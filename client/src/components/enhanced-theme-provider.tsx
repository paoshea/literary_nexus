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
    category: 'core'
  }
];

const EnhancedThemeContext = createContext<EnhancedThemeContextType | undefined>(undefined);

export function EnhancedThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>({
    baseTheme: 'blue-hour',
    tierTheme: 'tier-personalized',
    timeAdaptive: 'manual',
    animationLevel: 'standard',
    fontSize: 'comfortable',
    colorIntensity: 'vibrant'
  });
  const [previewingTheme, setPreviewingTheme] = useState<string | null>(null);
  
  // Apply initial theme immediately (but check if already set by script in HTML)
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('blue-hour') && !root.classList.contains('dark') && !root.classList.contains('light') && !root.classList.contains('warm') && !root.classList.contains('contrast')) {
      root.classList.add('blue-hour');
    }
  }, []);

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
    } else {
      // First time users get blue-hour (dark) theme by default
      const defaultSettings = {
        baseTheme: 'blue-hour' as BaseTheme,
        tierTheme: 'tier-personalized' as TierTheme,
        timeAdaptive: 'manual' as TimeBasedTheme,
        animationLevel: 'standard' as const,
        fontSize: 'comfortable' as const,
        colorIntensity: 'vibrant' as const
      };
      setSettings(defaultSettings);
      localStorage.setItem('enhanced-theme-settings', JSON.stringify(defaultSettings));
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

  // Get theme CSS variables with proper contrast ratios
  const getThemeVariables = (themeName: string) => {
    const themeVars: Record<string, string> = {};
    
    switch (themeName) {
      case 'light':
        themeVars['--background'] = '0 0% 100%';           // #ffffff
        themeVars['--foreground'] = '222.2 84% 4.9%';      // #09090b - high contrast
        themeVars['--muted'] = '210 40% 96%';              // #f1f5f9
        themeVars['--muted-foreground'] = '215.4 16.3% 46.9%'; // #64748b
        themeVars['--card'] = '0 0% 100%';                 // #ffffff
        themeVars['--card-foreground'] = '222.2 84% 4.9%'; // #09090b
        themeVars['--border'] = '214.3 31.8% 91.4%';       // #e2e8f0
        themeVars['--primary'] = '222.2 47.4% 11.2%';      // #18181b
        themeVars['--primary-foreground'] = '210 40% 98%'; // #f8fafc
        break;
      case 'dark':
        themeVars['--background'] = '222.2 84% 4.9%';      // #09090b
        themeVars['--foreground'] = '210 40% 98%';         // #f8fafc - high contrast
        themeVars['--muted'] = '217.2 32.6% 17.5%';        // #1e293b
        themeVars['--muted-foreground'] = '215 20.2% 65.1%'; // #94a3b8
        themeVars['--card'] = '222.2 84% 4.9%';            // #09090b
        themeVars['--card-foreground'] = '210 40% 98%';    // #f8fafc
        themeVars['--border'] = '217.2 32.6% 17.5%';       // #1e293b
        themeVars['--primary'] = '210 40% 98%';            // #f8fafc
        themeVars['--primary-foreground'] = '222.2 47.4% 11.2%'; // #18181b
        break;
      case 'warm':
        themeVars['--background'] = '39 100% 97%';         // #fefbf3
        themeVars['--foreground'] = '30 83% 25%';          // #78350f - strong contrast
        themeVars['--muted'] = '33 100% 91%';              // #fef3cd
        themeVars['--muted-foreground'] = '30 40% 45%';    // #92713a
        themeVars['--card'] = '39 100% 97%';               // #fefbf3
        themeVars['--card-foreground'] = '30 83% 25%';     // #78350f
        themeVars['--border'] = '33 100% 86%';             // #fde68a
        themeVars['--primary'] = '30 83% 35%';             // #a16207
        themeVars['--primary-foreground'] = '39 100% 97%'; // #fefbf3
        break;
      case 'contrast':
        themeVars['--background'] = '0 0% 0%';             // #000000
        themeVars['--foreground'] = '0 0% 100%';           // #ffffff - maximum contrast
        themeVars['--muted'] = '0 0% 15%';                 // #262626
        themeVars['--muted-foreground'] = '0 0% 85%';      // #d9d9d9
        themeVars['--card'] = '0 0% 0%';                   // #000000
        themeVars['--card-foreground'] = '0 0% 100%';      // #ffffff
        themeVars['--border'] = '0 0% 25%';                // #404040
        themeVars['--primary'] = '0 0% 100%';              // #ffffff
        themeVars['--primary-foreground'] = '0 0% 0%';     // #000000
        break;
      case 'blue-hour':
        themeVars['--background'] = '222 47% 11%';         // #0f172a
        themeVars['--foreground'] = '213 27% 84%';         // #cbd5e1 - good contrast
        themeVars['--muted'] = '215 25% 20%';              // #334155
        themeVars['--muted-foreground'] = '215 16% 58%';   // #8d99ae
        themeVars['--card'] = '222 47% 11%';               // #0f172a
        themeVars['--card-foreground'] = '213 27% 84%';    // #cbd5e1
        themeVars['--border'] = '215 25% 20%';             // #334155
        themeVars['--primary'] = '213 94% 68%';            // #60a5fa
        themeVars['--primary-foreground'] = '222 47% 11%'; // #0f172a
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
    
    // Gentle theme application without forced events
    if (Object.keys(newSettings).length > 0) {
      setTimeout(() => {
        const event = new CustomEvent('theme-refresh');
        window.dispatchEvent(event);
      }, 50);
    }
  };

  const getAvailableThemes = (): ThemeOption[] => {
    // Return all themes - tier filtering will be handled by ThemeCustomizationPanel
    return THEME_OPTIONS;
  };

  const previewTheme = (themeId: string) => {
    console.log('Previewing theme:', themeId);
    setPreviewingTheme(themeId);
    
    // Auto-reset preview after 8 seconds (shorter duration)
    setTimeout(() => {
      console.log('Auto-resetting preview');
      setPreviewingTheme(null);
    }, 8000);
  };

  const resetPreview = () => {
    console.log('Resetting preview');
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
      currentTheme: THEME_OPTIONS[0].id,
      settings: {
        baseTheme: 'dark',
        tierTheme: 'none',
        timeAdaptive: 'manual',
        animationLevel: 'standard',
        fontSize: 'comfortable',
        colorIntensity: 'vibrant'
      } as ThemeSettings,
      availableThemes: THEME_OPTIONS,
      updateSettings: () => {},
      previewTheme: () => {},
      resetPreview: () => {},
      getRecommendedThemes: () => []
    };
  }
  return context;
};