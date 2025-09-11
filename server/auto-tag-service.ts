import { storage } from './storage';
import type { InsertTag } from '../shared/schema';

export class AutoTagService {
  /**
   * Automatically create tags for Sources when quotes are added
   */
  async createSourceTag(source: string): Promise<any | null> {
    if (!source || source.trim() === '') return null;

    const normalizedSource = source.trim();

    // Check if tag already exists
    const existingTag = await storage.searchTags(normalizedSource);
    if (existingTag.length > 0) {
      console.log(`✓ Source tag already exists: ${normalizedSource}`);
      return existingTag[0];
    }

    // Create new source tag with intelligent categorization
    const tagData: InsertTag = {
      name: normalizedSource,
      slug: normalizedSource.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: this.categorizeSource(normalizedSource),
      color: this.getSourceColor(normalizedSource),
      description: `Source: ${normalizedSource}`,
      isSystemTag: false,
      createdById: null
    };

    try {
      const newTag = await storage.createTag(tagData);
      console.log(`✓ Created new source tag: ${normalizedSource} (ID: ${newTag.id}) in category: ${tagData.category}`);
      return newTag;
    } catch (error) {
      console.error(`Failed to create source tag: ${normalizedSource}`, error);
      return null;
    }
  }

  /**
   * Create tags for all existing themes
   */
  async createThemeTags(): Promise<void> {
    const themes = [
      'inspiration', 'wisdom', 'love', 'growth', 'courage', 'perseverance',
      'gratitude', 'success', 'leadership', 'creativity', 'mindfulness',
      'family', 'friendship', 'hope', 'resilience', 'determination',
      'motivation', 'happiness', 'peace', 'strength', 'faith', 'learning',
      'adventure', 'change', 'dreams', 'purpose', 'balance', 'kindness',
      'humor', 'reflection', 'journey', 'vision', 'empowerment', 'healing'
    ];

    console.log('🏷️ Creating theme tags...');

    for (const theme of themes) {
      await this.createThemeTag(theme);
    }

    console.log(`✓ Completed theme tag creation for ${themes.length} themes`);
  }

  /**
   * Create a single theme tag
   */
  async createThemeTag(theme: string): Promise<any | null> {
    if (!theme || theme.trim() === '') return null;

    const normalizedTheme = theme.toLowerCase().trim();

    // Check if tag already exists
    const existingTag = await storage.searchTags(normalizedTheme);
    if (existingTag.length > 0) {
      console.log(`✓ Theme tag already exists: ${normalizedTheme}`);
      return existingTag[0];
    }

    // Create new theme tag
    const tagData: InsertTag = {
      name: normalizedTheme,
      slug: normalizedTheme.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: 'theme',
      color: this.getThemeColor(normalizedTheme),
      description: `Theme: ${theme}`,
      isSystemTag: true,
      createdById: null
    };

    try {
      const newTag = await storage.createTag(tagData);
      console.log(`✓ Created new theme tag: ${normalizedTheme} (ID: ${newTag.id})`);
      return newTag;
    } catch (error) {
      console.error(`Failed to create theme tag: ${normalizedTheme}`, error);
      return null;
    }
  }

  /**
   * Process quote data for automatic tag creation and association
   */
  async processQuoteForTags(quoteData: {
    source?: string;
    theme?: string;
    author?: string;
    quoteId?: string;
    contentType?: string;
  }): Promise<void> {
    const createdTags: any[] = [];

    // Create source tag if source is provided
    if (quoteData.source) {
      const tag = await this.createSourceTag(quoteData.source);
      if (tag) createdTags.push({ tag, field: 'source' });
    }

    // Create theme tag if theme is provided
    if (quoteData.theme) {
      const tag = await this.createThemeTag(quoteData.theme);
      if (tag) createdTags.push({ tag, field: 'theme' });
    }

    // Create author tag if it's a custom author
    if (quoteData.author && this.isCustomAuthor(quoteData.author)) {
      const tag = await this.createAuthorTag(quoteData.author);
      if (tag) createdTags.push({ tag, field: 'author' });
    }

    // Log tag creation summary
    if (createdTags.length > 0) {
      console.log(`✓ Auto-tag system processed ${createdTags.length} tags for quote fields`);
      for (const { tag, field } of createdTags) {
        console.log(`  - ${field}: "${tag.name}" (ID: ${tag.id}) - ${tag.category}`);
      }
    }
  }

  /**
   * Create author tag for custom authors
   */
  async createAuthorTag(author: string): Promise<any | null> {
    if (!author || author.trim() === '') return null;

    const normalizedAuthor = author.trim();

    // Check if tag already exists
    const existingTag = await storage.searchTags(normalizedAuthor);
    if (existingTag.length > 0) {
      console.log(`✓ Author tag already exists: ${normalizedAuthor}`);
      return existingTag[0];
    }

    // Create new author tag
    const tagData: InsertTag = {
      name: normalizedAuthor,
      slug: normalizedAuthor.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      category: 'author',
      color: '#8B5CF6', // Purple for authors
      description: `Author: ${normalizedAuthor}`,
      isSystemTag: false,
      createdById: null
    };

    try {
      const newTag = await storage.createTag(tagData);
      console.log(`✓ Created new author tag: ${normalizedAuthor} (ID: ${newTag.id})`);
      return newTag;
    } catch (error) {
      console.error(`Failed to create author tag: ${normalizedAuthor}`, error);
      return null;
    }
  }

  /**
   * Categorize source for intelligent organization
   */
  private categorizeSource(source: string): string {
    const sourceLower = source.toLowerCase();

    // Book/Publication sources
    if (sourceLower.includes('book') || sourceLower.includes('novel') || 
        sourceLower.includes('magazine') || sourceLower.includes('journal')) {
      return 'publication';
    }

    // Personal sources
    if (sourceLower.includes('personal') || sourceLower.includes('experience') ||
        sourceLower.includes('life') || sourceLower.includes('diary')) {
      return 'personal';
    }

    // Speech/Talk sources
    if (sourceLower.includes('speech') || sourceLower.includes('talk') ||
        sourceLower.includes('interview') || sourceLower.includes('lecture')) {
      return 'speech';
    }

    // Movie/Media sources
    if (sourceLower.includes('movie') || sourceLower.includes('film') ||
        sourceLower.includes('show') || sourceLower.includes('documentary')) {
      return 'media';
    }

    // Website/Online sources
    if (sourceLower.includes('website') || sourceLower.includes('blog') ||
        sourceLower.includes('online') || sourceLower.includes('internet')) {
      return 'online';
    }

    return 'source'; // Default category
  }

  /**
   * Get color for source based on category
   */
  private getSourceColor(source: string): string {
    const category = this.categorizeSource(source);

    const categoryColors = {
      publication: '#3B82F6', // Blue
      personal: '#10B981',    // Emerald
      speech: '#F59E0B',      // Amber
      media: '#EF4444',       // Red
      online: '#8B5CF6',      // Purple
      source: '#6B7280'       // Gray
    };

    return categoryColors[category as keyof typeof categoryColors] || '#6B7280';
  }

  /**
   * Get color for theme based on semantic meaning
   */
  private getThemeColor(theme: string): string {
    const themeLower = theme.toLowerCase();

    // Emotional/spiritual themes
    if (themeLower.includes('love') || themeLower.includes('peace') || 
        themeLower.includes('gratitude') || themeLower.includes('kindness')) {
      return '#EC4899'; // Pink
    }

    // Growth/learning themes
    if (themeLower.includes('growth') || themeLower.includes('learning') || 
        themeLower.includes('wisdom') || themeLower.includes('education')) {
      return '#10B981'; // Emerald
    }

    // Success/achievement themes
    if (themeLower.includes('success') || themeLower.includes('achievement') || 
        themeLower.includes('leadership') || themeLower.includes('motivation')) {
      return '#F59E0B'; // Amber
    }

    // Courage/strength themes
    if (themeLower.includes('courage') || themeLower.includes('strength') || 
        themeLower.includes('perseverance') || themeLower.includes('determination')) {
      return '#EF4444'; // Red
    }

    // Creativity/inspiration themes
    if (themeLower.includes('creativity') || themeLower.includes('inspiration') || 
        themeLower.includes('vision') || themeLower.includes('innovation')) {
      return '#8B5CF6'; // Purple
    }

    // Mindfulness/reflection themes
    if (themeLower.includes('mindfulness') || themeLower.includes('reflection') || 
        themeLower.includes('meditation') || themeLower.includes('balance')) {
      return '#06B6D4'; // Cyan
    }

    return '#6366F1'; // Default indigo
  }

  /**
   * Check if author is a custom/personal author vs well-known figure
   */
  private isCustomAuthor(author: string): boolean {
    const wellKnownAuthors = [
      'unknown', 'anonymous', 'traditional', 'folk wisdom', 'proverb',
      'shakespeare', 'einstein', 'gandhi', 'lincoln', 'churchill',
      'socrates', 'plato', 'aristotle', 'confucius', 'buddha'
    ];

    const authorLower = author.toLowerCase().trim();
    return !wellKnownAuthors.some(known => authorLower.includes(known));
  }
}

export const autoTagService = new AutoTagService();
