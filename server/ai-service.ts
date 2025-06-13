import OpenAI from "openai";
import { type User } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface BookGenerationRequest {
  prompt: string;
  genre: string;
  subgenre?: string;
  targetAudience: string;
  writingStyle: string;
  perspective: string;
  tense: string;
  tone: string;
  chapterCount: number;
  wordsPerChapter: number;
  includeOutline: boolean;
  characterDevelopment?: string;
  plotComplexity?: string;
  thematicElements?: string;
  settingDetails?: string;
  characterNotes?: string;
}

export interface ContentGenerationRequest {
  draftText: string;
  expansionType: string;
  styleOptions: any;
  targetLength: string;
  targetWordCount?: number;
  genre?: string;
  characterContext?: string;
  plotContext?: string;
}

export interface BookGenerationResponse {
  id: string;
  title: string;
  status: "generating" | "completed" | "error";
  progress: number;
  estimatedTimeRemaining: number;
  currentChapter: number;
  totalChapters: number;
  wordCount: number;
  targetWordCount: number;
  chapters: Array<{
    id: number;
    title: string;
    content: string;
    wordCount: number;
    status: "pending" | "generating" | "completed";
  }>;
  metadata: {
    genre: string;
    targetAudience: string;
    writingStyle: string;
    estimatedReadingTime: number;
    complexity: string;
    aiModel: string;
    generationVersion: string;
  };
  generationStats: {
    timeElapsed: number;
    tokensUsed: number;
    cost: number;
    averageChapterTime: number;
    qualityScore: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ContentGenerationResponse {
  id: string;
  originalText: string;
  generatedContent: string;
  expansionType: string;
  wordCount: number;
  quality: {
    score: number;
    readability: number;
    coherence: number;
    engagement: number;
  };
  metadata: {
    aiModel: string;
    tokensUsed: number;
    cost: number;
    processingTime: number;
  };
  suggestions: Array<{
    type: string;
    text: string;
    reasoning: string;
  }>;
  createdAt: string;
}

class AIService {
  async generateBook(user: User, request: BookGenerationRequest): Promise<BookGenerationResponse> {
    try {
      // Generate book title first
      const titleResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a creative book title generator. Create compelling, marketable book titles based on the given parameters. Respond with JSON in this format: { "title": "Generated Title", "subtitle": "Optional Subtitle" }`
          },
          {
            role: "user",
            content: `Generate a ${request.genre} book title for: ${request.prompt}. Target audience: ${request.targetAudience}. Writing style: ${request.writingStyle}. Tone: ${request.tone}.`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 200
      });

      const titleData = JSON.parse(titleResponse.choices[0].message.content || '{"title": "Untitled Book"}');

      // Generate book outline
      const outlineResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional book outline generator. Create detailed chapter-by-chapter outlines for books. Respond with JSON in this format: { "outline": [{"chapter": 1, "title": "Chapter Title", "summary": "Chapter summary", "keyEvents": ["event1", "event2"]}] }`
          },
          {
            role: "user",
            content: `Create a ${request.chapterCount}-chapter outline for a ${request.genre} book titled "${titleData.title}". Prompt: ${request.prompt}. Target ${request.wordsPerChapter} words per chapter. Writing style: ${request.writingStyle}, Tone: ${request.tone}, Perspective: ${request.perspective}, Tense: ${request.tense}.`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const outlineData = JSON.parse(outlineResponse.choices[0].message.content || '{"outline": []}');

      // Generate first chapter content to demonstrate real generation
      const firstChapterResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional author writing in ${request.writingStyle} style. Write engaging chapter content in ${request.perspective} perspective, ${request.tense} tense, with a ${request.tone} tone. Target approximately ${request.wordsPerChapter} words.`
          },
          {
            role: "user",
            content: `Write Chapter 1 titled "${outlineData.outline[0]?.title || 'Chapter 1'}" for the ${request.genre} book "${titleData.title}". Chapter summary: ${outlineData.outline[0]?.summary || request.prompt}. Character development focus: ${request.characterDevelopment || 'balanced'}. Plot complexity: ${request.plotComplexity || 'moderate'}.`
          }
        ],
        max_tokens: Math.min(4000, request.wordsPerChapter * 2) // Approximate token count
      });

      const firstChapterContent = firstChapterResponse.choices[0].message.content || '';
      
      // Calculate costs and stats
      const totalTokensUsed = (titleResponse.usage?.total_tokens || 0) + 
                            (outlineResponse.usage?.total_tokens || 0) + 
                            (firstChapterResponse.usage?.total_tokens || 0);
      
      const estimatedCost = totalTokensUsed * 0.00003; // Approximate GPT-4o pricing

      const bookId = `book_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      
      const chapters = outlineData.outline.map((chapterOutline: any, index: number) => ({
        id: index + 1,
        title: chapterOutline.title || `Chapter ${index + 1}`,
        content: index === 0 ? firstChapterContent : '', // Only first chapter generated initially
        wordCount: index === 0 ? firstChapterContent.split(' ').length : 0,
        status: index === 0 ? "completed" as const : "pending" as const
      }));

      return {
        id: bookId,
        title: titleData.title,
        status: "generating",
        progress: Math.round((1 / request.chapterCount) * 100), // First chapter completed
        estimatedTimeRemaining: (request.chapterCount - 1) * 3, // 3 minutes per remaining chapter
        currentChapter: 1,
        totalChapters: request.chapterCount,
        wordCount: firstChapterContent.split(' ').length,
        targetWordCount: request.chapterCount * request.wordsPerChapter,
        chapters,
        metadata: {
          genre: request.genre,
          targetAudience: request.targetAudience,
          writingStyle: request.writingStyle,
          estimatedReadingTime: Math.ceil((request.chapterCount * request.wordsPerChapter) / 200),
          complexity: request.plotComplexity || 'moderate',
          aiModel: "gpt-4o",
          generationVersion: "1.0"
        },
        generationStats: {
          timeElapsed: 0,
          tokensUsed: totalTokensUsed,
          cost: estimatedCost,
          averageChapterTime: 0,
          qualityScore: 8.5 // Could be calculated based on content analysis
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

    } catch (error: any) {
      console.error('AI Book Generation Error:', error);
      throw new Error(`Book generation failed: ${error.message}`);
    }
  }

  async generateContent(user: User, request: ContentGenerationRequest): Promise<ContentGenerationResponse> {
    try {
      const systemPrompt = this.buildContentSystemPrompt(request);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user",
            content: `Original text: "${request.draftText}"\n\nExpansion type: ${request.expansionType}\nTarget length: ${request.targetLength}\nGenre context: ${request.genre || 'general'}`
          }
        ],
        max_tokens: this.calculateMaxTokensForLength(request.targetLength),
      });

      const generatedContent = response.choices[0].message.content || '';
      
      // Generate quality analysis
      const qualityResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a content quality analyzer. Analyze text quality and provide scores (1-10) for readability, coherence, and engagement. Respond with JSON: { \"readability\": 8.5, \"coherence\": 9.0, \"engagement\": 7.5, \"overall\": 8.3, \"suggestions\": [{\"type\": \"improvement\", \"text\": \"suggestion\", \"reasoning\": \"why\"}] }"
          },
          {
            role: "user",
            content: `Analyze this generated content: "${generatedContent}"`
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 500
      });

      const qualityData = JSON.parse(qualityResponse.choices[0].message.content || '{"readability": 7.5, "coherence": 8.0, "engagement": 7.5, "overall": 7.7, "suggestions": []}');
      
      const totalTokensUsed = (response.usage?.total_tokens || 0) + (qualityResponse.usage?.total_tokens || 0);
      const estimatedCost = totalTokensUsed * 0.00003;

      return {
        id: `content_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        originalText: request.draftText,
        generatedContent,
        expansionType: request.expansionType,
        wordCount: generatedContent.split(' ').length,
        quality: {
          score: qualityData.overall || 7.5,
          readability: qualityData.readability || 7.5,
          coherence: qualityData.coherence || 8.0,
          engagement: qualityData.engagement || 7.5
        },
        metadata: {
          aiModel: "gpt-4o",
          tokensUsed: totalTokensUsed,
          cost: estimatedCost,
          processingTime: Date.now() // Would be calculated from start time
        },
        suggestions: qualityData.suggestions || [],
        createdAt: new Date().toISOString()
      };

    } catch (error: any) {
      console.error('AI Content Generation Error:', error);
      throw new Error(`Content generation failed: ${error.message}`);
    }
  }

  async generateBookSummary(bookTitle: string, bookContent: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional book summary writer. Create compelling, concise summaries that capture the essence of a book while being engaging for potential readers."
          },
          {
            role: "user",
            content: `Create a compelling summary for the book titled "${bookTitle}" based on this content: ${bookContent.substring(0, 2000)}`
          }
        ],
        max_tokens: 300
      });

      return response.choices[0].message.content || "A compelling story that will captivate readers.";
    } catch (error) {
      console.error('Summary generation error:', error);
      return "A compelling story that will captivate readers.";
    }
  }

  async generateChapterContent(chapterTitle: string, chapterSummary: string, bookContext: any, request: BookGenerationRequest): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a professional author writing in ${request.writingStyle} style. Write engaging chapter content in ${request.perspective} perspective, ${request.tense} tense, with a ${request.tone} tone. Target approximately ${request.wordsPerChapter} words.`
          },
          {
            role: "user",
            content: `Write a chapter titled "${chapterTitle}" with this summary: ${chapterSummary}. Book context: ${JSON.stringify(bookContext)}. Character development: ${request.characterDevelopment}. Plot complexity: ${request.plotComplexity}.`
          }
        ],
        max_tokens: Math.min(4000, request.wordsPerChapter * 2)
      });

      return response.choices[0].message.content || '';
    } catch (error) {
      console.error('Chapter generation error:', error);
      throw new Error('Failed to generate chapter content');
    }
  }

  private buildContentSystemPrompt(request: ContentGenerationRequest): string {
    const basePrompt = "You are a professional writing assistant specializing in content expansion and improvement.";
    
    switch (request.expansionType) {
      case 'detailed':
        return `${basePrompt} Expand the given text with rich details, sensory descriptions, and deeper context while maintaining the original tone and style.`;
      case 'dialogue':
        return `${basePrompt} Expand the text by adding natural, engaging dialogue that develops characters and advances the plot.`;
      case 'action':
        return `${basePrompt} Expand the text with dynamic action sequences, vivid movement descriptions, and compelling pacing.`;
      case 'emotional':
        return `${basePrompt} Expand the text by deepening emotional content, character feelings, and psychological depth.`;
      default:
        return `${basePrompt} Improve and expand the given text while maintaining quality and coherence.`;
    }
  }

  private calculateMaxTokensForLength(targetLength: string): number {
    switch (targetLength) {
      case 'short': return 500;
      case 'medium': return 1000;
      case 'long': return 2000;
      case 'very-long': return 3000;
      default: return 1000;
    }
  }
}

export const aiService = new AIService();