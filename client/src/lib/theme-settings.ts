export const THEME_CLASSES = [
  'light', 'dark', 'warm', 'contrast', 'blue-hour', 'forest',
  'lavender', 'rose', 'ocean', 'sunset', 'midnight',
] as const;

export type BaseTheme = typeof THEME_CLASSES[number] | 'system';
export interface ThemeSettings {
  baseTheme: BaseTheme;
  tierTheme: 'tier-personalized' | 'none';
  timeAdaptive: 'time-adaptive' | 'manual';
  animationLevel: 'reduced' | 'standard' | 'enhanced';
  fontSize: 'compact' | 'comfortable' | 'large';
  colorIntensity: 'subtle' | 'vibrant' | 'high-contrast';
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  baseTheme: 'blue-hour',
  tierTheme: 'tier-personalized',
  timeAdaptive: 'manual',
  animationLevel: 'standard',
  fontSize: 'comfortable',
  colorIntensity: 'vibrant',
};

const choices = {
  baseTheme: [...THEME_CLASSES, 'system'],
  tierTheme: ['tier-personalized', 'none'],
  timeAdaptive: ['time-adaptive', 'manual'],
  animationLevel: ['reduced', 'standard', 'enhanced'],
  fontSize: ['compact', 'comfortable', 'large'],
  colorIntensity: ['subtle', 'vibrant', 'high-contrast'],
};

export function loadThemeSettings(): ThemeSettings {
  const settings = { ...DEFAULT_THEME_SETTINGS };
  try {
    const stored = localStorage.getItem('enhanced-theme-settings');
    const parsed = stored ? JSON.parse(stored) : { baseTheme: localStorage.getItem('theme') };
    if (parsed && typeof parsed === 'object') {
      for (const key of Object.keys(choices) as Array<keyof ThemeSettings>) {
        if ((choices[key] as readonly unknown[]).includes(parsed[key])) {
          Object.assign(settings, { [key]: parsed[key] });
        }
      }
    }
  } catch {
    // Blocked storage or malformed settings must not prevent the app loading.
  }
  return settings;
}

export function persistThemeSettings(settings: ThemeSettings) {
  try {
    localStorage.setItem('enhanced-theme-settings', JSON.stringify(settings));
  } catch {
    // Themes remain usable in browsers where persistent storage is unavailable.
  }
}
