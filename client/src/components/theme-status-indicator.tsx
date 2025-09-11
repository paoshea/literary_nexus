import React from 'react';
import { Badge } from '@/components/ui/badge';
import { useEnhancedTheme } from './enhanced-theme-provider';
import { Clock, Palette, Eye } from 'lucide-react';

export function ThemeStatusIndicator() {
  const { settings, currentTheme } = useEnhancedTheme();

  const getThemeSource = () => {
    if (settings.timeAdaptive === 'time-adaptive' && settings.baseTheme === 'system') {
      return { source: 'Time Adaptive', icon: Clock, color: 'bg-blue-100 text-blue-800' };
    }
    if (settings.baseTheme === 'system') {
      return { source: 'System Preference', icon: Eye, color: 'bg-gray-100 text-gray-800' };
    }
    return { source: 'Manual Selection', icon: Palette, color: 'bg-green-100 text-green-800' };
  };

  const themeInfo = getThemeSource();
  const ThemeIcon = themeInfo.icon;

  return (
    <div className="text-center space-y-2">
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Active Theme: <span className="font-medium capitalize">
          {typeof currentTheme === 'string' 
            ? currentTheme.replace('-', ' ')
            : currentTheme.name
          }
        </span>
      </div>
      <Badge variant="secondary" className={`${themeInfo.color} inline-flex items-center gap-1`}>
        <ThemeIcon className="w-3 h-3" />
        {themeInfo.source}
      </Badge>
      {settings.timeAdaptive === 'time-adaptive' && settings.baseTheme !== 'system' && (
        <div className="text-xs text-amber-600 dark:text-amber-400">
          Manual theme selection overrides time-adaptive mode
        </div>
      )}
      {settings.timeAdaptive === 'manual' && settings.baseTheme !== 'system' && (
        <div className="text-xs text-green-600 dark:text-green-400">
          Theme locked to your selection
        </div>
      )}
    </div>
  );
}