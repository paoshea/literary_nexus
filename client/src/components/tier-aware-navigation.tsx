import React from 'react';
import { Lock, ChevronDown, ChevronRight } from 'lucide-react';
import { hasAccess, getUserTier, getUpgradeInfo, type User } from '@/lib/subscription-utils';
import { useAuth } from '@/hooks/useAuth';

interface NavigationItem {
  path: string;
  label: string;
  desc: string;
}

interface NavigationSection {
  key: string;
  label: string;
  items: NavigationItem[];
}

interface TierAwareNavigationProps {
  sections: NavigationSection[];
  expandedSections: Record<string, boolean>;
  onToggleSection: (key: string) => void;
  onNavigate: (path: string) => void;
  isMobile?: boolean;
}

export function TierAwareNavigation({ 
  sections, 
  expandedSections, 
  onToggleSection, 
  onNavigate,
  isMobile = false 
}: TierAwareNavigationProps) {
  const { user } = useAuth();
  const userTier = getUserTier(user);

  const renderNavigationItem = (item: NavigationItem) => {
    const hasAccessToFeature = hasAccess(user, item.path);
    const upgradeInfo = getUpgradeInfo(item.path);
    
    const itemClasses = `
      block w-full text-left px-4 py-2 text-sm transition-colors duration-200
      ${hasAccessToFeature 
        ? 'text-gray-700 hover:bg-gray-100 hover:text-gray-900' 
        : 'text-gray-400 cursor-not-allowed opacity-50'
      }
      ${isMobile ? 'py-3' : ''}
    `;

    const handleClick = () => {
      if (hasAccessToFeature) {
        onNavigate(item.path);
      } else if (upgradeInfo) {
        // Show upgrade prompt
        const message = `This feature requires ${upgradeInfo.name} subscription (${upgradeInfo.price}). Would you like to upgrade?`;
        if (confirm(message)) {
          onNavigate('/subscription');
        }
      }
    };

    return (
      <div key={item.path} className="relative">
        <button
          onClick={handleClick}
          className={itemClasses}
          disabled={!hasAccessToFeature}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {!hasAccessToFeature && <Lock className="w-3 h-3 text-gray-400" />}
              <span className="font-medium">{item.label}</span>
            </div>
            {!hasAccessToFeature && upgradeInfo && (
              <span className="text-xs text-blue-600 font-medium">
                {upgradeInfo.name}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {item.desc}
          </div>
        </button>
      </div>
    );
  };

  const renderSection = (section: NavigationSection) => {
    const isExpanded = expandedSections[section.key];
    const hasAnyAccess = section.items.some(item => hasAccess(user, item.path));
    
    return (
      <div key={section.key} className="border-b border-gray-200">
        <button
          onClick={() => onToggleSection(section.key)}
          className="w-full flex items-center justify-between px-4 py-3 text-left font-medium text-gray-900 hover:bg-gray-50"
        >
          <span className="flex items-center space-x-2">
            <span>{section.label}</span>
            {!hasAnyAccess && (
              <Lock className="w-4 h-4 text-gray-400" />
            )}
          </span>
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
        </button>
        
        {isExpanded && (
          <div className="pb-2">
            {section.items.map(renderNavigationItem)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="text-sm font-medium text-gray-900">
          Current Plan: {userTier.replace('_', ' ').toUpperCase()}
        </div>
        {userTier === 'free' && (
          <button
            onClick={() => onNavigate('/subscription')}
            className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            Upgrade to unlock more features →
          </button>
        )}
      </div>
      
      {sections.map(renderSection)}
    </div>
  );
}