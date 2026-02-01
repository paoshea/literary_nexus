import React, { createContext, useContext, useEffect, useState } from 'react';

type BaseTheme = 'light' | 'dark' | 'warm' | 'contrast' | 'blue-hour' | 'forest' | 'lavender' | 'rose' | 'ocean' | 'sunset' | 'midnight' | 'system';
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
  },
  {
    id: 'forest',
    name: 'Forest Retreat',
    description: 'Natural green tones for focused writing',
    preview: 'bg-emerald-950 text-emerald-100',
    category: 'tier',
    tier: 'author'
  },
  {
    id: 'lavender',
    name: 'Lavender Dreams',
    description: 'Soft purple hues for creative inspiration',
    preview: 'bg-purple-950 text-purple-100',
    category: 'tier',
    tier: 'author'
  },
  {
    id: 'rose',
    name: 'Rose Gold',
    description: 'Elegant pink tones with golden accents',
    preview: 'bg-pink-950 text-pink-100',
    category: 'tier',
    tier: 'self_publisher'
  },
  {
    id: 'ocean',
    name: 'Ocean Depths',
    description: 'Deep sea blues for immersive reading',
    preview: 'bg-cyan-950 text-cyan-100',
    category: 'tier',
    tier: 'self_publisher'
  },
  {
    id: 'sunset',
    name: 'Sunset Glow',
    description: 'Warm orange and amber evening tones',
    preview: 'bg-orange-950 text-orange-100',
    category: 'tier',
    tier: 'publisher'
  },
  {
    id: 'midnight',
    name: 'Midnight Noir',
    description: 'Pure black with silver accents',
    preview: 'bg-zinc-950 text-zinc-100',
    category: 'tier',
    tier: 'publisher'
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
      
      // Remove all theme classes (including premium themes)
      root.classList.remove('light', 'dark', 'warm', 'contrast', 'blue-hour', 'forest', 'lavender', 'rose', 'ocean', 'sunset', 'midnight');
      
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
      case 'forest':
        themeVars['--background'] = '155 50% 8%';          // #0f1a14
        themeVars['--foreground'] = '152 76% 90%';         // #d1fae5
        themeVars['--muted'] = '155 35% 12%';              // #14291e
        themeVars['--muted-foreground'] = '152 35% 65%';   // #6ee7b7
        themeVars['--card'] = '155 35% 12%';               // #14291e
        themeVars['--card-foreground'] = '152 76% 90%';    // #d1fae5
        themeVars['--border'] = '155 40% 18%';             // #166534
        themeVars['--primary'] = '160 84% 39%';            // #10b981
        themeVars['--primary-foreground'] = '0 0% 100%';   // #ffffff
        break;
      case 'lavender':
        themeVars['--background'] = '270 35% 12%';         // #1a1625
        themeVars['--foreground'] = '270 100% 95%';        // #f3e8ff
        themeVars['--muted'] = '270 40% 20%';              // #2e2145
        themeVars['--muted-foreground'] = '270 67% 82%';   // #d8b4fe
        themeVars['--card'] = '270 40% 20%';               // #2e2145
        themeVars['--card-foreground'] = '270 100% 95%';   // #f3e8ff
        themeVars['--border'] = '270 50% 34%';             // #4c2a85
        themeVars['--primary'] = '270 91% 65%';            // #a855f7
        themeVars['--primary-foreground'] = '0 0% 100%';   // #ffffff
        break;
      case 'rose':
        themeVars['--background'] = '345 20% 10%';         // #1f1517
        themeVars['--foreground'] = '330 100% 95%';        // #fce7f3
        themeVars['--muted'] = '340 25% 19%';              // #3b2731
        themeVars['--muted-foreground'] = '330 90% 82%';   // #f9a8d4
        themeVars['--card'] = '340 25% 19%';               // #3b2731
        themeVars['--card-foreground'] = '330 100% 95%';   // #fce7f3
        themeVars['--border'] = '335 55% 28%';             // #6b2044
        themeVars['--primary'] = '330 81% 60%';            // #ec4899
        themeVars['--primary-foreground'] = '0 0% 100%';   // #ffffff
        break;
      case 'ocean':
        themeVars['--background'] = '205 55% 10%';         // #0c1929
        themeVars['--foreground'] = '199 95% 93%';         // #e0f2fe
        themeVars['--muted'] = '205 60% 17%';              // #0f2847
        themeVars['--muted-foreground'] = '199 92% 74%';   // #7dd3fc
        themeVars['--card'] = '205 60% 17%';               // #0f2847
        themeVars['--card-foreground'] = '199 95% 93%';    // #e0f2fe
        themeVars['--border'] = '205 75% 23%';             // #0e4166
        themeVars['--primary'] = '199 89% 48%';            // #0ea5e9
        themeVars['--primary-foreground'] = '0 0% 100%';   // #ffffff
        break;
      case 'sunset':
        themeVars['--background'] = '20 24% 9%';           // #1c1412
        themeVars['--foreground'] = '45 100% 93%';         // #fef3c7
        themeVars['--muted'] = '25 28% 14%';               // #2d211b
        themeVars['--muted-foreground'] = '42 94% 63%';    // #fcd34d
        themeVars['--card'] = '25 28% 14%';                // #2d211b
        themeVars['--card-foreground'] = '45 100% 93%';    // #fef3c7
        themeVars['--border'] = '30 35% 25%';              // #593d2a
        themeVars['--primary'] = '38 92% 50%';             // #f59e0b
        themeVars['--primary-foreground'] = '20 24% 9%';   // #1c1412
        break;
      case 'midnight':
        themeVars['--background'] = '224 71% 4%';          // #09090b
        themeVars['--foreground'] = '0 0% 98%';            // #fafafa
        themeVars['--muted'] = '240 6% 10%';               // #18181b
        themeVars['--muted-foreground'] = '240 5% 64%';    // #a1a1aa
        themeVars['--card'] = '240 6% 10%';                // #18181b
        themeVars['--card-foreground'] = '0 0% 98%';       // #fafafa
        themeVars['--border'] = '240 4% 16%';              // #27272a
        themeVars['--primary'] = '0 0% 90%';               // #e4e4e7
        themeVars['--primary-foreground'] = '224 71% 4%';  // #09090b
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
      currentTheme: THEME_OPTIONS[0],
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