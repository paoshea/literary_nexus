/**
 * Deployment-Resistant Navigation System
 * Ensures navigation works consistently across deployments by using
 * hardcoded configurations and robust state management
 */

export interface NavigationItem {
  name: string;
  href: string;
  description?: string;
  icon?: string;
}

export interface NavigationSection {
  id: string;
  title: string;
  icon: string;
  items: NavigationItem[];
  defaultExpanded: boolean;
}

// Hardcoded navigation configuration that survives deployments
export const DEPLOYMENT_RESISTANT_NAVIGATION: NavigationSection[] = [
  {
    id: "reading",
    title: "Reading",
    icon: "BookOpen",
    defaultExpanded: true,
    items: [
      { name: "My Books", href: "/books", description: "Your reading library" },
      { name: "Reading Stats & Achievements", href: "/reading-stats", description: "Track your progress" },
      { name: "Book Clubs", href: "/book-clubs", description: "Join discussions" },
      { name: "Mobile Reader", href: "/mobile-reader", description: "Read anywhere" },
      { name: "Tag Discovery", href: "/tag-recommendations", description: "Find relevant tags for content" }
    ]
  },
  {
    id: "writing",
    title: "Writing",
    icon: "PenTool",
    defaultExpanded: true,
    items: [
      { name: "Create & Edit Books", href: "/author-books", description: "Write and manage your books" },
      { name: "New Book", href: "/new-book", description: "Start writing a new book" },
      { name: "AI Writing Assistant", href: "/ai-assistant", description: "AI-powered help" },
      { name: "Media Tools", href: "/multimedia-tools", description: "Professional media processing" },
      { name: "Writing Goals", href: "/writing-goals", description: "Set and track goals" },
      { name: "Writing Challenges", href: "/writing-challenges", description: "Join challenges" },
      { name: "Quote Books", href: "/quote-books", description: "Curate meaningful quotes" }
    ]
  },
  {
    id: "marketplace",
    title: "Publishing",
    icon: "Store",
    defaultExpanded: true,
    items: [
      { name: "Self-Publishing Marketplace", href: "/self-publishing-marketplace", description: "Publish and sell books" },
      { name: "Organization Management", href: "/organization-dashboard", description: "Comprehensive organization management - teams, workflows, enterprise features" },
      { name: "Revenue Analytics", href: "/revenue-analytics", description: "Track earnings" }
    ]
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: "TrendingUp",
    defaultExpanded: true,
    items: [
      { name: "Predictive Analytics", href: "/predictive-analytics", description: "AI-powered forecasting" },
      { name: "Reading Stats", href: "/reading-stats", description: "Personal reading metrics" },
      { name: "Author Analytics", href: "/author-analytics", description: "Writing performance" },
      { name: "Author Achievements", href: "/author-gamification", description: "Writing milestones" },
      { name: "Analytics Dashboard", href: "/analytics", description: "Comprehensive insights" }
    ]
  },
  {
    id: "community",
    title: "Community",
    icon: "Users",
    defaultExpanded: true,
    items: [
      { name: "Collaboration Hub", href: "/collaboration-hub", description: "Work together" },
      { name: "Collaborative Collections", href: "/community", description: "Shared quote books" },
      { name: "Forum", href: "/community-forum", description: "Community discussions" },
      { name: "Collaboration Analytics", href: "/collaboration-analytics", description: "Team metrics" }
    ]
  },
  {
    id: "discover",
    title: "Discover",
    icon: "Compass",
    defaultExpanded: true,
    items: [
      { name: "Featuring Now", href: "/featuring-now", description: "Current highlights" },
      { name: "Discover", href: "/discover", description: "Browse books, authors & book clubs" }
    ]
  },
  {
    id: "account",
    title: "Account",
    icon: "User",
    defaultExpanded: true,
    items: [
      { name: "Profile", href: "/profile", description: "Account settings" },
      { name: "Theme Customization", href: "/theme-settings", description: "Personalized themes and colors" },
      { name: "Platform Settings", href: "/platform-settings", description: "Admin controls" },
      { name: "Platform Analytics", href: "/platform-owner-analytics", description: "System insights" },
      { name: "Founding Members", href: "/founding-members", description: "Member management" },
      { name: "Theme Color Settings", href: "/preferences", description: "User preferences" }
    ]
  }
];

/**
 * Navigation state management that persists across deployments
 */
export class DeploymentResistantNavigationManager {
  private static instance: DeploymentResistantNavigationManager;
  private expandedSections: Set<string>;
  private initialized = false;

  private constructor() {
    this.expandedSections = new Set();
  }

  public static getInstance(): DeploymentResistantNavigationManager {
    if (!DeploymentResistantNavigationManager.instance) {
      DeploymentResistantNavigationManager.instance = new DeploymentResistantNavigationManager();
    }
    return DeploymentResistantNavigationManager.instance;
  }

  public initialize(): void {
    if (this.initialized) return;

    try {
      // Load state from multiple storage sources with fallbacks
      const sources = [
        () => localStorage.getItem('navigation-expanded-sections'),
        () => sessionStorage.getItem('navigation-expanded-sections'),
        () => this.getDefaultExpandedSections()
      ];

      let expandedData: string | null = null;
      for (const source of sources) {
        try {
          expandedData = source();
          if (expandedData) break;
        } catch (error) {
          console.warn('Navigation storage source failed:', error);
        }
      }

      if (expandedData && expandedData !== 'default') {
        const parsed = JSON.parse(expandedData);
        this.expandedSections = new Set(parsed);
      } else {
        // Use default expanded state
        this.expandedSections = new Set(
          DEPLOYMENT_RESISTANT_NAVIGATION
            .filter(section => section.defaultExpanded)
            .map(section => section.id)
        );
      }
    } catch (error) {
      console.warn('Failed to load navigation state, using defaults:', error);
      this.expandedSections = new Set(
        DEPLOYMENT_RESISTANT_NAVIGATION
          .filter(section => section.defaultExpanded)
          .map(section => section.id)
      );
    }

    this.initialized = true;
    this.saveState();
  }

  private getDefaultExpandedSections(): string {
    return JSON.stringify(
      DEPLOYMENT_RESISTANT_NAVIGATION
        .filter(section => section.defaultExpanded)
        .map(section => section.id)
    );
  }

  public toggleSection(sectionId: string): void {
    if (this.expandedSections.has(sectionId)) {
      this.expandedSections.delete(sectionId);
    } else {
      this.expandedSections.add(sectionId);
    }
    this.saveState();
  }

  public isSectionExpanded(sectionId: string): boolean {
    if (!this.initialized) {
      this.initialize();
    }
    return this.expandedSections.has(sectionId);
  }

  public expandAllSections(): void {
    this.expandedSections = new Set(DEPLOYMENT_RESISTANT_NAVIGATION.map(s => s.id));
    this.saveState();
  }

  public collapseAllSections(): void {
    this.expandedSections.clear();
    this.saveState();
  }

  private saveState(): void {
    try {
      const stateData = JSON.stringify(Array.from(this.expandedSections));
      
      // Save to multiple storage locations for redundancy
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('navigation-expanded-sections', stateData);
      }
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('navigation-expanded-sections', stateData);
      }
    } catch (error) {
      console.warn('Failed to save navigation state:', error);
    }
  }

  public getNavigationSections(): NavigationSection[] {
    return DEPLOYMENT_RESISTANT_NAVIGATION;
  }
}

/**
 * React hook for deployment-resistant navigation
 */
export function useDeploymentResistantNavigation() {
  const manager = DeploymentResistantNavigationManager.getInstance();
  
  return {
    sections: manager.getNavigationSections(),
    isSectionExpanded: (sectionId: string) => manager.isSectionExpanded(sectionId),
    toggleSection: (sectionId: string) => manager.toggleSection(sectionId),
    expandAll: () => manager.expandAllSections(),
    collapseAll: () => manager.collapseAllSections(),
    initialize: () => manager.initialize()
  };
}