import type { ReactNode } from 'react';
import { useEnhancedTheme } from './enhanced-theme-provider';

type Theme = 'light' | 'dark' | 'system';

// Retained for the existing App wrapper. EnhancedThemeProvider is the single
// owner of root classes and persistence; legacy toggles are adapters to it.
export function ThemeProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

export const useTheme = () => {
  const { settings, currentTheme, updateSettings } = useEnhancedTheme();
  const actualTheme = currentTheme === 'light' || currentTheme === 'warm' ? 'light' : 'dark';
  const theme: Theme = settings.baseTheme === 'system' ? 'system' : actualTheme;
  return {
    theme,
    actualTheme,
    setTheme: (baseTheme: Theme) => updateSettings({ baseTheme, timeAdaptive: 'manual' }),
  };
};
