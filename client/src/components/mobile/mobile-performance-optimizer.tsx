import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Zap, 
  Battery, 
  Wifi, 
  Download, 
  Trash2, 
  RefreshCw,
  HardDrive,
  Activity,
  Settings,
  Smartphone,
  Timer,
  Database,
  Image,
  FileText,
  BarChart3
} from 'lucide-react';
import { TouchButton } from './touch-optimized-controls';
import { useMobileDetection, useDeviceCapabilities } from '@/hooks/useMobileDetection';

interface PerformanceMetrics {
  memoryUsage: number;
  storageUsed: number;
  storageTotal: number;
  connectionSpeed: 'slow' | 'fast' | 'offline';
  batteryLevel?: number;
  isCharging?: boolean;
  cacheSize: number;
  imagesCached: number;
  offlineBooks: number;
  dataUsageToday: number;
}

interface OptimizationSettings {
  autoOptimize: boolean;
  dataCompression: boolean;
  imageLazyLoading: boolean;
  offlineMode: boolean;
  lowPowerMode: boolean;
  reducedAnimations: boolean;
  cacheLimit: number;
}

export function MobilePerformanceOptimizer() {
  const { platform, isOnline } = useMobileDetection();
  const { hasLocalStorage, hasIndexedDB, hasBattery } = useDeviceCapabilities();
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    memoryUsage: 0,
    storageUsed: 0,
    storageTotal: 0,
    connectionSpeed: 'fast',
    cacheSize: 0,
    imagesCached: 0,
    offlineBooks: 0,
    dataUsageToday: 0
  });
  
  const [settings, setSettings] = useState<OptimizationSettings>({
    autoOptimize: true,
    dataCompression: true,
    imageLazyLoading: true,
    offlineMode: false,
    lowPowerMode: false,
    reducedAnimations: false,
    cacheLimit: 100 // MB
  });

  const [isOptimizing, setIsOptimizing] = useState(false);

  // Monitor device performance
  useEffect(() => {
    const updateMetrics = async () => {
      try {
        // Check memory usage
        if ('memory' in performance) {
          const memory = (performance as any).memory;
          setMetrics(prev => ({
            ...prev,
            memoryUsage: Math.round((memory.usedJSHeapSize / memory.jsHeapSizeLimit) * 100)
          }));
        }

        // Check storage
        if ('storage' in navigator && 'estimate' in navigator.storage) {
          const estimate = await navigator.storage.estimate();
          setMetrics(prev => ({
            ...prev,
            storageUsed: Math.round((estimate.usage || 0) / 1024 / 1024), // MB
            storageTotal: Math.round((estimate.quota || 0) / 1024 / 1024) // MB
          }));
        }

        // Check connection speed
        if ('connection' in navigator) {
          const connection = (navigator as any).connection;
          const effectiveType = connection.effectiveType;
          setMetrics(prev => ({
            ...prev,
            connectionSpeed: effectiveType === '4g' || effectiveType === '3g' ? 'fast' : 'slow'
          }));
        }

        // Check battery
        if (hasBattery && 'getBattery' in navigator) {
          const battery = await (navigator as any).getBattery();
          setMetrics(prev => ({
            ...prev,
            batteryLevel: Math.round(battery.level * 100),
            isCharging: battery.charging
          }));
        }

        // Check cache sizes
        if ('caches' in window) {
          const cacheNames = await caches.keys();
          let totalSize = 0;
          for (const name of cacheNames) {
            const cache = await caches.open(name);
            const requests = await cache.keys();
            totalSize += requests.length;
          }
          setMetrics(prev => ({
            ...prev,
            cacheSize: totalSize
          }));
        }

        // Estimate data usage (simplified)
        const dataUsage = performance.getEntriesByType('navigation').reduce((total, entry) => {
          return total + (entry as any).transferSize || 0;
        }, 0);
        
        setMetrics(prev => ({
          ...prev,
          dataUsageToday: Math.round(dataUsage / 1024 / 1024) // MB
        }));

      } catch (error) {
        console.warn('Failed to collect performance metrics:', error);
      }
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [hasBattery]);

  // Auto-optimization based on device state
  useEffect(() => {
    if (!settings.autoOptimize) return;

    const shouldOptimize = 
      metrics.memoryUsage > 80 ||
      metrics.connectionSpeed === 'slow' ||
      (metrics.batteryLevel && metrics.batteryLevel < 20 && !metrics.isCharging);

    if (shouldOptimize && !settings.lowPowerMode) {
      enableLowPowerMode();
    }
  }, [metrics, settings.autoOptimize]);

  const enableLowPowerMode = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      lowPowerMode: true,
      reducedAnimations: true,
      imageLazyLoading: true,
      dataCompression: true
    }));
    
    // Apply CSS class for reduced animations
    document.documentElement.classList.add('reduce-motion');
  }, []);

  const disableLowPowerMode = useCallback(() => {
    setSettings(prev => ({
      ...prev,
      lowPowerMode: false,
      reducedAnimations: false
    }));
    
    document.documentElement.classList.remove('reduce-motion');
  }, []);

  const clearCache = useCallback(async () => {
    setIsOptimizing(true);
    try {
      // Clear browser caches
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(name => caches.delete(name))
        );
      }

      // Clear localStorage (except essential settings)
      if (hasLocalStorage) {
        const keysToKeep = ['bookbridge-ui-theme', 'auth-token'];
        const allKeys = Object.keys(localStorage);
        allKeys.forEach(key => {
          if (!keysToKeep.includes(key)) {
            localStorage.removeItem(key);
          }
        });
      }

      // Clear IndexedDB caches
      if (hasIndexedDB) {
        // This would clear offline content caches
        // Implementation depends on specific cache structure
      }

      setMetrics(prev => ({
        ...prev,
        cacheSize: 0,
        imagesCached: 0
      }));

    } catch (error) {
      console.error('Failed to clear cache:', error);
    } finally {
      setIsOptimizing(false);
    }
  }, [hasLocalStorage, hasIndexedDB]);

  const optimizePerformance = useCallback(async () => {
    setIsOptimizing(true);
    
    try {
      // Run garbage collection if available
      if ('gc' in window) {
        (window as any).gc();
      }

      // Optimize images
      const images = document.querySelectorAll('img');
      images.forEach(img => {
        if (!img.loading) {
          img.loading = 'lazy';
        }
      });

      // Enable data compression
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          registration.active?.postMessage({ type: 'ENABLE_COMPRESSION' });
        }
      }

      // Clear old data
      await clearCache();

    } catch (error) {
      console.error('Performance optimization failed:', error);
    } finally {
      setIsOptimizing(false);
    }
  }, [clearCache]);

  const storagePercentage = metrics.storageTotal > 0 
    ? (metrics.storageUsed / metrics.storageTotal) * 100 
    : 0;

  return (
    <div className="space-y-4">
      {/* Performance Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Activity className="h-5 w-5 mr-2" />
            Device Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Memory Usage */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center">
                <HardDrive className="h-4 w-4 mr-2" />
                Memory Usage
              </span>
              <span>{metrics.memoryUsage}%</span>
            </div>
            <Progress 
              value={metrics.memoryUsage} 
              className={`h-2 ${metrics.memoryUsage > 80 ? 'bg-red-100' : 'bg-green-100'}`}
            />
          </div>

          {/* Storage */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="flex items-center">
                <Database className="h-4 w-4 mr-2" />
                Storage
              </span>
              <span>{metrics.storageUsed}MB / {metrics.storageTotal}MB</span>
            </div>
            <Progress 
              value={storagePercentage} 
              className={`h-2 ${storagePercentage > 80 ? 'bg-red-100' : 'bg-green-100'}`}
            />
          </div>

          {/* Battery (if available) */}
          {metrics.batteryLevel !== undefined && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="flex items-center">
                  <Battery className="h-4 w-4 mr-2" />
                  Battery
                  {metrics.isCharging && <Zap className="h-3 w-3 ml-1 text-green-500" />}
                </span>
                <span>{metrics.batteryLevel}%</span>
              </div>
              <Progress 
                value={metrics.batteryLevel} 
                className={`h-2 ${metrics.batteryLevel < 20 ? 'bg-red-100' : 'bg-green-100'}`}
              />
            </div>
          )}

          {/* Connection Status */}
          <div className="flex items-center justify-between">
            <span className="flex items-center text-sm">
              <Wifi className="h-4 w-4 mr-2" />
              Connection
            </span>
            <Badge variant={
              !isOnline ? 'destructive' : 
              metrics.connectionSpeed === 'slow' ? 'secondary' : 'default'
            }>
              {!isOnline ? 'Offline' : 
               metrics.connectionSpeed === 'slow' ? 'Slow' : 'Fast'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Zap className="h-5 w-5 mr-2" />
            Quick Optimization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <TouchButton
              variant="outline"
              className="h-16 flex-col space-y-1"
              onClick={optimizePerformance}
              disabled={isOptimizing}
            >
              {isOptimizing ? (
                <RefreshCw className="h-5 w-5 animate-spin" />
              ) : (
                <Zap className="h-5 w-5" />
              )}
              <span className="text-xs">Optimize</span>
            </TouchButton>

            <TouchButton
              variant="outline"
              className="h-16 flex-col space-y-1"
              onClick={clearCache}
              disabled={isOptimizing}
            >
              <Trash2 className="h-5 w-5" />
              <span className="text-xs">Clear Cache</span>
            </TouchButton>
          </div>

          {/* Low Power Mode Toggle */}
          <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
            <div className="flex items-center space-x-3">
              <Battery className="h-4 w-4" />
              <div>
                <div className="text-sm font-medium">Low Power Mode</div>
                <div className="text-xs text-muted-foreground">
                  Reduces animations and background activity
                </div>
              </div>
            </div>
            <Switch
              checked={settings.lowPowerMode}
              onCheckedChange={settings.lowPowerMode ? disableLowPowerMode : enableLowPowerMode}
            />
          </div>
        </CardContent>
      </Card>

      {/* Cache Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <BarChart3 className="h-5 w-5 mr-2" />
            Cache & Storage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{metrics.cacheSize}</div>
              <div className="text-xs text-muted-foreground">Cached Items</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{metrics.offlineBooks}</div>
              <div className="text-xs text-muted-foreground">Offline Books</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{metrics.imagesCached}</div>
              <div className="text-xs text-muted-foreground">Images Cached</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{metrics.dataUsageToday}MB</div>
              <div className="text-xs text-muted-foreground">Data Today</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Settings className="h-5 w-5 mr-2" />
            Optimization Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SettingToggle
            icon={RefreshCw}
            title="Auto Optimize"
            description="Automatically optimize when performance degrades"
            checked={settings.autoOptimize}
            onChange={(checked) => setSettings(prev => ({ ...prev, autoOptimize: checked }))}
          />

          <SettingToggle
            icon={Download}
            title="Data Compression"
            description="Compress data transfers to save bandwidth"
            checked={settings.dataCompression}
            onChange={(checked) => setSettings(prev => ({ ...prev, dataCompression: checked }))}
          />

          <SettingToggle
            icon={Image}
            title="Lazy Load Images"
            description="Load images only when visible"
            checked={settings.imageLazyLoading}
            onChange={(checked) => setSettings(prev => ({ ...prev, imageLazyLoading: checked }))}
          />

          <SettingToggle
            icon={Timer}
            title="Reduced Animations"
            description="Minimize animations to save battery"
            checked={settings.reducedAnimations}
            onChange={(checked) => setSettings(prev => ({ ...prev, reducedAnimations: checked }))}
          />
        </CardContent>
      </Card>

      {/* Platform-specific Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-lg">
            <Smartphone className="h-5 w-5 mr-2" />
            {platform === 'ios' ? 'iOS' : platform === 'android' ? 'Android' : 'Mobile'} Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            {platform === 'ios' ? (
              <>
                <p>• Enable Low Power Mode in iOS Settings when battery is low</p>
                <p>• Close background apps to free up memory</p>
                <p>• Use Wi-Fi instead of cellular data when possible</p>
              </>
            ) : platform === 'android' ? (
              <>
                <p>• Use Battery Saver mode for extended reading sessions</p>
                <p>• Clear app cache regularly in Android Settings</p>
                <p>• Enable Data Saver to reduce bandwidth usage</p>
              </>
            ) : (
              <>
                <p>• Close other browser tabs to free up memory</p>
                <p>• Use airplane mode + Wi-Fi for focused reading</p>
                <p>• Clear browser cache if the app feels slow</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange
}: {
  icon: React.ComponentType<any>;
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <div>
          <div className="text-sm font-medium">{title}</div>
          <div className="text-xs text-muted-foreground">{description}</div>
        </div>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}