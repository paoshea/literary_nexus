// Unified template type definitions for multimedia and photo story features
// This file standardizes all template-related types across the application

export type TemplateCategory = 
  | 'photo_story'
  | 'quote_book' 
  | 'multimedia'
  | 'document'
  | 'presentation';

export type PhotoStoryTemplate = 
  | 'travel_journal'
  | 'family_album'
  | 'recipe_book'
  | 'portfolio'
  | 'memories'
  | 'wedding'
  | 'baby_book'
  | 'graduation'
  | 'celebration'
  | 'nature'
  | 'custom';

export type QuoteBookTemplate =
  | 'inspiration'
  | 'wisdom'
  | 'motivation'
  | 'love'
  | 'friendship'
  | 'life_lessons'
  | 'spiritual'
  | 'humor'
  | 'custom';

export type MultimediaTemplate =
  | 'slideshow'
  | 'video_story'
  | 'audio_book'
  | 'interactive_story'
  | 'animation'
  | 'presentation'
  | 'tutorial'
  | 'documentary'
  | 'custom';

export interface BaseTemplate {
  id: string;
  name: string;
  description: string;
  category: TemplateCategory;
  thumbnail: string;
  isPublic: boolean;
  isPremium: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  usageCount: number;
  rating: number;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface PhotoStoryTemplateData extends BaseTemplate {
  category: 'photo_story';
  template: PhotoStoryTemplate;
  defaultPages: number;
  defaultLayout: string;
  supportedFormats: string[];
  maxPhotos: number;
  features: {
    textOverlay: boolean;
    filters: boolean;
    animations: boolean;
    audioNarration: boolean;
    interactiveElements: boolean;
  };
}

export interface QuoteBookTemplateData extends BaseTemplate {
  category: 'quote_book';
  template: QuoteBookTemplate;
  defaultTheme: string;
  supportedFonts: string[];
  maxQuotes: number;
  features: {
    customBackgrounds: boolean;
    typography: boolean;
    sharing: boolean;
    collaboration: boolean;
    export: boolean;
  };
}

export interface MultimediaTemplateData extends BaseTemplate {
  category: 'multimedia';
  template: MultimediaTemplate;
  supportedMediaTypes: ('image' | 'video' | 'audio' | 'text')[];
  maxDuration: number; // in seconds
  outputFormats: string[];
  features: {
    transitions: boolean;
    effects: boolean;
    backgroundMusic: boolean;
    voiceOver: boolean;
    interactivity: boolean;
  };
}

export type TemplateData = PhotoStoryTemplateData | QuoteBookTemplateData | MultimediaTemplateData;

// Template creation and editing interfaces
export interface CreateTemplateRequest {
  name: string;
  description: string;
  category: TemplateCategory;
  template: PhotoStoryTemplate | QuoteBookTemplate | MultimediaTemplate;
  isPublic: boolean;
  isPremium: boolean;
  tags: string[];
  configuration: Record<string, any>;
}

export interface UpdateTemplateRequest extends Partial<CreateTemplateRequest> {
  id: string;
}

// Template usage and analytics
export interface TemplateUsage {
  templateId: string;
  userId: string;
  projectId: string;
  createdAt: string;
  completedAt?: string;
  customizations: Record<string, any>;
}

export interface TemplateAnalytics {
  templateId: string;
  totalUsage: number;
  uniqueUsers: number;
  averageRating: number;
  completionRate: number;
  popularCustomizations: Record<string, number>;
  usageByPeriod: {
    date: string;
    count: number;
  }[];
}

// Error handling for template operations
export interface TemplateError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, any>;
}

// Template validation schemas (for use with zod)
export const TEMPLATE_VALIDATION_RULES = {
  name: {
    minLength: 3,
    maxLength: 100,
  },
  description: {
    minLength: 10,
    maxLength: 500,
  },
  tags: {
    maxCount: 10,
    maxLength: 30,
  },
} as const;

// Helper functions for template type checking
export function isPhotoStoryTemplate(template: TemplateData): template is PhotoStoryTemplateData {
  return template.category === 'photo_story';
}

export function isQuoteBookTemplate(template: TemplateData): template is QuoteBookTemplateData {
  return template.category === 'quote_book';
}

export function isMultimediaTemplate(template: TemplateData): template is MultimediaTemplateData {
  return template.category === 'multimedia';
}

// Template feature compatibility checking
export function getCompatibleFeatures(category: TemplateCategory): string[] {
  switch (category) {
    case 'photo_story':
      return ['textOverlay', 'filters', 'animations', 'audioNarration', 'interactiveElements'];
    case 'quote_book':
      return ['customBackgrounds', 'typography', 'sharing', 'collaboration', 'export'];
    case 'multimedia':
      return ['transitions', 'effects', 'backgroundMusic', 'voiceOver', 'interactivity'];
    default:
      return [];
  }
}

// Template defaults
export const DEFAULT_TEMPLATE_CONFIG = {
  photo_story: {
    defaultPages: 10,
    defaultLayout: 'grid',
    maxPhotos: 100,
  },
  quote_book: {
    defaultTheme: 'classic',
    maxQuotes: 50,
  },
  multimedia: {
    maxDuration: 600, // 10 minutes
    outputFormats: ['mp4', 'webm'],
  },
} as const;