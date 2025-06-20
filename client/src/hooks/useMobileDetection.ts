import { useState, useEffect } from 'react';

interface MobileDetectionResult {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouchDevice: boolean;
  screenSize: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  orientation: 'portrait' | 'landscape';
  isOnline: boolean;
  isStandalone: boolean;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  canInstall: boolean;
  hasNotificationSupport: boolean;
  platform: 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown';
}

export function useMobileDetection(): MobileDetectionResult {
  const [detection, setDetection] = useState<MobileDetectionResult>(() => {
    // Initial detection
    const userAgent = typeof window !== 'undefined' ? navigator.userAgent : '';
    const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
    
    return {
      isMobile: width < 768,
      isTablet: width >= 768 && width < 1024,
      isDesktop: width >= 1024,
      isTouchDevice: 'ontouchstart' in window,
      screenSize: getScreenSize(width),
      orientation: getOrientation(),
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      isStandalone: isStandaloneMode(),
      deviceType: getDeviceType(width),
      canInstall: false,
      hasNotificationSupport: 'Notification' in window,
      platform: getPlatform(userAgent)
    };
  });

  useEffect(() => {
    const updateDetection = () => {
      const width = window.innerWidth;
      const userAgent = navigator.userAgent;
      
      setDetection(prev => ({
        ...prev,
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024,
        screenSize: getScreenSize(width),
        orientation: getOrientation(),
        deviceType: getDeviceType(width),
        isOnline: navigator.onLine,
        platform: getPlatform(userAgent)
      }));
    };

    const handleResize = () => updateDetection();
    const handleOrientationChange = () => {
      // Delay to get accurate dimensions after orientation change
      setTimeout(updateDetection, 100);
    };
    const handleOnline = () => setDetection(prev => ({ ...prev, isOnline: true }));
    const handleOffline = () => setDetection(prev => ({ ...prev, isOnline: false }));

    // PWA install prompt detection
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDetection(prev => ({ ...prev, canInstall: true }));
    };

    const handleAppInstalled = () => {
      setDetection(prev => ({ ...prev, canInstall: false, isStandalone: true }));
    };

    // Event listeners
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Initial update
    updateDetection();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  return detection;
}

function getScreenSize(width: number): 'sm' | 'md' | 'lg' | 'xl' | '2xl' {
  if (width < 640) return 'sm';
  if (width < 768) return 'md';
  if (width < 1024) return 'lg';
  if (width < 1280) return 'xl';
  return '2xl';
}

function getOrientation(): 'portrait' | 'landscape' {
  if (typeof window === 'undefined') return 'portrait';
  return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
}

function getDeviceType(width: number): 'mobile' | 'tablet' | 'desktop' {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  
  // Check for PWA standalone mode
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches ||
                      (window.navigator as any).standalone === true ||
                      document.referrer.includes('android-app://');
  
  return isStandalone;
}

function getPlatform(userAgent: string): 'ios' | 'android' | 'windows' | 'macos' | 'linux' | 'unknown' {
  const ua = userAgent.toLowerCase();
  
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
    return 'ios';
  }
  if (ua.includes('android')) {
    return 'android';
  }
  if (ua.includes('windows')) {
    return 'windows';
  }
  if (ua.includes('mac')) {
    return 'macos';
  }
  if (ua.includes('linux')) {
    return 'linux';
  }
  
  return 'unknown';
}

// Hook for responsive breakpoints
export function useBreakpoint() {
  const [breakpoint, setBreakpoint] = useState(() => {
    if (typeof window === 'undefined') return 'lg';
    return getScreenSize(window.innerWidth);
  });

  useEffect(() => {
    const handleResize = () => {
      setBreakpoint(getScreenSize(window.innerWidth));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return {
    breakpoint,
    isSm: breakpoint === 'sm',
    isMd: breakpoint === 'md',
    isLg: breakpoint === 'lg',
    isXl: breakpoint === 'xl',
    is2Xl: breakpoint === '2xl',
    isMobile: breakpoint === 'sm' || breakpoint === 'md',
    isTablet: breakpoint === 'lg',
    isDesktop: breakpoint === 'xl' || breakpoint === '2xl'
  };
}

// Hook for touch gestures
export function useTouchGestures() {
  const [gestureState, setGestureState] = useState({
    isSwipeEnabled: 'ontouchstart' in window,
    isPinchEnabled: 'ontouchstart' in window,
    supportsPullToRefresh: 'ontouchstart' in window && 'CSS' in window && CSS.supports('overscroll-behavior', 'contain')
  });

  const enableSwipeGestures = (element: HTMLElement, callbacks: {
    onSwipeLeft?: () => void;
    onSwipeRight?: () => void;
    onSwipeUp?: () => void;
    onSwipeDown?: () => void;
    threshold?: number;
  }) => {
    if (!gestureState.isSwipeEnabled) return;

    let startX = 0;
    let startY = 0;
    const threshold = callbacks.threshold || 50;

    const handleTouchStart = (e: TouchEvent) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      
      const deltaX = endX - startX;
      const deltaY = endY - startY;
      
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);
      
      if (Math.max(absDeltaX, absDeltaY) < threshold) return;
      
      if (absDeltaX > absDeltaY) {
        // Horizontal swipe
        if (deltaX > 0 && callbacks.onSwipeRight) {
          callbacks.onSwipeRight();
        } else if (deltaX < 0 && callbacks.onSwipeLeft) {
          callbacks.onSwipeLeft();
        }
      } else {
        // Vertical swipe
        if (deltaY > 0 && callbacks.onSwipeDown) {
          callbacks.onSwipeDown();
        } else if (deltaY < 0 && callbacks.onSwipeUp) {
          callbacks.onSwipeUp();
        }
      }
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  };

  return {
    ...gestureState,
    enableSwipeGestures
  };
}

// Hook for device capabilities
export function useDeviceCapabilities() {
  const [capabilities, setCapabilities] = useState(() => ({
    hasVibration: 'vibrate' in navigator,
    hasDeviceMotion: 'DeviceMotionEvent' in window,
    hasDeviceOrientation: 'DeviceOrientationEvent' in window,
    hasWakeLock: 'wakeLock' in navigator,
    hasShare: 'share' in navigator,
    hasClipboard: 'clipboard' in navigator,
    hasBattery: 'getBattery' in navigator,
    hasFullscreen: 'requestFullscreen' in document.documentElement,
    hasFileSystem: 'showOpenFilePicker' in window,
    hasWebGL: (() => {
      try {
        const canvas = document.createElement('canvas');
        return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
      } catch {
        return false;
      }
    })(),
    hasWebAssembly: 'WebAssembly' in window,
    hasServiceWorker: 'serviceWorker' in navigator,
    hasIndexedDB: 'indexedDB' in window,
    hasLocalStorage: (() => {
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return true;
      } catch {
        return false;
      }
    })(),
    hasSessionStorage: (() => {
      try {
        sessionStorage.setItem('test', 'test');
        sessionStorage.removeItem('test');
        return true;
      } catch {
        return false;
      }
    })()
  }));

  return capabilities;
}