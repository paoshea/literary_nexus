import { useEffect, useState } from 'react';
import { useTheme } from './theme-provider';

interface AccessibilitySettings {
  highContrast: boolean;
  reducedMotion: boolean;
  fontSize: 'small' | 'medium' | 'large';
  colorBlindFriendly: boolean;
  focusOutlines: boolean;
}

export function AccessibilityEnhancer() {
  const { theme } = useTheme();
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    reducedMotion: false,
    fontSize: 'medium',
    colorBlindFriendly: false,
    focusOutlines: true
  });

  // Initialize system preferences only once
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const prefersHighContrast = window.matchMedia('(prefers-contrast: high)').matches;
    
    setSettings(prev => ({
      ...prev,
      reducedMotion: prefersReducedMotion,
      highContrast: prefersHighContrast
    }));
  }, []); // Empty dependency array - only run once on mount

  // Apply accessibility classes when settings change
  useEffect(() => {
    const root = document.documentElement;
    
    // High contrast mode
    root.classList.toggle('high-contrast', settings.highContrast);
    
    // Reduced motion
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    
    // Font size
    root.classList.remove('font-small', 'font-medium', 'font-large');
    root.classList.add(`font-${settings.fontSize}`);
    
    // Color blind friendly
    root.classList.toggle('colorblind-friendly', settings.colorBlindFriendly);
    
    // Focus outlines
    root.classList.toggle('enhanced-focus', settings.focusOutlines);
  }, [settings]); // Only run when settings change

  return null; // This component only manages accessibility state
}

// Hook to use accessibility settings
export function useAccessibility() {
  const [settings, setSettings] = useState<AccessibilitySettings>({
    highContrast: false,
    reducedMotion: false,
    fontSize: 'medium',
    colorBlindFriendly: false,
    focusOutlines: true
  });

  const updateSetting = <K extends keyof AccessibilitySettings>(
    key: K, 
    value: AccessibilitySettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return { settings, updateSetting };
}