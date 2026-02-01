import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { 
  Palette, 
  Save, 
  Download, 
  Upload, 
  RotateCcw, 
  Eye, 
  Copy,
  Trash2,
  Plus,
  Check,
  X
} from 'lucide-react';

interface CustomTheme {
  id: string;
  name: string;
  description: string;
  colors: ThemeColors;
  createdAt: string;
  isActive: boolean;
}

interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  ring: string;
}

const DEFAULT_COLORS: ThemeColors = {
  background: '#0f172a',
  foreground: '#f8fafc',
  card: '#1e293b',
  cardForeground: '#f8fafc',
  primary: '#3b82f6',
  primaryForeground: '#ffffff',
  secondary: '#475569',
  secondaryForeground: '#f8fafc',
  muted: '#334155',
  mutedForeground: '#94a3b8',
  accent: '#818cf8',
  accentForeground: '#ffffff',
  border: '#334155',
  ring: '#3b82f6',
};

const PRESET_PALETTES = [
  {
    name: 'Ocean Depths',
    colors: {
      background: '#0c1929',
      foreground: '#e0f2fe',
      card: '#0f2847',
      cardForeground: '#e0f2fe',
      primary: '#0ea5e9',
      primaryForeground: '#ffffff',
      secondary: '#1e3a5f',
      secondaryForeground: '#e0f2fe',
      muted: '#164e63',
      mutedForeground: '#7dd3fc',
      accent: '#38bdf8',
      accentForeground: '#0c1929',
      border: '#0e4166',
      ring: '#0ea5e9',
    }
  },
  {
    name: 'Forest Twilight',
    colors: {
      background: '#0f1a14',
      foreground: '#d1fae5',
      card: '#14291e',
      cardForeground: '#d1fae5',
      primary: '#10b981',
      primaryForeground: '#ffffff',
      secondary: '#1e3d2f',
      secondaryForeground: '#d1fae5',
      muted: '#166534',
      mutedForeground: '#6ee7b7',
      accent: '#34d399',
      accentForeground: '#0f1a14',
      border: '#15472e',
      ring: '#10b981',
    }
  },
  {
    name: 'Sunset Glow',
    colors: {
      background: '#1c1412',
      foreground: '#fef3c7',
      card: '#2d211b',
      cardForeground: '#fef3c7',
      primary: '#f59e0b',
      primaryForeground: '#1c1412',
      secondary: '#44332a',
      secondaryForeground: '#fef3c7',
      muted: '#78350f',
      mutedForeground: '#fcd34d',
      accent: '#fb923c',
      accentForeground: '#1c1412',
      border: '#593d2a',
      ring: '#f59e0b',
    }
  },
  {
    name: 'Lavender Dreams',
    colors: {
      background: '#1a1625',
      foreground: '#f3e8ff',
      card: '#2e2145',
      cardForeground: '#f3e8ff',
      primary: '#a855f7',
      primaryForeground: '#ffffff',
      secondary: '#3b2d5e',
      secondaryForeground: '#f3e8ff',
      muted: '#581c87',
      mutedForeground: '#d8b4fe',
      accent: '#c084fc',
      accentForeground: '#1a1625',
      border: '#4c2a85',
      ring: '#a855f7',
    }
  },
  {
    name: 'Rose Gold',
    colors: {
      background: '#1f1517',
      foreground: '#fce7f3',
      card: '#3b2731',
      cardForeground: '#fce7f3',
      primary: '#ec4899',
      primaryForeground: '#ffffff',
      secondary: '#4c2d3c',
      secondaryForeground: '#fce7f3',
      muted: '#831843',
      mutedForeground: '#f9a8d4',
      accent: '#f472b6',
      accentForeground: '#1f1517',
      border: '#6b2044',
      ring: '#ec4899',
    }
  },
  {
    name: 'Midnight Steel',
    colors: {
      background: '#111827',
      foreground: '#f9fafb',
      card: '#1f2937',
      cardForeground: '#f9fafb',
      primary: '#6366f1',
      primaryForeground: '#ffffff',
      secondary: '#374151',
      secondaryForeground: '#f9fafb',
      muted: '#4b5563',
      mutedForeground: '#9ca3af',
      accent: '#818cf8',
      accentForeground: '#111827',
      border: '#374151',
      ring: '#6366f1',
    }
  },
];

function hexToHsl(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0 0% 0%';
  
  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function ColorPicker({ 
  label, 
  value, 
  onChange, 
  description 
}: { 
  label: string; 
  value: string; 
  onChange: (value: string) => void;
  description?: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <div className="flex items-center gap-2">
          <div 
            className="w-6 h-6 rounded border border-gray-300 dark:border-gray-600"
            style={{ backgroundColor: value }}
          />
          <Input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-12 h-8 p-0 border-0 cursor-pointer"
          />
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-24 h-8 text-xs font-mono"
            placeholder="#000000"
          />
        </div>
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export function CustomThemeBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [themeName, setThemeName] = useState('My Custom Theme');
  const [themeDescription, setThemeDescription] = useState('A personalized theme for my reading experience');
  const [colors, setColors] = useState<ThemeColors>(DEFAULT_COLORS);
  const [savedThemes, setSavedThemes] = useState<CustomTheme[]>([]);
  const [isPreviewActive, setIsPreviewActive] = useState(false);
  const [activeTab, setActiveTab] = useState('colors');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadThemes = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/user/custom-themes', {
          credentials: 'include',
        });
        if (response.ok) {
          const data = await response.json();
          setSavedThemes(data.themes || []);
          localStorage.setItem('custom-themes', JSON.stringify(data.themes || []));
        } else {
          const saved = localStorage.getItem('custom-themes');
          if (saved) {
            setSavedThemes(JSON.parse(saved));
          }
        }
      } catch (e) {
        console.error('Failed to load saved themes from server:', e);
        const saved = localStorage.getItem('custom-themes');
        if (saved) {
          try {
            setSavedThemes(JSON.parse(saved));
          } catch (parseError) {
            console.error('Failed to parse local themes:', parseError);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    loadThemes();
  }, []);

  const updateColor = useCallback((key: keyof ThemeColors, value: string) => {
    setColors(prev => ({ ...prev, [key]: value }));
  }, []);

  const applyPreview = useCallback(() => {
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => {
      const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      root.style.setProperty(`--${cssKey}`, hexToHsl(value));
    });
    setIsPreviewActive(true);
  }, [colors]);

  const resetPreview = useCallback(() => {
    const root = document.documentElement;
    const savedSettings = localStorage.getItem('enhanced-theme-settings');
    if (savedSettings) {
      window.dispatchEvent(new CustomEvent('theme-refresh'));
    }
    setIsPreviewActive(false);
  }, []);

  const saveTheme = useCallback(async () => {
    const newTheme: CustomTheme = {
      id: `custom-${Date.now()}`,
      name: themeName,
      description: themeDescription,
      colors,
      createdAt: new Date().toISOString(),
      isActive: false,
    };

    const updated = [...savedThemes, newTheme];
    setSavedThemes(updated);
    localStorage.setItem('custom-themes', JSON.stringify(updated));

    try {
      await fetch('/api/user/custom-themes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newTheme),
      });
      toast({
        title: 'Theme Saved',
        description: `"${themeName}" has been saved to your collection.`,
      });
    } catch (error) {
      toast({
        title: 'Theme Saved Locally',
        description: 'Theme saved to browser. Sign in to sync across devices.',
      });
    }
  }, [themeName, themeDescription, colors, savedThemes, toast]);

  const loadTheme = useCallback((theme: CustomTheme) => {
    setThemeName(theme.name);
    setThemeDescription(theme.description);
    setColors(theme.colors);
    toast({
      title: 'Theme Loaded',
      description: `"${theme.name}" has been loaded for editing.`,
    });
  }, [toast]);

  const deleteTheme = useCallback(async (themeId: string) => {
    const updated = savedThemes.filter(t => t.id !== themeId);
    setSavedThemes(updated);
    localStorage.setItem('custom-themes', JSON.stringify(updated));
    
    try {
      await fetch(`/api/user/custom-themes/${themeId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      toast({
        title: 'Theme Deleted',
        description: 'The theme has been removed from your collection.',
      });
    } catch (error) {
      console.error('Failed to delete theme from server:', error);
      toast({
        title: 'Theme Deleted Locally',
        description: 'Theme removed from browser. Server sync may be delayed.',
      });
    }
  }, [savedThemes, toast]);

  const applyPreset = useCallback((preset: typeof PRESET_PALETTES[0]) => {
    setColors(preset.colors as ThemeColors);
    setThemeName(preset.name);
    toast({
      title: 'Preset Applied',
      description: `"${preset.name}" palette has been loaded.`,
    });
  }, [toast]);

  const exportTheme = useCallback(() => {
    const themeData = {
      name: themeName,
      description: themeDescription,
      colors,
      version: '1.0',
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(themeData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${themeName.toLowerCase().replace(/\s+/g, '-')}-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: 'Theme Exported',
      description: 'Your theme has been downloaded as a JSON file.',
    });
  }, [themeName, themeDescription, colors, toast]);

  const importTheme = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (data.colors) {
          setColors(data.colors);
          setThemeName(data.name || 'Imported Theme');
          setThemeDescription(data.description || '');
          toast({
            title: 'Theme Imported',
            description: `"${data.name}" has been loaded.`,
          });
        }
      } catch (error) {
        toast({
          title: 'Import Failed',
          description: 'Invalid theme file format.',
          variant: 'destructive',
        });
      }
    };
    input.click();
  }, [toast]);

  const copyThemeCSS = useCallback(() => {
    const css = Object.entries(colors)
      .map(([key, value]) => {
        const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `  --${cssKey}: ${hexToHsl(value)};`;
      })
      .join('\n');
    
    navigator.clipboard.writeText(`:root {\n${css}\n}`);
    toast({
      title: 'CSS Copied',
      description: 'Theme CSS variables copied to clipboard.',
    });
  }, [colors, toast]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Palette className="w-6 h-6 text-primary" />
            Custom Theme Builder
          </h2>
          <p className="text-muted-foreground">
            Create personalized themes with complete color control
          </p>
        </div>
        <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100">
          Publisher Feature
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Theme Name</Label>
                  <Input
                    value={themeName}
                    onChange={(e) => setThemeName(e.target.value)}
                    placeholder="My Custom Theme"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input
                    value={themeDescription}
                    onChange={(e) => setThemeDescription(e.target.value)}
                    placeholder="A brief description"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Preset Palettes</CardTitle>
              <CardDescription>Start with a preset and customize from there</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {PRESET_PALETTES.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="p-3 rounded-lg border border-border hover:border-primary transition-colors text-left"
                  >
                    <div className="flex gap-1 mb-2">
                      {[preset.colors.background, preset.colors.primary, preset.colors.accent].map((color, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <p className="text-sm font-medium">{preset.name}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Color Palette</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setColors(DEFAULT_COLORS)}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="colors">Base Colors</TabsTrigger>
                  <TabsTrigger value="components">Components</TabsTrigger>
                  <TabsTrigger value="accents">Accents</TabsTrigger>
                </TabsList>
                
                <TabsContent value="colors" className="space-y-4 mt-4">
                  <ColorPicker
                    label="Background"
                    value={colors.background}
                    onChange={(v) => updateColor('background', v)}
                    description="Main page background color"
                  />
                  <ColorPicker
                    label="Foreground"
                    value={colors.foreground}
                    onChange={(v) => updateColor('foreground', v)}
                    description="Primary text color"
                  />
                  <ColorPicker
                    label="Primary"
                    value={colors.primary}
                    onChange={(v) => updateColor('primary', v)}
                    description="Buttons, links, and highlights"
                  />
                  <ColorPicker
                    label="Primary Foreground"
                    value={colors.primaryForeground}
                    onChange={(v) => updateColor('primaryForeground', v)}
                    description="Text on primary colored elements"
                  />
                </TabsContent>

                <TabsContent value="components" className="space-y-4 mt-4">
                  <ColorPicker
                    label="Card Background"
                    value={colors.card}
                    onChange={(v) => updateColor('card', v)}
                    description="Cards and elevated surfaces"
                  />
                  <ColorPicker
                    label="Card Foreground"
                    value={colors.cardForeground}
                    onChange={(v) => updateColor('cardForeground', v)}
                    description="Text on cards"
                  />
                  <ColorPicker
                    label="Muted Background"
                    value={colors.muted}
                    onChange={(v) => updateColor('muted', v)}
                    description="Subdued background areas"
                  />
                  <ColorPicker
                    label="Muted Foreground"
                    value={colors.mutedForeground}
                    onChange={(v) => updateColor('mutedForeground', v)}
                    description="Secondary text color"
                  />
                  <ColorPicker
                    label="Border"
                    value={colors.border}
                    onChange={(v) => updateColor('border', v)}
                    description="Dividers and borders"
                  />
                </TabsContent>

                <TabsContent value="accents" className="space-y-4 mt-4">
                  <ColorPicker
                    label="Secondary"
                    value={colors.secondary}
                    onChange={(v) => updateColor('secondary', v)}
                    description="Secondary buttons and badges"
                  />
                  <ColorPicker
                    label="Secondary Foreground"
                    value={colors.secondaryForeground}
                    onChange={(v) => updateColor('secondaryForeground', v)}
                    description="Text on secondary elements"
                  />
                  <ColorPicker
                    label="Accent"
                    value={colors.accent}
                    onChange={(v) => updateColor('accent', v)}
                    description="Accent highlights and hovers"
                  />
                  <ColorPicker
                    label="Accent Foreground"
                    value={colors.accentForeground}
                    onChange={(v) => updateColor('accentForeground', v)}
                    description="Text on accent elements"
                  />
                  <ColorPicker
                    label="Ring"
                    value={colors.ring}
                    onChange={(v) => updateColor('ring', v)}
                    description="Focus ring color"
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-3">
            <Button onClick={applyPreview} variant={isPreviewActive ? "secondary" : "default"}>
              <Eye className="w-4 h-4 mr-2" />
              {isPreviewActive ? 'Preview Active' : 'Preview Theme'}
            </Button>
            {isPreviewActive && (
              <Button onClick={resetPreview} variant="outline">
                <X className="w-4 h-4 mr-2" />
                Reset Preview
              </Button>
            )}
            <Button onClick={saveTheme} variant="default">
              <Save className="w-4 h-4 mr-2" />
              Save Theme
            </Button>
            <Button onClick={exportTheme} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={importTheme} variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <Button onClick={copyThemeCSS} variant="outline">
              <Copy className="w-4 h-4 mr-2" />
              Copy CSS
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="rounded-lg p-4 space-y-3 border"
                style={{ 
                  backgroundColor: colors.background,
                  color: colors.foreground,
                  borderColor: colors.border,
                }}
              >
                <h3 className="font-semibold" style={{ color: colors.foreground }}>
                  {themeName}
                </h3>
                <p className="text-sm" style={{ color: colors.mutedForeground }}>
                  This is how your theme will look
                </p>
                <div 
                  className="p-3 rounded"
                  style={{ backgroundColor: colors.card, color: colors.cardForeground }}
                >
                  <p className="text-sm font-medium">Card Component</p>
                  <p className="text-xs" style={{ color: colors.mutedForeground }}>
                    With muted text
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="px-3 py-1.5 rounded text-sm font-medium"
                    style={{ 
                      backgroundColor: colors.primary,
                      color: colors.primaryForeground,
                    }}
                  >
                    Primary
                  </button>
                  <button
                    className="px-3 py-1.5 rounded text-sm font-medium"
                    style={{ 
                      backgroundColor: colors.secondary,
                      color: colors.secondaryForeground,
                    }}
                  >
                    Secondary
                  </button>
                  <button
                    className="px-3 py-1.5 rounded text-sm font-medium"
                    style={{ 
                      backgroundColor: colors.accent,
                      color: colors.accentForeground,
                    }}
                  >
                    Accent
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Saved Themes</CardTitle>
              <CardDescription>
                {savedThemes.length} custom theme{savedThemes.length !== 1 ? 's' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {savedThemes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No saved themes yet. Create and save your first custom theme!
                </p>
              ) : (
                <div className="space-y-2">
                  {savedThemes.map((theme) => (
                    <div
                      key={theme.id}
                      className="flex items-center justify-between p-2 rounded border border-border hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                          {[theme.colors.background, theme.colors.primary, theme.colors.accent].map((color, i) => (
                            <div
                              key={i}
                              className="w-3 h-3 rounded-sm"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-medium">{theme.name}</span>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => loadTheme(theme)}
                          className="h-7 w-7 p-0"
                        >
                          <Check className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTheme(theme.id)}
                          className="h-7 w-7 p-0 text-destructive"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
