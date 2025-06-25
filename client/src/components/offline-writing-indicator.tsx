import { Wifi, WifiOff, Cloud, CloudOff, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OfflineWritingIndicatorProps {
  isOffline: boolean;
  syncStatus: 'synced' | 'pending' | 'syncing' | 'error';
  lastSaved?: Date | null;
  pendingChanges: number;
  onManualSync?: () => void;
  className?: string;
}

export function OfflineWritingIndicator({ 
  isOffline, 
  syncStatus, 
  lastSaved, 
  pendingChanges,
  onManualSync,
  className 
}: OfflineWritingIndicatorProps) {
  const getStatusInfo = () => {
    if (isOffline) {
      return {
        icon: WifiOff,
        text: pendingChanges > 0 ? `${pendingChanges} changes saved locally` : 'Writing offline',
        subtext: 'Changes will sync when connection returns',
        color: 'text-amber-600 dark:text-amber-400',
        bgColor: 'bg-amber-50 dark:bg-amber-900/20',
        borderColor: 'border-amber-200 dark:border-amber-800'
      };
    }

    switch (syncStatus) {
      case 'syncing':
        return {
          icon: Cloud,
          text: 'Syncing changes...',
          subtext: 'Uploading to cloud',
          color: 'text-blue-600 dark:text-blue-400',
          bgColor: 'bg-blue-50 dark:bg-blue-900/20',
          borderColor: 'border-blue-200 dark:border-blue-800'
        };
      
      case 'pending':
        return {
          icon: CloudOff,
          text: `${pendingChanges} changes pending`,
          subtext: 'Waiting to sync',
          color: 'text-orange-600 dark:text-orange-400',
          bgColor: 'bg-orange-50 dark:bg-orange-900/20',
          borderColor: 'border-orange-200 dark:border-orange-800'
        };
      
      case 'error':
        return {
          icon: AlertCircle,
          text: 'Sync failed',
          subtext: 'Click to retry',
          color: 'text-red-600 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-800'
        };
      
      case 'synced':
      default:
        return {
          icon: CheckCircle,
          text: 'All changes saved',
          subtext: lastSaved ? `Last saved ${formatTime(lastSaved)}` : 'Up to date',
          color: 'text-green-600 dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          borderColor: 'border-green-200 dark:border-green-800'
        };
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const status = getStatusInfo();
  const IconComponent = status.icon;
  const canRetry = syncStatus === 'error' || (syncStatus === 'pending' && !isOffline);

  return (
    <div className={cn(
      "flex items-center justify-between p-3 rounded-lg border transition-all duration-200",
      status.bgColor,
      status.borderColor,
      canRetry && "cursor-pointer hover:shadow-sm",
      className
    )}
    onClick={canRetry ? onManualSync : undefined}
    >
      <div className="flex items-center space-x-3">
        <div className={cn("flex-shrink-0", status.color)}>
          <IconComponent size={16} className={syncStatus === 'syncing' ? 'animate-pulse' : ''} />
        </div>
        
        <div className="flex flex-col">
          <span className={cn("text-sm font-medium", status.color)}>
            {status.text}
          </span>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {status.subtext}
          </span>
        </div>
      </div>

      {isOffline && (
        <div className="flex items-center space-x-1 text-xs text-amber-600 dark:text-amber-400">
          <WifiOff size={12} />
          <span>Offline</span>
        </div>
      )}

      {canRetry && onManualSync && (
        <div className="flex items-center space-x-1 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
          <Save size={12} />
          <span>Retry</span>
        </div>
      )}
    </div>
  );
}