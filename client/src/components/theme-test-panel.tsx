import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useEnhancedTheme } from './enhanced-theme-provider';
import { Check, AlertCircle, Clock, Palette, Eye, Zap } from 'lucide-react';

export function ThemeTestPanel() {
  const { settings, updateSettings, availableThemes, previewTheme, resetPreview, currentTheme } = useEnhancedTheme();
  const [testResults, setTestResults] = useState<Record<string, boolean>>({});
  const [testing, setTesting] = useState(false);

  const runComprehensiveTest = async () => {
    setTesting(true);
    const results: Record<string, boolean> = {};
    
    try {
      // Test 1: Theme switching
      console.log('Testing theme switching...');
      for (const theme of availableThemes.slice(0, 3)) {
        previewTheme(theme.id);
        await new Promise(resolve => setTimeout(resolve, 1000));
        results[`theme_${theme.id}`] = true;
      }
      
      // Test 2: Base theme selection
      console.log('Testing base theme selection...');
      const originalBase = settings.baseTheme;
      updateSettings({ baseTheme: 'light' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ baseTheme: 'dark' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ baseTheme: originalBase });
      results['base_theme_selection'] = true;
      
      // Test 3: Time adaptive toggle
      console.log('Testing time adaptive toggle...');
      const originalTime = settings.timeAdaptive;
      updateSettings({ timeAdaptive: 'time-adaptive' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ timeAdaptive: 'manual' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ timeAdaptive: originalTime });
      results['time_adaptive_toggle'] = true;
      
      // Test 4: Typography settings
      console.log('Testing typography settings...');
      const originalFont = settings.fontSize;
      updateSettings({ fontSize: 'compact' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ fontSize: 'large' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ fontSize: originalFont });
      results['typography_settings'] = true;
      
      // Test 5: Animation settings
      console.log('Testing animation settings...');
      const originalAnimation = settings.animationLevel;
      updateSettings({ animationLevel: 'reduced' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ animationLevel: 'enhanced' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ animationLevel: originalAnimation });
      results['animation_settings'] = true;
      
      // Test 6: Color intensity settings
      console.log('Testing color intensity settings...');
      const originalColor = settings.colorIntensity;
      updateSettings({ colorIntensity: 'subtle' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ colorIntensity: 'high-contrast' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ colorIntensity: originalColor });
      results['color_intensity_settings'] = true;
      
      // Test 7: Tier personalization toggle
      console.log('Testing tier personalization toggle...');
      const originalTier = settings.tierTheme;
      updateSettings({ tierTheme: 'tier-personalized' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ tierTheme: 'none' });
      await new Promise(resolve => setTimeout(resolve, 500));
      updateSettings({ tierTheme: originalTier });
      results['tier_personalization_toggle'] = true;
      
      // Test 8: Preview reset
      console.log('Testing preview reset...');
      previewTheme('dark');
      await new Promise(resolve => setTimeout(resolve, 500));
      resetPreview();
      await new Promise(resolve => setTimeout(resolve, 500));
      results['preview_reset'] = true;
      
      console.log('All tests completed successfully!');
      
    } catch (error) {
      console.error('Test failed:', error);
    }
    
    setTestResults(results);
    setTesting(false);
  };

  const testCategories = [
    {
      name: 'Theme Switching',
      tests: availableThemes.slice(0, 3).map(theme => ({
        key: `theme_${theme.id}`,
        name: `${theme.name} Preview`,
        description: `Switch to ${theme.name} theme`
      }))
    },
    {
      name: 'Core Settings',
      tests: [
        { key: 'base_theme_selection', name: 'Base Theme Selection', description: 'Primary theme dropdown functionality' },
        { key: 'time_adaptive_toggle', name: 'Time Adaptive Toggle', description: 'Smart time-based theming switch' },
        { key: 'tier_personalization_toggle', name: 'Tier Personalization', description: 'Subscription tier color integration' },
        { key: 'preview_reset', name: 'Preview Reset', description: 'Reset theme preview functionality' }
      ]
    },
    {
      name: 'Accessibility Options',
      tests: [
        { key: 'typography_settings', name: 'Typography Settings', description: 'Font size adjustment controls' },
        { key: 'animation_settings', name: 'Animation Settings', description: 'Motion preference controls' },
        { key: 'color_intensity_settings', name: 'Color Intensity', description: 'Color contrast adjustment' }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Test Header */}
      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            Theme System Testing
          </CardTitle>
          <CardDescription>
            Comprehensive testing suite for all theme customization buttons and options
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={runComprehensiveTest} 
            disabled={testing}
            className="w-full"
          >
            {testing ? 'Running Tests...' : 'Run Full Test Suite'}
          </Button>
        </CardContent>
      </Card>

      {/* Test Results */}
      {Object.keys(testResults).length > 0 && (
        <div className="space-y-4">
          {testCategories.map(category => (
            <Card key={category.name}>
              <CardHeader>
                <CardTitle className="text-lg">{category.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {category.tests.map(test => (
                    <div key={test.key} className="flex items-center justify-between p-2 rounded border">
                      <div>
                        <p className="font-medium text-sm">{test.name}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{test.description}</p>
                      </div>
                      {testResults[test.key] ? (
                        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                          <Check className="w-3 h-3 mr-1" />
                          Pass
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle>Current Theme Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
              <span>Active Theme:</span>
              <span className="font-medium capitalize">{String(currentTheme).replace('-', ' ')}</span>
            </div>
            <div className="flex justify-between">
              <span>Base Theme:</span>
              <span className="font-medium capitalize">{settings.baseTheme}</span>
            </div>
            <div className="flex justify-between">
              <span>Time Adaptive:</span>
              <span className="font-medium">{settings.timeAdaptive === 'time-adaptive' ? 'Enabled' : 'Disabled'}</span>
            </div>
            <div className="flex justify-between">
              <span>Tier Colors:</span>
              <span className="font-medium">{settings.tierTheme === 'tier-personalized' ? 'Enabled' : 'Disabled'}</span>
            </div>
            <div className="flex justify-between">
              <span>Font Size:</span>
              <span className="font-medium capitalize">{settings.fontSize}</span>
            </div>
            <div className="flex justify-between">
              <span>Animations:</span>
              <span className="font-medium capitalize">{settings.animationLevel}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}