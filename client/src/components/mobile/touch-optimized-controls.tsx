import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack,
  Volume2,
  Sun,
  Moon,
  Settings,
  Bookmark,
  Share,
  Heart,
  MessageCircle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MoreVertical
} from 'lucide-react';

interface TouchOptimizedControlsProps {
  className?: string;
  children?: React.ReactNode;
}

// Enhanced Touch Button with haptic feedback and visual feedback
export function TouchButton({ 
  children, 
  onClick, 
  variant = "default",
  size = "default",
  className = "",
  disabled = false,
  hapticFeedback = true,
  ...props 
}: any) {
  const [isPressed, setIsPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleTouchStart = () => {
    setIsPressed(true);
    if (hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(10); // Light haptic feedback
    }
  };

  const handleTouchEnd = () => {
    setIsPressed(false);
  };

  const touchSizeClass = size === "sm" ? "min-h-[44px] min-w-[44px]" : 
                       size === "lg" ? "min-h-[56px] min-w-[56px]" : 
                       "min-h-[48px] min-w-[48px]";

  return (
    <Button
      ref={buttonRef}
      variant={variant}
      size={size}
      className={`${touchSizeClass} touch-manipulation select-none transition-all duration-150 ${
        isPressed ? 'scale-95 brightness-90' : 'scale-100'
      } ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </Button>
  );
}

// Reading Progress Control Bar
export function ReadingProgressBar({ 
  currentPage, 
  totalPages, 
  onPageChange,
  onBookmark,
  onShare,
  isBookmarked = false 
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onBookmark: () => void;
  onShare: () => void;
  isBookmarked?: boolean;
}) {
  const progress = (currentPage / totalPages) * 100;

  return (
    <Card className="sticky bottom-4 mx-4 shadow-lg">
      <CardContent className="p-3">
        <div className="space-y-3">
          {/* Progress and Page Info */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Badge variant="secondary">
              {Math.round(progress)}% complete
            </Badge>
          </div>
          
          {/* Progress Bar */}
          <Progress value={progress} className="h-2" />
          
          {/* Navigation Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TouchButton
                variant="outline"
                size="sm"
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
              >
                <SkipBack className="h-4 w-4" />
              </TouchButton>
              
              <TouchButton
                variant="outline"
                size="sm"
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
              >
                <SkipForward className="h-4 w-4" />
              </TouchButton>
            </div>
            
            <div className="flex items-center space-x-2">
              <TouchButton
                variant={isBookmarked ? "default" : "outline"}
                size="sm"
                onClick={onBookmark}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </TouchButton>
              
              <TouchButton
                variant="outline"
                size="sm"
                onClick={onShare}
              >
                <Share className="h-4 w-4" />
              </TouchButton>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Mobile Reading Settings Panel
export function MobileReadingSettings({ 
  fontSize, 
  onFontSizeChange,
  theme,
  onThemeChange,
  brightness,
  onBrightnessChange,
  isOpen,
  onClose 
}: {
  fontSize: number;
  onFontSizeChange: (size: number) => void;
  theme: 'light' | 'dark' | 'sepia';
  onThemeChange: (theme: 'light' | 'dark' | 'sepia') => void;
  brightness: number;
  onBrightnessChange: (brightness: number) => void;
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <div className={`fixed inset-x-0 bottom-0 z-50 transform transition-transform duration-300 ${
      isOpen ? 'translate-y-0' : 'translate-y-full'
    }`}>
      <Card className="rounded-t-lg rounded-b-none">
        <CardContent className="p-4">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Reading Settings</h3>
              <TouchButton variant="ghost" size="sm" onClick={onClose}>
                <MoreVertical className="h-4 w-4" />
              </TouchButton>
            </div>
            
            {/* Font Size */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Font Size</label>
              <div className="flex items-center space-x-3">
                <TouchButton
                  variant="outline"
                  size="sm"
                  onClick={() => onFontSizeChange(Math.max(12, fontSize - 2))}
                >
                  <ZoomOut className="h-4 w-4" />
                </TouchButton>
                
                <div className="flex-1 text-center">
                  <span className="text-sm">{fontSize}px</span>
                </div>
                
                <TouchButton
                  variant="outline"
                  size="sm"
                  onClick={() => onFontSizeChange(Math.min(24, fontSize + 2))}
                >
                  <ZoomIn className="h-4 w-4" />
                </TouchButton>
              </div>
            </div>
            
            {/* Theme Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Theme</label>
              <div className="flex items-center space-x-2">
                <TouchButton
                  variant={theme === 'light' ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => onThemeChange('light')}
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </TouchButton>
                
                <TouchButton
                  variant={theme === 'dark' ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => onThemeChange('dark')}
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </TouchButton>
                
                <TouchButton
                  variant={theme === 'sepia' ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => onThemeChange('sepia')}
                >
                  <div className="w-4 h-4 rounded-full bg-amber-100 border mr-2" />
                  Sepia
                </TouchButton>
              </div>
            </div>
            
            {/* Brightness */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Brightness</label>
              <div className="flex items-center space-x-3">
                <TouchButton
                  variant="outline"
                  size="sm"
                  onClick={() => onBrightnessChange(Math.max(0.3, brightness - 0.1))}
                >
                  <Sun className="h-3 w-3" />
                </TouchButton>
                
                <div className="flex-1">
                  <Progress value={brightness * 100} className="h-2" />
                </div>
                
                <TouchButton
                  variant="outline"
                  size="sm"
                  onClick={() => onBrightnessChange(Math.min(1, brightness + 0.1))}
                >
                  <Sun className="h-4 w-4" />
                </TouchButton>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Swipe Gesture Handler
export function SwipeContainer({ 
  children, 
  onSwipeLeft, 
  onSwipeRight, 
  onSwipeUp, 
  onSwipeDown,
  className = "",
  threshold = 50 
}: {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  className?: string;
  threshold?: number;
}) {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    
    const absDeltaX = Math.abs(deltaX);
    const absDeltaY = Math.abs(deltaY);
    
    if (Math.max(absDeltaX, absDeltaY) < threshold) return;
    
    if (absDeltaX > absDeltaY) {
      // Horizontal swipe
      if (deltaX > 0 && onSwipeRight) {
        onSwipeRight();
      } else if (deltaX < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
    } else {
      // Vertical swipe
      if (deltaY > 0 && onSwipeDown) {
        onSwipeDown();
      } else if (deltaY < 0 && onSwipeUp) {
        onSwipeUp();
      }
    }
    
    touchStartRef.current = null;
  };

  return (
    <div
      className={`touch-pan-y ${className}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
}

// Mobile Action Sheet
export function MobileActionSheet({ 
  isOpen, 
  onClose, 
  actions,
  title 
}: {
  isOpen: boolean;
  onClose: () => void;
  actions: Array<{
    label: string;
    icon: React.ComponentType<any>;
    onClick: () => void;
    variant?: 'default' | 'destructive';
  }>;
  title?: string;
}) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-50 bg-black/50"
          onClick={onClose}
        />
      )}
      
      {/* Action Sheet */}
      <div className={`fixed inset-x-0 bottom-0 z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-y-0' : 'translate-y-full'
      }`}>
        <Card className="rounded-t-lg rounded-b-none">
          <CardContent className="p-0">
            {title && (
              <div className="p-4 border-b">
                <h3 className="font-semibold text-center">{title}</h3>
              </div>
            )}
            
            <div className="py-2">
              {actions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <TouchButton
                    key={index}
                    variant="ghost"
                    className={`w-full justify-start h-14 px-4 rounded-none ${
                      action.variant === 'destructive' ? 'text-destructive hover:text-destructive' : ''
                    }`}
                    onClick={() => {
                      action.onClick();
                      onClose();
                    }}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {action.label}
                  </TouchButton>
                );
              })}
            </div>
            
            <div className="p-4 border-t">
              <TouchButton
                variant="outline"
                className="w-full"
                onClick={onClose}
              >
                Cancel
              </TouchButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}