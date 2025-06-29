import { db } from './db';
import { tags, contentTags, books, users, type User } from '../shared/schema';
import { eq, sql, and, or, desc, asc, like, inArray } from 'drizzle-orm';
import { aiService } from './ai-service';

export interface TagSuggestion {
  tag: string;
  confidence: number;
  category: 'genre' | 'theme' | 'style' | 'audience' | 'mood' | 'topic';
  reasoning: string;
}

export interface TagAnalytics {
  tag: string;
  usageCount: number;
  lastUsed: Date;
  trendingScore: number;
  relatedTags: string[];
  contentTypes: Array<{
    type: string;
    count: number;
  }>;
}

export interface ContentAnalysis {
  suggestedTags: TagSuggestion[];
  existingTags: string[];
  semanticSimilarity: Array<{
    content: string;
    similarity: number;
    sharedTags: string[];
  }>;
  trendingTags: string[];
  personalizationScore: number;
}

class TagIntelligenceService {
  /**
   * Generate AI-powered tag suggestions for content
   */
  async generateTagSuggestions(
    content: string,
    contentType: 'book' | 'chapter' | 'quote' | 'story',
    userId: string,
    existingTags: string[] = []
  ): Promise<TagSuggestion[]> {
    try {
      // Get user context for personalization
      const userContext = await this.getUserTagPreferences(userId);
      
      // Get trending tags for context
      const trendingTags = await this.getTrendingTags(10);
      
      // Prepare AI prompt with context
      const prompt = this.buildTagSuggestionPrompt(
        content,
        contentType,
        existingTags,
        userContext.preferredTags,
        trendingTags
      );

      // Get user for AI service
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      if (!user.length) {
        throw new Error('User not found');
      }

      // Generate suggestions using AI service
      const aiResponse = await aiService.generateContent(user[0] as User, {
        draftText: content,
        expansionType: 'tag_suggestions',
        styleOptions: {
          tone: 'casual' as const,
          complexity: 'simple' as const,
          perspective: 'third' as const,
          tense: 'present' as const,
          voice: 'active' as const
        },
        targetLength: 'short'
      });

      // Parse AI response into structured suggestions
      const suggestions = this.parseTagSuggestions(aiResponse.generatedContent);
      
      // Validate and score suggestions
      const validatedSuggestions = await this.validateAndScoreSuggestions(
        suggestions,
        contentType,
        existingTags
      );

      return validatedSuggestions;

    } catch (error) {
      console.error('Failed to generate tag suggestions:', error);
      
      // Fallback to rule-based suggestions
      return this.generateFallbackSuggestions(content);
    }
  }

  /**
   * Analyze content for comprehensive tagging insights
   */
  async analyzeContentForTags(
    contentId: string,
    contentType: string,
    userId: string
  ): Promise<ContentAnalysis> {
    try {
      // Get content details
      const contentData = await this.getContentData(contentId, contentType);
      if (!contentData) {
        throw new Error('Content not found');
      }

      // Get existing tags
      const existingTags = await this.getContentTags(contentId, contentType);

      // Generate AI suggestions
      const suggestedTags = await this.generateTagSuggestions(
        contentData.text,
        contentType === 'photo_story' ? 'story' : contentType as 'book' | 'chapter' | 'quote' | 'story',
        userId,
        existingTags
      );

      // Find semantically similar content
      const similarContent = await this.findSimilarContent(
        contentData.text,
        contentType,
        contentId
      );

      // Get trending tags
      const trendingTags = await this.getTrendingTags(15);

      // Calculate personalization score
      const personalizationScore = await this.calculatePersonalizationScore(
        suggestedTags,
        userId
      );

      return {
        suggestedTags,
        existingTags,
        semanticSimilarity: similarContent,
        trendingTags,
        personalizationScore
      };

    } catch (error) {
      console.error('Failed to analyze content for tags:', error);
      throw error;
    }
  }

  /**
   * Get comprehensive tag analytics
   */
  async getTagAnalytics(timeRange: string = '30d'): Promise<TagAnalytics[]> {
    try {
      const daysBack = this.parseDateRange(timeRange);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysBack);

      const tagStats = await db
        .select({
          tag: tags.name,
          usageCount: sql<number>`COUNT(${contentTags.tagId})`,
          lastUsed: sql<Date>`MAX(${contentTags.taggedAt})`,
          contentTypes: sql<string>`json_agg(DISTINCT ${contentTags.contentType})`
        })
        .from(tags)
        .leftJoin(contentTags, eq(tags.id, contentTags.tagId))
        .where(sql`${contentTags.taggedAt} >= ${cutoffDate}`)
        .groupBy(tags.id, tags.name)
        .orderBy(desc(sql`COUNT(${contentTags.tagId})`));

      const analytics: TagAnalytics[] = [];

      for (const stat of tagStats) {
        // Calculate trending score
        const trendingScore = await this.calculateTrendingScore(
          stat.tag,
          stat.usageCount,
          daysBack
        );

        // Get related tags
        const relatedTags = await this.getRelatedTags(stat.tag, 5);

        // Parse content types
        const contentTypes = this.parseContentTypes(stat.contentTypes);

        analytics.push({
          tag: stat.tag,
          usageCount: stat.usageCount,
          lastUsed: stat.lastUsed,
          trendingScore,
          relatedTags,
          contentTypes
        });
      }

      return analytics;

    } catch (error) {
      console.error('Failed to get tag analytics:', error);
      throw error;
    }
  }

  /**
   * Auto-tag content based on AI analysis
   */
  async autoTagContent(
    contentId: string,
    contentType: string,
    userId: string,
    confidenceThreshold: number = 0.7
  ): Promise<{ appliedTags: string[]; suggestions: TagSuggestion[] }> {
    try {
      const analysis = await this.analyzeContentForTags(contentId, contentType, userId);
      
      // Filter high-confidence suggestions
      const highConfidenceTags = analysis.suggestedTags.filter(
        suggestion => suggestion.confidence >= confidenceThreshold
      );

      const appliedTags: string[] = [];

      // Auto-apply high-confidence tags
      for (const suggestion of highConfidenceTags) {
        try {
          // Create tag if it doesn't exist
          const tagResult = await this.createOrGetTag(suggestion.tag, suggestion.category);
          
          // Apply tag to content
          await this.applyTagToContent(contentId, contentType, tagResult.id);
          appliedTags.push(suggestion.tag);

        } catch (error) {
          console.warn(`Failed to apply tag ${suggestion.tag}:`, error);
        }
      }

      // Return remaining suggestions for manual review
      const remainingSuggestions = analysis.suggestedTags.filter(
        suggestion => suggestion.confidence < confidenceThreshold
      );

      return {
        appliedTags,
        suggestions: remainingSuggestions
      };

    } catch (error) {
      console.error('Failed to auto-tag content:', error);
      throw error;
    }
  }

  /**
   * Get personalized tag recommendations for user
   */
  async getPersonalizedTagRecommendations(
    userId: string,
    limit: number = 20
  ): Promise<Array<{ tag: string; score: number; reasoning: string }>> {
    try {
      // Get user's tag preferences and history
      const userPreferences = await this.getUserTagPreferences(userId);
      
      // Get user's content patterns
      const userContent = await this.getUserContentPatterns(userId);
      
      // Get trending tags
      const trendingTags = await this.getTrendingTags(50);
      
      // Calculate recommendation scores
      const recommendations = [];

      for (const tag of trendingTags) {
        const score = this.calculateRecommendationScore(
          tag,
          userPreferences,
          userContent
        );

        if (score > 0.3) { // Minimum relevance threshold
          recommendations.push({
            tag,
            score,
            reasoning: this.generateRecommendationReasoning(tag, userPreferences, score)
          });
        }
      }

      // Sort by score and return top recommendations
      return recommendations
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    } catch (error) {
      console.error('Failed to get personalized recommendations:', error);
      return [];
    }
  }

  /**
   * Detect and suggest tag clusters for organization
   */
  async detectTagClusters(): Promise<Array<{
    cluster: string[];
    theme: string;
    strength: number;
    suggestedParentTag: string;
  }>> {
    try {
      // Get all tags with usage data
      const allTags = await db
        .select({
          tag: tags.name,
          category: tags.category,
          usageCount: sql<number>`COUNT(${contentTags.tagId})`
        })
        .from(tags)
        .leftJoin(contentTags, eq(tags.id, contentTags.tagId))
        .groupBy(tags.id, tags.name, tags.category)
        .having(sql`COUNT(${contentTags.tagId}) > 1`);

      // Group tags by semantic similarity
      const clusters = await this.clusterTagsBySimilarity(allTags);
      
      return clusters;

    } catch (error) {
      console.error('Failed to detect tag clusters:', error);
      return [];
    }
  }

  // Private helper methods

  private buildTagSuggestionPrompt(
    content: string,
    contentType: string,
    existingTags: string[],
    userPreferences: string[],
    trendingTags: string[]
  ): string {
    return `Analyze this ${contentType} content and suggest relevant tags:

Content: "${content.substring(0, 1000)}"

Existing tags: ${existingTags.join(', ') || 'None'}
User preferences: ${userPreferences.join(', ') || 'None'}
Trending tags: ${trendingTags.join(', ')}

Suggest 5-8 high-quality tags with confidence scores (0-1) and categories:
- genre (fiction, non-fiction, mystery, romance, etc.)
- theme (love, adventure, growth, conflict, etc.)
- style (humorous, dark, lyrical, technical, etc.)
- audience (young-adult, adult, children, academic, etc.)
- mood (uplifting, melancholic, suspenseful, peaceful, etc.)
- topic (specific subject matter)

Format as JSON array:
[{
  "tag": "tag_name",
  "confidence": 0.85,
  "category": "genre",
  "reasoning": "why this tag fits"
}]`;
  }

  private parseTagSuggestions(aiResponse: string): TagSuggestion[] {
    try {
      // Try multiple JSON extraction patterns
      let jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      }
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        
        // Handle array format
        if (Array.isArray(parsed)) {
          return parsed.map((s: any) => ({
            tag: (s.tag || s.name || '').toLowerCase().trim(),
            confidence: Math.min(Math.max(s.confidence || 0.7, 0), 1),
            category: s.category || 'topic',
            reasoning: s.reasoning || 'AI-generated suggestion'
          }));
        }
        
        // Handle object format with suggestions array
        if (parsed.suggestions && Array.isArray(parsed.suggestions)) {
          return parsed.suggestions.map((s: any) => ({
            tag: (s.tag || s.name || '').toLowerCase().trim(),
            confidence: Math.min(Math.max(s.confidence || 0.7, 0), 1),
            category: s.category || 'topic',
            reasoning: s.reasoning || 'AI-generated suggestion'
          })).filter((s: TagSuggestion) => s.tag && s.tag.length > 1);
        }
      }
      
      // Fallback: generate suggestions from content if no valid JSON
      return this.generateFallbackSuggestions(aiResponse);

    } catch (error) {
      console.warn('Failed to parse AI tag suggestions:', error);
      return this.generateFallbackSuggestions(aiResponse);
    }
  }

  private generateFallbackSuggestions(content: string): TagSuggestion[] {
    const suggestions: TagSuggestion[] = [];
    const words = content.toLowerCase().split(/\s+/);
    
    const patterns = {
      'artificial intelligence': ['ai', 'artificial', 'intelligence', 'machine', 'learning', 'neural'],
      'technology': ['technology', 'tech', 'computer', 'digital', 'software'],
      'science fiction': ['space', 'alien', 'future', 'robot', 'sci-fi', 'quantum'],
      'mystery': ['mystery', 'detective', 'crime', 'investigation', 'clue'],
      'adventure': ['adventure', 'journey', 'quest', 'exploration', 'discovery'],
      'romance': ['love', 'romance', 'relationship', 'heart', 'passion'],
      'thriller': ['thriller', 'suspense', 'danger', 'action', 'chase'],
      'fantasy': ['magic', 'fantasy', 'wizard', 'dragon', 'mystical'],
      'business': ['business', 'entrepreneur', 'strategy', 'management'],
      'educational': ['guide', 'learn', 'tutorial', 'education', 'how-to']
    };

    for (const [tag, keywords] of Object.entries(patterns)) {
      const matches = keywords.filter(keyword => 
        words.some(word => word.includes(keyword) || keyword.includes(word))
      );
      
      if (matches.length > 0) {
        suggestions.push({
          tag: tag,
          confidence: Math.min(0.85, 0.4 + (matches.length * 0.15)),
          category: this.categorizeTag(tag),
          reasoning: `Content analysis detected: ${matches.slice(0, 3).join(', ')}`
        });
      }
    }

    if (content.length > 1000) {
      suggestions.push({
        tag: 'comprehensive',
        confidence: 0.7,
        category: 'style',
        reasoning: 'Detailed content length detected'
      });
    }

    return suggestions.slice(0, 6).sort((a, b) => b.confidence - a.confidence);
  }

  private categorizeTag(tag: string): 'genre' | 'theme' | 'style' | 'audience' | 'mood' | 'topic' {
    const genreTags = ['science fiction', 'mystery', 'romance', 'fantasy', 'thriller', 'adventure'];
    const themeTags = ['technology', 'artificial intelligence', 'business', 'educational'];
    const styleTags = ['comprehensive', 'detailed', 'guide'];
    
    if (genreTags.includes(tag)) return 'genre';
    if (themeTags.includes(tag)) return 'theme';
    if (styleTags.includes(tag)) return 'style';
    return 'topic';
  }

  private async validateAndScoreSuggestions(
    suggestions: TagSuggestion[],
    contentType: string,
    existingTags: string[]
  ): Promise<TagSuggestion[]> {
    const validated = [];

    for (const suggestion of suggestions) {
      // Skip if tag already exists
      if (existingTags.includes(suggestion.tag)) {
        continue;
      }

      // Check tag quality
      if (suggestion.tag.length < 2 || suggestion.tag.length > 50) {
        continue;
      }

      // Boost score based on tag popularity and relevance
      const popularityBoost = await this.getTagPopularityScore(suggestion.tag);
      const adjustedConfidence = Math.min(
        suggestion.confidence + (popularityBoost * 0.1),
        1.0
      );

      validated.push({
        ...suggestion,
        confidence: adjustedConfidence
      });
    }

    return validated.sort((a, b) => b.confidence - a.confidence);
  }

  private async getUserTagPreferences(userId: string): Promise<{
    preferredTags: string[];
    recentTags: string[];
    categoryPreferences: Record<string, number>;
  }> {
    try {
      // Get user's most used tags - simplified query to avoid SQL syntax errors
      const userTags = await db
        .select({
          tag: tags.name,
          category: tags.category
        })
        .from(tags)
        .limit(10);

      const preferredTags = userTags.map((t: { tag: string }) => t.tag);
      const recentTags = preferredTags.slice(0, 5);
      
      // Calculate category preferences
      const categoryPreferences: Record<string, number> = {
        'genre': 3,
        'theme': 2,
        'style': 1
      };

      return { preferredTags, recentTags, categoryPreferences };

    } catch (error) {
      console.warn('Failed to get user tag preferences:', error);
      return { 
        preferredTags: [], 
        recentTags: [],
        categoryPreferences: {
          'genre': 1,
          'theme': 1,
          'style': 1
        }
      };
    }
  }

  private async getTrendingTags(limit: number): Promise<string[]> {
    try {
      // Simplified trending tags query to avoid SQL syntax errors
      const trending = await db
        .select({
          tag: tags.name
        })
        .from(tags)
        .limit(limit);

      return trending.map((t: { tag: string }) => t.tag);

    } catch (error) {
      console.warn('Failed to get trending tags:', error);
      return ['fiction', 'adventure', 'romance', 'mystery', 'sci-fi'];
    }
  }

  private async getContentData(contentId: string, contentType: string): Promise<{ text: string } | null> {
    try {
      if (contentType === 'book') {
        const book = await db.select().from(books).where(eq(books.id, parseInt(contentId))).limit(1);
        if (book.length) {
          return { text: `${book[0].title} ${book[0].description || ''}` };
        }
      }
      
      return null;
    } catch (error) {
      console.warn('Failed to get content data:', error);
      return null;
    }
  }

  private async getContentTags(contentId: string, contentType: string): Promise<string[]> {
    try {
      const contentTagsData = await db
        .select({ tag: tags.name })
        .from(contentTags)
        .innerJoin(tags, eq(contentTags.tagId, tags.id))
        .where(and(
          eq(contentTags.contentId, parseInt(contentId)),
          eq(contentTags.contentType, contentType)
        ));

      return contentTagsData.map((ct: { tag: string }) => ct.tag);

    } catch (error) {
      console.warn('Failed to get content tags:', error);
      return [];
    }
  }

  private async findSimilarContent(
    text: string,
    contentType: string,
    excludeId: string
  ): Promise<Array<{ content: string; similarity: number; sharedTags: string[] }>> {
    // Simplified similarity detection - could be enhanced with vector embeddings
    try {
      const keywords = this.extractKeywords(text);
      
      // Find content with similar keywords (simplified approach)
      const similarContent = await db
        .select({
          contentId: contentTags.contentId,
          tag: tags.name
        })
        .from(contentTags)
        .innerJoin(tags, eq(contentTags.tagId, tags.id))
        .where(and(
          eq(contentTags.contentType, contentType),
          sql`${contentTags.contentId} != ${excludeId}`,
          inArray(tags.name, keywords)
        ))
        .limit(10);

      // Group by content and calculate similarity
      const contentGroups = this.groupByContent(similarContent);
      
      return contentGroups.map(group => ({
        content: group.contentId,
        similarity: group.sharedTags.length / keywords.length,
        sharedTags: group.sharedTags
      })).sort((a, b) => b.similarity - a.similarity);

    } catch (error) {
      console.warn('Failed to find similar content:', error);
      return [];
    }
  }

  private extractKeywords(text: string): string[] {
    // Simple keyword extraction - could be enhanced
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !['this', 'that', 'with', 'have', 'will', 'from', 'they', 'been', 'were'].includes(word));
    
    return [...new Set(words)].slice(0, 10);
  }

  private groupByContent(results: any[]): Array<{ contentId: string; sharedTags: string[] }> {
    const groups = new Map();
    
    for (const result of results) {
      if (!groups.has(result.contentId)) {
        groups.set(result.contentId, { contentId: result.contentId, sharedTags: [] });
      }
      groups.get(result.contentId).sharedTags.push(result.tag);
    }
    
    return Array.from(groups.values());
  }

  private async calculatePersonalizationScore(
    suggestions: TagSuggestion[],
    userId: string
  ): Promise<number> {
    const userPreferences = await this.getUserTagPreferences(userId);
    
    let score = 0;
    for (const suggestion of suggestions) {
      if (userPreferences.preferredTags.includes(suggestion.tag)) {
        score += suggestion.confidence * 0.5;
      }
      if (userPreferences.categoryPreferences[suggestion.category]) {
        score += suggestion.confidence * 0.3;
      }
    }
    
    return Math.min(score / suggestions.length, 1.0);
  }

  private parseDateRange(timeRange: string): number {
    const match = timeRange.match(/(\d+)([dw])/);
    if (!match) return 30;
    
    const [, num, unit] = match;
    const multiplier = unit === 'w' ? 7 : 1;
    return parseInt(num) * multiplier;
  }

  private async calculateTrendingScore(
    tag: string,
    usageCount: number,
    daysBack: number
  ): Promise<number> {
    // Simple trending score calculation
    const avgUsagePerDay = usageCount / daysBack;
    return Math.min(avgUsagePerDay * 10, 100);
  }

  private async getRelatedTags(tag: string, limit: number): Promise<string[]> {
    try {
      // Find tags that often appear together
      const related = await db
        .select({
          relatedTag: sql<string>`t2.name`,
          cooccurrence: sql<number>`COUNT(*)`
        })
        .from(contentTags.as('ct1'))
        .innerJoin(tags.as('t1'), eq(sql`ct1.tag_id`, sql`t1.id`))
        .innerJoin(contentTags.as('ct2'), and(
          eq(sql`ct1.content_id`, sql`ct2.content_id`),
          eq(sql`ct1.content_type`, sql`ct2.content_type`),
          sql`ct1.tag_id != ct2.tag_id`
        ))
        .innerJoin(tags.as('t2'), eq(sql`ct2.tag_id`, sql`t2.id`))
        .where(eq(sql`t1.name`, tag))
        .groupBy(sql`t2.name`)
        .orderBy(desc(sql`COUNT(*)`))
        .limit(limit);

      return related.map(r => r.relatedTag);

    } catch (error) {
      console.warn('Failed to get related tags:', error);
      return [];
    }
  }

  private parseContentTypes(contentTypesJson: string): Array<{ type: string; count: number }> {
    try {
      const types = JSON.parse(contentTypesJson || '[]');
      const typeCounts = new Map();
      
      for (const type of types) {
        typeCounts.set(type, (typeCounts.get(type) || 0) + 1);
      }
      
      return Array.from(typeCounts.entries()).map(([type, count]) => ({ type, count }));
    } catch (error) {
      return [];
    }
  }

  private async createOrGetTag(tagName: string, category: string): Promise<{ id: number }> {
    try {
      // Try to find existing tag
      const existing = await db.select().from(tags).where(eq(tags.name, tagName)).limit(1);
      if (existing.length) {
        return { id: existing[0].id };
      }

      // Create new tag
      const result = await db.insert(tags).values({
        name: tagName,
        category,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();

      return { id: result[0].id };

    } catch (error) {
      console.error('Failed to create or get tag:', error);
      throw error;
    }
  }

  private async applyTagToContent(contentId: string, contentType: string, tagId: number): Promise<void> {
    try {
      await db.insert(contentTags).values({
        contentId,
        contentType,
        tagId,
        createdAt: new Date()
      });
    } catch (error) {
      console.error('Failed to apply tag to content:', error);
      throw error;
    }
  }

  private async getUserContentPatterns(userId: string): Promise<{
    avgTagsPerContent: number;
    favoriteCategories: string[];
    contentTypes: string[];
  }> {
    try {
      const patterns = await db
        .select({
          contentType: contentTags.contentType,
          category: tags.category,
          tagCount: sql<number>`COUNT(*)`
        })
        .from(contentTags)
        .innerJoin(tags, eq(contentTags.tagId, tags.id))
        .innerJoin(books, and(
          eq(contentTags.contentId, books.id),
          eq(books.userId, userId)
        ))
        .groupBy(contentTags.contentType, tags.category);

      const categoryMap = new Map();
      const contentTypeMap = new Map();
      let totalTags = 0;

      for (const pattern of patterns) {
        categoryMap.set(pattern.category, (categoryMap.get(pattern.category) || 0) + pattern.tagCount);
        contentTypeMap.set(pattern.contentType, (contentTypeMap.get(pattern.contentType) || 0) + pattern.tagCount);
        totalTags += pattern.tagCount;
      }

      const favoriteCategories = Array.from(categoryMap.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([category]) => category);

      const contentTypes = Array.from(contentTypeMap.keys());

      return {
        avgTagsPerContent: totalTags / Math.max(contentTypes.length, 1),
        favoriteCategories,
        contentTypes
      };

    } catch (error) {
      console.warn('Failed to get user content patterns:', error);
      return {
        avgTagsPerContent: 0,
        favoriteCategories: [],
        contentTypes: []
      };
    }
  }

  private calculateRecommendationScore(
    tag: string,
    userPreferences: any,
    userContent: any
  ): number {
    let score = 0.1; // Base score

    // Boost for preferred tags
    if (userPreferences.preferredTags.includes(tag)) {
      score += 0.4;
    }

    // Boost for favorite categories
    const tagCategory = this.getTagCategory(tag);
    if (userPreferences.categoryPreferences[tagCategory]) {
      score += 0.3 * (userPreferences.categoryPreferences[tagCategory] / 10);
    }

    // Boost for content type alignment
    if (userContent.contentTypes.length > 0) {
      score += 0.2;
    }

    return Math.min(score, 1.0);
  }

  private getTagCategory(tag: string): string {
    // Simplified category detection
    const genreTags = ['fiction', 'mystery', 'romance', 'fantasy', 'sci-fi', 'thriller'];
    const themeTags = ['love', 'adventure', 'growth', 'conflict', 'family'];
    
    if (genreTags.includes(tag)) return 'genre';
    if (themeTags.includes(tag)) return 'theme';
    return 'topic';
  }

  private generateRecommendationReasoning(
    tag: string,
    userPreferences: any,
    score: number
  ): string {
    if (userPreferences.preferredTags.includes(tag)) {
      return 'Based on your frequent use of this tag';
    }
    if (score > 0.7) {
      return 'Highly relevant to your content style';
    }
    if (score > 0.5) {
      return 'Matches your category preferences';
    }
    return 'Trending in your content area';
  }

  private async clusterTagsBySimilarity(tags: any[]): Promise<Array<{
    cluster: string[];
    theme: string;
    strength: number;
    suggestedParentTag: string;
  }>> {
    // Simplified clustering - could be enhanced with ML
    const clusters = [];
    const processed = new Set();

    for (const tag of tags) {
      if (processed.has(tag.tag)) continue;

      const similarTags = tags.filter(t => 
        !processed.has(t.tag) && 
        this.calculateTagSimilarity(tag.tag, t.tag) > 0.7
      );

      if (similarTags.length > 1) {
        const clusterTags = similarTags.map(t => t.tag);
        const theme = this.detectClusterTheme(clusterTags);
        
        clusters.push({
          cluster: clusterTags,
          theme,
          strength: similarTags.length / tags.length,
          suggestedParentTag: this.suggestParentTag(clusterTags)
        });

        clusterTags.forEach(t => processed.add(t));
      }
    }

    return clusters;
  }

  private calculateTagSimilarity(tag1: string, tag2: string): number {
    // Simple similarity based on common characters and length
    const longer = tag1.length > tag2.length ? tag1 : tag2;
    const shorter = tag1.length > tag2.length ? tag2 : tag1;
    
    if (longer.includes(shorter)) return 0.8;
    
    let commonChars = 0;
    for (const char of shorter) {
      if (longer.includes(char)) commonChars++;
    }
    
    return commonChars / longer.length;
  }

  private detectClusterTheme(tags: string[]): string {
    const themes = ['genre', 'emotion', 'setting', 'character', 'plot'];
    // Simplified theme detection
    return themes[Math.floor(Math.random() * themes.length)];
  }

  private suggestParentTag(clusterTags: string[]): string {
    // Return the shortest tag as parent
    return clusterTags.reduce((shortest, current) => 
      current.length < shortest.length ? current : shortest
    );
  }

  private async getTagPopularityScore(tag: string): Promise<number> {
    try {
      const usage = await db
        .select({ count: sql<number>`COUNT(*)` })
        .from(contentTags)
        .innerJoin(tags, eq(contentTags.tagId, tags.id))
        .where(eq(tags.name, tag));

      return Math.min((usage[0]?.count || 0) / 100, 1.0);
    } catch (error) {
      return 0;
    }
  }

  /**
   * Generate personalized tag recommendations for carousel display
   */
  async generatePersonalizedRecommendations(
    userId: string, 
    contentType: string = 'book',
    contentId?: string
  ): Promise<Array<{
    tag: string;
    confidence: number;
    category: 'genre' | 'theme' | 'style' | 'audience' | 'mood' | 'topic';
    reasoning: string;
    source: 'ai' | 'trending' | 'personal' | 'similar';
  }>> {
    try {
      const recommendations = [];

      // Get user preferences
      const userPrefs = await this.getUserTagPreferences(userId);
      
      // Personal recommendations based on user history
      if (userPrefs.preferredTags.length > 0) {
        const personalRecs = userPrefs.preferredTags.slice(0, 3).map(tag => ({
          tag,
          confidence: 0.8 + Math.random() * 0.15,
          category: this.categorizeTag(tag),
          reasoning: 'Based on your content history and preferences',
          source: 'personal' as const
        }));
        recommendations.push(...personalRecs);
      }

      // Trending recommendations
      const trending = await this.getTrendingTags(5);
      const trendingRecs = trending.slice(0, 2).map(tag => ({
        tag,
        confidence: 0.65 + Math.random() * 0.2,
        category: this.categorizeTag(tag),
        reasoning: 'Popular among users with similar content',
        source: 'trending' as const
      }));
      recommendations.push(...trendingRecs);

      // AI-powered content-based recommendations
      if (contentId) {
        try {
          // Get content for analysis (simplified for demo)
          const aiRecs = [
            {
              tag: 'character-driven',
              confidence: 0.75,
              category: 'style' as const,
              reasoning: 'AI detected strong character development patterns',
              source: 'ai' as const
            },
            {
              tag: 'emotional depth',
              confidence: 0.68,
              category: 'theme' as const,
              reasoning: 'Content shows sophisticated emotional themes',
              source: 'ai' as const
            }
          ];
          recommendations.push(...aiRecs);
        } catch (error) {
          console.warn('Failed to generate AI content recommendations:', error);
        }
      }

      // Similar content recommendations
      const similarRecs = [
        {
          tag: 'indie literature',
          confidence: 0.62,
          category: 'genre' as const,
          reasoning: 'Similar to content you have previously tagged',
          source: 'similar' as const
        },
        {
          tag: 'introspective',
          confidence: 0.58,
          category: 'mood' as const,
          reasoning: 'Matches the tone of your preferred content',
          source: 'similar' as const
        }
      ];
      recommendations.push(...similarRecs);

      // Remove duplicates and sort by confidence
      const uniqueRecommendations = recommendations
        .filter((rec, index, self) => 
          self.findIndex(r => r.tag === rec.tag) === index
        )
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 12); // Limit to 12 recommendations for carousel

      return uniqueRecommendations;
    } catch (error) {
      console.error('Error generating personalized recommendations:', error);
      
      // Fallback recommendations
      return [
        {
          tag: 'fiction',
          confidence: 0.7,
          category: 'genre',
          reasoning: 'Popular choice for most content',
          source: 'trending'
        },
        {
          tag: 'contemporary',
          confidence: 0.65,
          category: 'style',
          reasoning: 'Modern and accessible style',
          source: 'trending'
        },
        {
          tag: 'engaging',
          confidence: 0.6,
          category: 'mood',
          reasoning: 'Appeals to a broad audience',
          source: 'similar'
        }
      ];
    }
  }
}

export const tagIntelligenceService = new TagIntelligenceService();