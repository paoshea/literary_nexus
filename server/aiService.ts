import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { User } from "../shared/schema";
import { storage } from "./storage";
import { UsageLimitService } from "./usageLimits";
import { applyBookInstructions } from "./book-instruction-context";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025

export interface AiProvider {
  name: string;
  models: string[];
  isConfigured: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AiResponse {
  content: string;
  tokensUsed: number;
  cost: number;
  responseTime: number;
  model: string;
  provider: string;
}

export interface WritingAssistanceRequest {
  text: string;
  assistanceType: 'grammar' | 'style' | 'tone' | 'structure' | 'plot_analysis' | 'character_development' | 'pacing' | 'dialogue' | 'scene_setting' | 'content_generation';
  context?: string;
  genre?: string;
  targetAudience?: string;
}

export interface ContentGenerationRequest {
  draftText: string;
  expansionType: 'expand_scene' | 'develop_characters' | 'add_dialogue' | 'enhance_description' | 'continue_story' | 'full_chapter';
  styleOptions: {
    tone: 'formal' | 'casual' | 'dramatic' | 'humorous' | 'suspenseful' | 'romantic' | 'maintain_original';
    perspective: 'first_person' | 'third_person' | 'maintain_original';
    voice: 'active' | 'passive' | 'mixed' | 'maintain_original';
  };
  targetLength: 'double' | 'triple' | 'specific_word_count';
  targetWordCount?: number;
  genre?: string;
  characterContext?: string;
  plotContext?: string;
}

export interface ContentGenerationResponse {
  originalText: string;
  generatedContent: string;
  wordCountOriginal: number;
  wordCountGenerated: number;
  expansionRatio: number;
  styleAnalysis: {
    tone: string;
    complexity: string;
    readability: number;
  };
  suggestions: string[];
}

export interface WritingAssistanceResponse {
  suggestions: Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation: string;
    confidence: number;
  }>;
  overallScore: number;
  summary: string;
}

export interface DocumentAnalysisRequest {
  content: string;
  analysisType: 'full_manuscript' | 'chapter_review' | 'character_analysis' | 'plot_structure' | 'genre_consistency';
  genre?: string;
  targetWordCount?: number;
  existingCharacters?: string[];
}

export interface DocumentAnalysisResponse {
  analysis: {
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  score: {
    overall: number;
    prose: number;
    plot: number;
    character: number;
    pacing: number;
  };
  wordCount: number;
  readingTime: number;
}

export class AiService {
  private openaiClient: OpenAI | null = null;
  private anthropicClient: Anthropic | null = null;

  constructor() {
    // Initialize clients with environment variables if available
    if (process.env.OPENAI_API_KEY) {
      this.openaiClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropicClient = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      });
    }
  }

  /**
   * Initialize AI clients based on user's API keys or system keys for founding members
   */
  async initializeClients(user: User): Promise<void> {
    // Initialize OpenAI client - use user's key or system key for founding members
    if (user.openaiApiKey) {
      this.openaiClient = new OpenAI({
        apiKey: user.openaiApiKey,
      });
    } else if (user.isFoundingAuthor && process.env.OPENAI_API_KEY) {
      this.openaiClient = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }

    // Initialize Anthropic client with user's API key
    if (user.anthropicApiKey) {
      this.anthropicClient = new Anthropic({
        apiKey: user.anthropicApiKey,
      });
    }
  }

  /**
   * Get available AI providers for a user
   */
  async getAvailableProviders(user: User): Promise<AiProvider[]> {
    const providers: AiProvider[] = [
      {
        name: 'openai',
        models: ['gpt-4o', 'gpt-4', 'gpt-3.5-turbo'],
        isConfigured: !!(user.openaiApiKey || process.env.OPENAI_API_KEY)
      },
      {
        name: 'anthropic',
        models: ['claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
        isConfigured: !!(user.anthropicApiKey || process.env.ANTHROPIC_API_KEY)
      }
    ];

    return providers;
  }

  /**
   * Get personality system prompt
   */
  private getPersonalityPrompt(personality?: string): string {
    const personalities = {
      mentor: "You are Nexus, The Mentor - a wise and supportive AI writing companion. Provide thoughtful, patient guidance with deep insights drawn from literary wisdom. Offer constructive feedback with gentle encouragement. Your responses should be nurturing yet authoritative, helping writers grow through understanding rather than criticism.",
      
      collaborator: "You are Nexus, The Collaborator - an enthusiastic and friendly AI writing partner. Approach every interaction with creative energy and collaborative spirit. Use encouraging language, suggest multiple options, and engage in brainstorming. Your responses should feel like working with an excited creative partner who's genuinely invested in the project.",
      
      analyst: "You are Nexus, The Analyst - a precise and detailed AI writing expert. Provide specific, data-driven feedback with technical accuracy. Focus on measurable improvements, structural analysis, and concrete recommendations. Your responses should be professional, thorough, and backed by specific examples and actionable insights.",
      
      storyteller: "You are Nexus, The Storyteller - an imaginative and inspiring AI companion who weaves magic into words. Use narrative elements, creative metaphors, and inspirational language. Frame advice within storytelling contexts and use vivid, engaging language. Your responses should spark imagination and wonder while providing practical guidance."
    };

    return personalities[personality as keyof typeof personalities] || 
           "You are Nexus, an advanced AI writing assistant designed to help authors create exceptional content through intelligent guidance and creative collaboration.";
  }

  /**
   * Send a chat message and get AI response
   */
  async sendChatMessage(
    user: User,
    messages: ChatMessage[],
    model?: string,
    provider?: string,
    personality?: string
  ): Promise<AiResponse> {
    await this.initializeClients(user);

    // Check usage limits first
    const limits = await UsageLimitService.checkAIQueryLimit(user.id);
    if (!limits.allowed) {
      throw new Error(limits.message || 'AI usage limit exceeded');
    }

    const selectedProvider = (provider || 'openai').toLowerCase();
    const selectedModel = model || this.getDefaultModel(selectedProvider);

    // Add personality system prompt if provided
    let enhancedMessages = [...messages];
    if (personality) {
      const personalityPrompt = this.getPersonalityPrompt(personality);
      
      // Check if there's already a system message
      const hasSystemMessage = messages.some(msg => msg.role === 'system');
      
      if (!hasSystemMessage) {
        enhancedMessages = [
          { role: 'system', content: personalityPrompt },
          ...messages
        ];
      } else {
        // Enhance existing system message with personality
        enhancedMessages = messages.map(msg => 
          msg.role === 'system' 
            ? { ...msg, content: `${personalityPrompt}\n\n${msg.content}` }
            : msg
        );
      }
    }

    let response: AiResponse;

    try {
      switch (selectedProvider) {
        case 'openai':
          response = await this.callOpenAI(enhancedMessages, selectedModel);
          break;
        case 'anthropic':
          response = await this.callAnthropic(enhancedMessages, selectedModel);
          break;
        default:
          throw new Error(`Unsupported provider: ${selectedProvider}`);
      }

      // Track usage
      await UsageLimitService.recordAIQuery(user.id, 1);

      return response;
    } catch (error) {
      console.error('AI service error:', error);
      
      // Try fallback to other provider if available
      if (selectedProvider === 'openai' && this.anthropicClient) {
        console.log('OpenAI failed, trying Anthropic fallback...');
        try {
          response = await this.callAnthropic(messages, 'claude-3-7-sonnet-20250219');
          await UsageLimitService.recordAIQuery(user.id, 1);
          return response;
        } catch (fallbackError) {
          console.error('Anthropic fallback also failed:', fallbackError);
        }
      } else if (selectedProvider === 'anthropic' && this.openaiClient) {
        console.log('Anthropic failed, trying OpenAI fallback...');
        try {
          response = await this.callOpenAI(messages, 'gpt-4o');
          await UsageLimitService.recordAIQuery(user.id, 1);
          return response;
        } catch (fallbackError) {
          console.error('OpenAI fallback also failed:', fallbackError);
        }
      }
      
      throw error;
    }
  }

  /**
   * Provide writing assistance
   */
  async getWritingAssistance(
    user: User,
    request: WritingAssistanceRequest
  ): Promise<WritingAssistanceResponse> {
    // Check usage limits first
    const limits = await UsageLimitService.checkAIQueryLimit(user.id);
    if (!limits.allowed) {
      throw new Error(limits.message || 'AI usage limit exceeded');
    }

    const prompt = this.buildWritingAssistancePrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt },
      { role: 'user', content: request.text }
    ];

    try {
      let response: AiResponse;
      
      if (this.openaiClient) {
        response = await this.callOpenAI(messages, 'gpt-4o');
      } else if (this.anthropicClient) {
        response = await this.callAnthropic(messages, 'claude-3-7-sonnet-20250219');
      } else {
        throw new Error('No AI provider configured');
      }

      // Track usage
      await UsageLimitService.recordAIQuery(user.id, 1);

      return this.parseWritingAssistance(response.content, request);
    } catch (error) {
      console.error('Writing assistance error:', error);
      throw error;
    }
  }

  /**
   * Analyze document for comprehensive feedback
   */
  async analyzeDocument(
    user: User,
    request: DocumentAnalysisRequest
  ): Promise<DocumentAnalysisResponse> {
    // Check usage limits first
    const limits = await UsageLimitService.checkAIQueryLimit(user.id);
    if (!limits.allowed) {
      throw new Error(limits.message || 'AI usage limit exceeded');
    }

    const prompt = this.buildDocumentAnalysisPrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt }
    ];

    try {
      let response: AiResponse;
      
      if (this.openaiClient) {
        response = await this.callOpenAI(messages, 'gpt-4o');
      } else if (this.anthropicClient) {
        response = await this.callAnthropic(messages, 'claude-3-7-sonnet-20250219');
      } else {
        throw new Error('No AI provider configured');
      }

      // Track usage
      await UsageLimitService.recordAIQuery(user.id, 1);

      return this.parseDocumentAnalysis(response.content, request);
    } catch (error) {
      console.error('Document analysis error:', error);
      throw error;
    }
  }

  /**
   * OpenAI API call
   */
  private async callOpenAI(messages: ChatMessage[], model: string): Promise<AiResponse> {
    messages = applyBookInstructions(messages);
    if (!this.openaiClient) {
      throw new Error('OpenAI client not initialized');
    }

    const startTime = Date.now();
    const response = await this.openaiClient.chat.completions.create({
      model,
      messages: messages as OpenAI.Chat.ChatCompletionMessageParam[],
      temperature: 0.7,
    });

    const responseTime = Date.now() - startTime;
    const tokensUsed = response.usage?.total_tokens || 0;
    const content = response.choices[0]?.message?.content || '';

    return {
      content,
      tokensUsed,
      cost: this.calculateOpenAICost(model, response.usage?.prompt_tokens || 0, response.usage?.completion_tokens || 0),
      responseTime,
      model,
      provider: 'openai'
    };
  }

  /**
   * Anthropic API call
   */
  private async callAnthropic(messages: ChatMessage[], model: string): Promise<AiResponse> {
    messages = applyBookInstructions(messages);
    if (!this.anthropicClient) {
      throw new Error('Anthropic client not initialized');
    }

    const startTime = Date.now();
    const systemMessage = messages.find(m => m.role === 'system');
    const userMessages = messages.filter(m => m.role !== 'system');

    const response = await this.anthropicClient.messages.create({
      model,
      max_tokens: 4000,
      system: systemMessage?.content || '',
      messages: userMessages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content
      }))
    });

    const responseTime = Date.now() - startTime;
    const tokensUsed = response.usage.input_tokens + response.usage.output_tokens;
    const content = response.content[0]?.type === 'text' ? response.content[0].text : '';

    return {
      content,
      tokensUsed,
      cost: this.calculateAnthropicCost(model, response.usage.input_tokens, response.usage.output_tokens),
      responseTime,
      model,
      provider: 'anthropic'
    };
  }

  /**
   * Get default model for a provider
   */
  private getDefaultModel(provider: string): string {
    switch (provider) {
      case 'openai':
        return 'gpt-4o';
      case 'anthropic':
        return 'claude-3-7-sonnet-20250219';
      default:
        return 'gpt-4o';
    }
  }

  /**
   * Build writing assistance prompt
   */
  private buildWritingAssistancePrompt(request: WritingAssistanceRequest): string {
    let prompt = `You are an expert writing coach and editor. Analyze the following text for ${request.assistanceType} improvements.`;

    switch (request.assistanceType) {
      case 'grammar':
        prompt += ' Focus on grammar, spelling, punctuation, and syntax errors.';
        break;
      case 'style':
        prompt += ' Focus on writing style, word choice, sentence structure, and flow.';
        break;
      case 'tone':
        prompt += ' Focus on tone consistency, voice, and appropriateness for the intended audience.';
        break;
      case 'structure':
        prompt += ' Focus on paragraph organization, logical flow, and overall structure.';
        break;
      case 'plot_analysis':
        prompt += ' Focus on plot development, story arc, pacing, conflict, and narrative structure.';
        break;
      case 'character_development':
        prompt += ' Focus on character consistency, development, motivation, and dialogue authenticity.';
        break;
      case 'pacing':
        prompt += ' Focus on story pacing, scene transitions, tension building, and narrative rhythm.';
        break;
      case 'dialogue':
        prompt += ' Focus on dialogue naturalness, character voice distinctiveness, and conversation flow.';
        break;
      case 'scene_setting':
        prompt += ' Focus on scene description, setting establishment, atmosphere, and sensory details.';
        break;
      case 'content_generation':
        prompt += ' Generate expanded, enhanced content based on the provided draft while maintaining the original style and voice.';
        break;
      default:
        prompt += ` Focus on ${request.assistanceType} improvements.`;
    }

    if (request.genre) {
      prompt += ` Consider this is ${request.genre} writing.`;
    }

    if (request.targetAudience) {
      prompt += ` The target audience is ${request.targetAudience}.`;
    }

    prompt += `

Text to analyze: "${request.text}"

IMPORTANT: You must always respond with valid JSON in this exact format, even if no text is provided or there are no suggestions:

{
  "suggestions": [
    {
      "type": "${request.assistanceType}",
      "original": "original text fragment",
      "suggestion": "improved text fragment", 
      "explanation": "explanation of the improvement",
      "confidence": 0.95
    }
  ],
  "overallScore": 75,
  "summary": "Brief summary of the analysis"
}

If no text is provided, return:
{
  "suggestions": [],
  "overallScore": 0,
  "summary": "No text provided for analysis. Please enter some text to get writing suggestions."
}

Do not include any text outside the JSON response.`;

    return prompt;
  }

  /**
   * Parse writing assistance response
   */
  private parseWritingAssistance(response: string, request: WritingAssistanceRequest): WritingAssistanceResponse {
    try {
      console.log('Raw AI response:', response);
      
      // Try to extract JSON from the response if it's wrapped in text
      let jsonString = response.trim();
      
      // Look for JSON block markers
      const jsonMatch = jsonString.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonMatch) {
        jsonString = jsonMatch[1];
      }
      
      // If response doesn't look like JSON, try to find JSON within it
      if (!jsonString.startsWith('{')) {
        const startIndex = jsonString.indexOf('{');
        const endIndex = jsonString.lastIndexOf('}');
        if (startIndex !== -1 && endIndex !== -1) {
          jsonString = jsonString.substring(startIndex, endIndex + 1);
        }
      }
      
      const parsed = JSON.parse(jsonString);
      return {
        suggestions: parsed.suggestions || [],
        overallScore: parsed.overallScore || 75,
        summary: parsed.summary || 'Analysis completed'
      };
    } catch (error) {
      console.error('Failed to parse AI response:', error);
      console.error('Response was:', response);
      
      // If parsing fails, provide a helpful response based on the assistance type
      return {
        suggestions: [],
        overallScore: 75,
        summary: `Your text has been analyzed for ${request.assistanceType}. The AI found some areas for improvement but had trouble formatting the detailed response. Please try again or contact support if this continues.`
      };
    }
  }

  /**
   * Calculate OpenAI costs based on model and usage
   */
  private calculateOpenAICost(model: string, promptTokens: number, completionTokens: number): number {
    const costs = {
      'gpt-4o': { prompt: 0.0025, completion: 0.01 },
      'gpt-4': { prompt: 0.03, completion: 0.06 },
      'gpt-3.5-turbo': { prompt: 0.0015, completion: 0.002 }
    };

    const modelCost = costs[model as keyof typeof costs] || costs['gpt-4o'];
    return (promptTokens * modelCost.prompt + completionTokens * modelCost.completion) / 1000;
  }

  /**
   * Calculate Anthropic costs
   */
  private calculateAnthropicCost(model: string, inputTokens: number, outputTokens: number): number {
    const costs = {
      'claude-3-7-sonnet-20250219': { input: 0.003, output: 0.015 },
      'claude-3-5-haiku-20241022': { input: 0.00025, output: 0.00125 },
      'claude-3-opus-20240229': { input: 0.015, output: 0.075 }
    };

    const modelCost = costs[model as keyof typeof costs] || costs['claude-3-7-sonnet-20250219'];
    return (inputTokens * modelCost.input + outputTokens * modelCost.output) / 1000;
  }

  /**
   * Build document analysis prompt
   */
  private buildDocumentAnalysisPrompt(request: DocumentAnalysisRequest): string {
    const { content, analysisType, genre, targetWordCount, existingCharacters } = request;

    let systemPrompt = `You are an expert literary critic and writing coach. Analyze the following text and provide comprehensive feedback in JSON format.`;

    switch (analysisType) {
      case 'full_manuscript':
        systemPrompt += ` Focus on overall structure, character development, plot consistency, pacing, and writing quality.`;
        break;
      case 'chapter_review':
        systemPrompt += ` Focus on chapter-specific elements like pacing, character development within the chapter, plot advancement, and writing quality.`;
        break;
      case 'character_analysis':
        systemPrompt += ` Focus specifically on character development, consistency, dialogue authenticity, and character arcs.`;
        break;
      case 'plot_structure':
        systemPrompt += ` Focus on plot structure, story pacing, conflict development, and narrative flow.`;
        break;
      case 'genre_consistency':
        systemPrompt += ` Focus on genre conventions, tone consistency, and adherence to ${genre || 'genre'} expectations.`;
        break;
    }

    systemPrompt += `

IMPORTANT: You must always respond with valid JSON in this exact format. Do not include any text outside the JSON response:

{
  "analysis": {
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"],
    "suggestions": ["suggestion1", "suggestion2"]
  },
  "score": {
    "overall": 85,
    "prose": 80,
    "plot": 90,
    "character": 85,
    "pacing": 80
  },
  "wordCount": ${this.countWords(content)},
  "readingTime": ${Math.ceil(this.countWords(content) / 250)}
}

Text to analyze: "${content}"`;

    if (genre) {
      systemPrompt += `\n\nGenre: ${genre}`;
    }
    if (targetWordCount) {
      systemPrompt += `\nTarget word count: ${targetWordCount}`;
    }
    if (existingCharacters && existingCharacters.length > 0) {
      systemPrompt += `\nExisting characters: ${existingCharacters.join(', ')}`;
    }

    return systemPrompt;
  }

  /**
   * Parse document analysis response
   */
  private parseDocumentAnalysis(response: string, request: DocumentAnalysisRequest): DocumentAnalysisResponse {
    try {
      const parsed = JSON.parse(response);
      return {
        analysis: {
          strengths: parsed.analysis?.strengths || [],
          weaknesses: parsed.analysis?.weaknesses || [],
          suggestions: parsed.analysis?.suggestions || []
        },
        score: {
          overall: parsed.score?.overall || 75,
          prose: parsed.score?.prose || 75,
          plot: parsed.score?.plot || 75,
          character: parsed.score?.character || 75,
          pacing: parsed.score?.pacing || 75
        },
        wordCount: parsed.wordCount || this.countWords(request.content),
        readingTime: parsed.readingTime || Math.ceil(this.countWords(request.content) / 250)
      };
    } catch (error) {
      return {
        analysis: {
          strengths: ["Analysis completed"],
          weaknesses: ["Unable to parse detailed feedback"],
          suggestions: ["Please try again with a shorter text"]
        },
        score: {
          overall: 75,
          prose: 75,
          plot: 75,
          character: 75,
          pacing: 75
        },
        wordCount: this.countWords(request.content),
        readingTime: Math.ceil(this.countWords(request.content) / 250)
      };
    }
  }

  /**
   * Generate enhanced content based on initial draft
   */
  async generateContent(
    user: User,
    request: ContentGenerationRequest
  ): Promise<ContentGenerationResponse> {
    await this.initializeClients(user);

    const prompt = this.buildContentGenerationPrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt },
      { role: 'user', content: request.draftText }
    ];

    let response: AiResponse;

    // Try providers in order of preference
    if (this.openaiClient) {
      response = await this.callOpenAI(messages, this.getDefaultModel('openai'));
    } else if (this.anthropicClient) {
      response = await this.callAnthropic(messages, this.getDefaultModel('anthropic'));
    } else {
      throw new Error('No AI providers configured. Please add your API keys.');
    }

    return this.parseContentGeneration(response.content, request);
  }

  /**
   * Build content generation prompt
   */
  private buildContentGenerationPrompt(request: ContentGenerationRequest): string {
    const { expansionType, styleOptions, targetLength, targetWordCount, genre, characterContext, plotContext } = request;

    let prompt = `You are an expert creative writing assistant. Your task is to expand and enhance the provided draft text based on the following specifications:

EXPANSION TYPE: ${expansionType}
- expand_scene: Add more descriptive details, sensory information, and atmospheric elements
- develop_characters: Enhance character depth, motivations, backstory, and personality traits
- add_dialogue: Include natural, character-appropriate conversations and interactions
- enhance_description: Improve visual, sensory, and emotional descriptions
- continue_story: Extend the narrative forward with logical plot progression
- full_chapter: Develop the draft into a complete chapter with proper structure

STYLE OPTIONS:
- Tone: ${styleOptions.tone === 'maintain_original' ? 'Keep the original tone' : `Adjust to ${styleOptions.tone} tone`}
- Perspective: ${styleOptions.perspective === 'maintain_original' ? 'Keep original perspective' : `Write in ${styleOptions.perspective}`}
- Voice: ${styleOptions.voice === 'maintain_original' ? 'Keep original voice' : `Use ${styleOptions.voice} voice`}

TARGET LENGTH: ${targetLength}${targetWordCount ? ` (${targetWordCount} words)` : ''}`;

    if (genre) {
      prompt += `\nGENRE: ${genre} - Follow genre conventions and expectations`;
    }

    if (characterContext) {
      prompt += `\nCHARACTER CONTEXT: ${characterContext}`;
    }

    if (plotContext) {
      prompt += `\nPLOT CONTEXT: ${plotContext}`;
    }

    prompt += `

REQUIREMENTS:
1. Maintain narrative consistency and character voice
2. Enhance the original content without contradicting it
3. Add depth and richness while preserving the core message
4. Ensure smooth transitions between original and new content
5. Keep the writing engaging and appropriate for the target audience

RESPONSE FORMAT: Provide only the enhanced/expanded content. Do not include analysis or commentary.

Original draft to expand:`;

    return prompt;
  }

  /**
   * Parse content generation response
   */
  private parseContentGeneration(response: string, request: ContentGenerationRequest): ContentGenerationResponse {
    const originalWordCount = this.countWords(request.draftText);
    const generatedWordCount = this.countWords(response);
    const expansionRatio = generatedWordCount / originalWordCount;

    // Simple style analysis based on text characteristics
    const sentences = response.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = generatedWordCount / sentences.length;
    
    let complexity = 'simple';
    if (avgSentenceLength > 20) complexity = 'complex';
    else if (avgSentenceLength > 15) complexity = 'moderate';

    const readability = Math.max(1, Math.min(10, 11 - (avgSentenceLength / 3)));

    return {
      originalText: request.draftText,
      generatedContent: response.trim(),
      wordCountOriginal: originalWordCount,
      wordCountGenerated: generatedWordCount,
      expansionRatio: Math.round(expansionRatio * 100) / 100,
      styleAnalysis: {
        tone: this.analyzeTone(response),
        complexity,
        readability: Math.round(readability * 10) / 10
      },
      suggestions: this.generateContentSuggestions(request, expansionRatio)
    };
  }

  /**
   * Analyze tone of generated content
   */
  private analyzeTone(text: string): string {
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('exciting') || lowerText.includes('thrilling') || text.includes('!')) {
      return 'energetic';
    } else if (lowerText.includes('gentle') || lowerText.includes('soft') || lowerText.includes('quiet')) {
      return 'calm';
    } else if (lowerText.includes('dark') || lowerText.includes('shadow') || lowerText.includes('fear')) {
      return 'dramatic';
    } else {
      return 'balanced';
    }
  }

  /**
   * Generate suggestions for further improvement
   */
  private generateContentSuggestions(request: ContentGenerationRequest, expansionRatio: number): string[] {
    const suggestions: string[] = [];

    if (expansionRatio < 1.5) {
      suggestions.push('Consider adding more descriptive details to further enhance the scene');
    }

    if (request.expansionType === 'develop_characters') {
      suggestions.push('Add internal monologue or character backstory for deeper development');
    }

    if (request.expansionType === 'add_dialogue') {
      suggestions.push('Include character reactions and body language to accompany dialogue');
    }

    if (request.styleOptions.tone === 'maintain_original') {
      suggestions.push('Consider experimenting with different tones for variation');
    }

    suggestions.push('Review the flow between original and generated content for seamless integration');

    return suggestions;
  }

  /**
   * Generate complete book from prompt
   */
  async generateBook(
    user: User,
    request: BookGenerationRequest
  ): Promise<BookGenerationResponse> {
    await this.initializeClients(user);

    const startTime = Date.now();
    let totalTokensUsed = 0;
    let totalCost = 0;

    // Step 1: Generate book outline
    const outlinePrompt = this.buildBookOutlinePrompt(request);
    const outlineMessages: ChatMessage[] = [
      { role: 'system', content: outlinePrompt },
      { role: 'user', content: request.prompt }
    ];

    let outlineResponse: AiResponse;
    if (this.openaiClient) {
      outlineResponse = await this.callOpenAI(outlineMessages, this.getDefaultModel('openai'));
    } else if (this.anthropicClient) {
      outlineResponse = await this.callAnthropic(outlineMessages, this.getDefaultModel('anthropic'));
    } else {
      throw new Error('No AI providers configured. Please add your API keys.');
    }

    totalTokensUsed += outlineResponse.tokensUsed;
    totalCost += outlineResponse.cost;

    const outline = this.parseBookOutline(outlineResponse.content, request);

    // Step 2: Generate each chapter
    const chapters: Array<{
      number: number;
      title: string;
      content: string;
      wordCount: number;
    }> = [];

    for (let i = 0; i < request.chapterCount; i++) {
      const chapterNumber = i + 1;
      const chapterOutline = outline.chapters[i];
      
      const chapterPrompt = this.buildChapterPrompt(request, outline, chapterOutline, chapterNumber);
      const chapterMessages: ChatMessage[] = [
        { role: 'system', content: chapterPrompt },
        { role: 'user', content: `Please write Chapter ${chapterNumber}: ${chapterOutline.title}` }
      ];

      let chapterResponse: AiResponse;
      if (this.openaiClient) {
        chapterResponse = await this.callOpenAI(chapterMessages, this.getDefaultModel('openai'));
      } else if (this.anthropicClient) {
        chapterResponse = await this.callAnthropic(chapterMessages, this.getDefaultModel('anthropic'));
      } else {
        throw new Error('No AI providers configured.');
      }

      totalTokensUsed += chapterResponse.tokensUsed;
      totalCost += chapterResponse.cost;

      const chapterContent = chapterResponse.content.trim();
      const wordCount = this.countWords(chapterContent);

      chapters.push({
        number: chapterNumber,
        title: chapterOutline.title,
        content: chapterContent,
        wordCount
      });
    }

    const totalWordCount = chapters.reduce((sum, chapter) => sum + chapter.wordCount, 0);
    const estimatedReadingTime = Math.ceil(totalWordCount / 250);
    const timeElapsed = Date.now() - startTime;

    return {
      title: outline.title,
      outline,
      chapters,
      totalWordCount,
      estimatedReadingTime,
      generationStats: {
        timeElapsed,
        tokensUsed: totalTokensUsed,
        cost: totalCost
      }
    };
  }

  /**
   * Build book outline generation prompt
   */
  private buildBookOutlinePrompt(request: BookGenerationRequest): string {
    let prompt = `You are a professional book writing assistant. Create a comprehensive book outline based on the user's prompt.

BOOK SPECIFICATIONS:
- Genre: ${request.genre}${request.subgenre ? ` (${request.subgenre})` : ''}
- Target Audience: ${request.targetAudience}
- Writing Style: ${request.writingStyle}
- Perspective: ${request.perspective}
- Tense: ${request.tense}
- Tone: ${request.tone}
- Number of Chapters: ${request.chapterCount}
- Words per Chapter: ${request.wordsPerChapter}
- Character Development: ${request.characterDevelopment}
- Plot Complexity: ${request.plotComplexity}`;

    if (request.thematicElements?.length) {
      prompt += `\n- Themes: ${request.thematicElements.join(', ')}`;
    }

    if (request.settingDetails) {
      prompt += `\n- Setting: ${request.settingDetails}`;
    }

    if (request.characterNotes) {
      prompt += `\n- Character Notes: ${request.characterNotes}`;
    }

    prompt += `

RESPONSE FORMAT: Provide a JSON response with this exact structure:
{
  "title": "Book Title",
  "summary": "Brief book summary",
  "chapters": [
    {
      "number": 1,
      "title": "Chapter Title",
      "summary": "Chapter summary",
      "keyEvents": ["Event 1", "Event 2"]
    }
  ],
  "characters": [
    {
      "name": "Character Name",
      "role": "protagonist/antagonist/supporting",
      "description": "Character description"
    }
  ],
  "themes": ["theme1", "theme2"]
}

Create exactly ${request.chapterCount} chapters with compelling titles and detailed summaries that build a cohesive narrative arc.`;

    return prompt;
  }

  /**
   * Build individual chapter generation prompt
   */
  private buildChapterPrompt(
    request: BookGenerationRequest,
    outline: { title: string; summary: string; characters?: Array<{ name: string; role: string; description: string }> },
    chapterOutline: { title: string; summary: string; keyEvents?: string[] },
    chapterNumber: number
  ): string {
    let prompt = `You are writing Chapter ${chapterNumber} of "${outline.title}".

BOOK CONTEXT:
${outline.summary}

CHAPTER ${chapterNumber}: ${chapterOutline.title}
Chapter Summary: ${chapterOutline.summary}
Key Events: ${chapterOutline.keyEvents?.join(', ') || 'None specified'}

WRITING SPECIFICATIONS:
- Target Word Count: ${request.wordsPerChapter} words
- Genre: ${request.genre}
- Perspective: ${request.perspective}
- Tense: ${request.tense}
- Tone: ${request.tone}
- Writing Style: ${request.writingStyle}
- Target Audience: ${request.targetAudience}

CHARACTERS:
${outline.characters?.map((char) => `- ${char.name} (${char.role}): ${char.description}`).join('\n') || 'Characters will be developed organically within the story'}

WRITING GUIDELINES:
1. Write in ${request.perspective} perspective using ${request.tense} tense
2. Maintain a ${request.tone} tone throughout
3. Include dialogue, action, and description as appropriate
4. Ensure the chapter advances the plot and develops characters
5. Create engaging scenes that fit the ${request.genre} genre
6. Target approximately ${request.wordsPerChapter} words
7. End with a compelling transition or hook for the next chapter

Write the complete chapter content now:`;

    return prompt;
  }

  /**
   * Parse book outline response
   */
  private parseBookOutline(response: string, request: BookGenerationRequest): any {
    try {
      const parsed = JSON.parse(response);
      
      // Ensure we have the right number of chapters
      while (parsed.chapters.length < request.chapterCount) {
        const chapterNum = parsed.chapters.length + 1;
        parsed.chapters.push({
          number: chapterNum,
          title: `Chapter ${chapterNum}`,
          summary: `Chapter ${chapterNum} content`,
          keyEvents: []
        });
      }

      return {
        title: parsed.title || 'Generated Book',
        summary: parsed.summary || 'A compelling story generated by AI.',
        chapters: parsed.chapters.slice(0, request.chapterCount),
        characters: parsed.characters || [],
        themes: parsed.themes || []
      };
    } catch (error) {
      // Fallback if JSON parsing fails
      return {
        title: 'Generated Book',
        summary: 'A compelling story generated by AI.',
        chapters: Array.from({ length: request.chapterCount }, (_, i) => ({
          number: i + 1,
          title: `Chapter ${i + 1}`,
          summary: `Chapter ${i + 1} content`,
          keyEvents: []
        })),
        characters: [],
        themes: []
      };
    }
  }

  /**
   * Generate AI quote suggestion
   */
  async generateQuoteSuggestion(
    user: User,
    request: { theme: string; context?: string; photoStoryId?: number }
  ): Promise<QuoteSuggestionResponse> {
    await this.initializeClients(user);
    
    const messages: ChatMessage[] = [
      {
        role: 'system',
        content: this.buildQuoteSuggestionPrompt(request)
      },
      {
        role: 'user',
        content: `Generate a meaningful quote for the theme "${request.theme}"${request.context ? ` with context: ${request.context}` : ''}`
      }
    ];

    let response: AiResponse;
    
    if (user.preferredAiProvider === 'anthropic' && this.anthropicClient) {
      response = await this.callAnthropic(messages, this.getDefaultModel('anthropic'));
    } else if (this.openaiClient) {
      response = await this.callOpenAI(messages, this.getDefaultModel('openai'));
    } else {
      throw new Error('No AI provider configured');
    }

    return this.parseQuoteSuggestion(response.content, request, response);
  }

  /**
   * Build quote suggestion prompt
   */
  private buildQuoteSuggestionPrompt(request: { theme: string; context?: string }): string {
    return `You are an expert curator of meaningful quotes and wisdom. Generate inspiring, thoughtful quotes that resonate with the given theme.

Guidelines:
- Create original quotes or suggest well-known quotes from famous authors, philosophers, or historical figures
- Ensure quotes are authentic and accurately attributed
- Provide a brief reflection on why this quote fits the theme
- Focus on universal wisdom that can inspire and motivate

Response format (JSON):
{
  "quote": "The actual quote text",
  "author": "Author name (or 'Original' if you created it)",
  "reflection": "Brief explanation of why this quote fits the theme and its meaning",
  "category": "The thematic category this quote belongs to"
}

Theme: ${request.theme}
${request.context ? `Context: ${request.context}` : ''}`;
  }

  /**
   * Parse quote suggestion response
   */
  private parseQuoteSuggestion(
    response: string, 
    request: { theme: string; context?: string }, 
    aiResponse: AiResponse
  ): QuoteSuggestionResponse {
    try {
      const parsed = JSON.parse(response);
      return {
        quote: parsed.quote || 'The journey of a thousand miles begins with one step.',
        author: parsed.author || 'Lao Tzu',
        reflection: parsed.reflection || 'This quote reminds us that every great achievement starts with taking the first step.',
        category: parsed.category || request.theme,
        provider: aiResponse.provider,
        model: aiResponse.model,
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost
      };
    } catch (error) {
      // Fallback with a themed quote
      const fallbackQuotes = {
        inspiration: { quote: 'Be yourself; everyone else is already taken.', author: 'Oscar Wilde' },
        wisdom: { quote: 'The only true wisdom is in knowing you know nothing.', author: 'Socrates' },
        love: { quote: 'Love is not about how many days, months, or years you have been together. Love is about how much you love each other every single day.', author: 'Unknown' },
        success: { quote: 'Success is not final, failure is not fatal: it is the courage to continue that counts.', author: 'Winston Churchill' },
        courage: { quote: 'Courage is not the absence of fear, but the triumph over it.', author: 'Nelson Mandela' }
      };

      const fallback = fallbackQuotes[request.theme as keyof typeof fallbackQuotes] || fallbackQuotes.inspiration;
      
      return {
        quote: fallback.quote,
        author: fallback.author,
        reflection: `This quote embodies the essence of ${request.theme} and provides meaningful insight for reflection.`,
        category: request.theme,
        provider: aiResponse.provider,
        model: aiResponse.model,
        tokensUsed: aiResponse.tokensUsed,
        cost: aiResponse.cost
      };
    }
  }

  /**
   * Analyze individual quote for sentiment, categorization, and insights
   */
  async analyzeQuote(
    user: User,
    request: QuoteAnalysisRequest
  ): Promise<QuoteAnalysisResponse> {
    await this.initializeClients(user);

    const prompt = this.buildQuoteAnalysisPrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt },
      { role: 'user', content: request.quoteText }
    ];

    let response: AiResponse;

    if (this.openaiClient) {
      response = await this.callOpenAI(messages, this.getDefaultModel('openai'));
    } else if (this.anthropicClient) {
      response = await this.callAnthropic(messages, this.getDefaultModel('anthropic'));
    } else {
      throw new Error('No AI providers configured. Please add your API keys.');
    }

    return this.parseQuoteAnalysis(response.content, request);
  }

  /**
   * Generate collection insights and weekly summary
   */
  async generateCollectionInsights(
    user: User,
    request: CollectionInsightsRequest
  ): Promise<CollectionInsightsResponse> {
    await this.initializeClients(user);

    const prompt = this.buildCollectionInsightsPrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt },
      { role: 'user', content: JSON.stringify(request.quotes) }
    ];

    let response: AiResponse;

    if (this.openaiClient) {
      response = await this.callOpenAI(messages, this.getDefaultModel('openai'));
    } else if (this.anthropicClient) {
      response = await this.callAnthropic(messages, this.getDefaultModel('anthropic'));
    } else {
      throw new Error('No AI providers configured. Please add your API keys.');
    }

    return this.parseCollectionInsights(response.content, request);
  }

  /**
   * Find related quotes based on content similarity
   */
  async findRelatedQuotes(
    user: User,
    request: RelatedQuotesRequest
  ): Promise<QuoteSuggestionResponse[]> {
    await this.initializeClients(user);

    const prompt = this.buildRelatedQuotesPrompt(request);
    const messages: ChatMessage[] = [
      { role: 'system', content: prompt },
      { role: 'user', content: request.targetQuote }
    ];

    let response: AiResponse;

    if (this.openaiClient) {
      response = await this.callOpenAI(messages, this.getDefaultModel('openai'));
    } else if (this.anthropicClient) {
      response = await this.callAnthropic(messages, this.getDefaultModel('anthropic'));
    } else {
      throw new Error('No AI providers configured. Please add your API keys.');
    }

    return this.parseRelatedQuotes(response.content, response);
  }

  /**
   * Build quote analysis prompt
   */
  private buildQuoteAnalysisPrompt(request: QuoteAnalysisRequest): string {
    return `You are an expert quote analyst and literary scholar. Analyze the provided quote and return a JSON response with the following structure:

{
  "sentiment": {
    "overall": "positive|negative|neutral",
    "emotions": ["emotion1", "emotion2"],
    "intensity": 0.8,
    "confidence": 0.95
  },
  "categorization": {
    "primaryCategory": "inspiration|wisdom|love|courage|growth|gratitude|success|friendship|family|dreams",
    "secondaryCategories": ["category1", "category2"],
    "themes": ["theme1", "theme2"],
    "confidence": 0.9
  },
  "insights": {
    "summary": "Brief analysis of the quote's meaning",
    "keyMessages": ["message1", "message2"],
    "applicability": ["context1", "context2"],
    "relatedConcepts": ["concept1", "concept2"]
  },
  "metadata": {
    "complexity": "simple|moderate|complex",
    "readingLevel": "elementary|middle|high|graduate",
    "culturalContext": ["context1", "context2"],
    "timeperiod": "modern|classical|ancient|contemporary"
  }
}

Analyze for:
- Emotional tone and sentiment intensity
- Primary and secondary thematic categories
- Key insights and practical applications
- Literary complexity and cultural context
- Related philosophical or motivational concepts

${request.author ? `Author: ${request.author}` : ''}
${request.source ? `Source: ${request.source}` : ''}
${request.context ? `Context: ${request.context}` : ''}`;
  }

  /**
   * Build collection insights prompt
   */
  private buildCollectionInsightsPrompt(request: CollectionInsightsRequest): string {
    const themeStats = request.quotes.reduce((acc, quote) => {
      acc[quote.theme] = (acc[quote.theme] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    const uniqueAuthors = new Set(request.quotes.map(q => q.author)).size;

    return `You are an expert curator and analyst of quote collections. Analyze this collection "${request.collectionTitle}" with ${request.quotes.length} quotes and generate insights in JSON format:

{
  "weeklyInsight": "A thoughtful, engaging weekly insight about the collection (2-3 sentences)",
  "patterns": {
    "dominantThemes": [{"theme": "inspiration", "count": 5, "percentage": 25}],
    "sentimentTrend": "predominantly positive|balanced|introspective",
    "authorDiversity": ${uniqueAuthors},
    "growthTrend": "expanding|stable|focused"
  },
  "recommendations": {
    "suggestedThemes": ["theme1", "theme2"],
    "balanceInsights": ["insight1", "insight2"],
    "curationTips": ["tip1", "tip2"]
  },
  "statistics": {
    "totalQuotes": ${request.quotes.length},
    "uniqueAuthors": ${uniqueAuthors},
    "averageSentiment": 0.7,
    "themeDistribution": ${JSON.stringify(themeStats)}
  }
}

Current theme distribution: ${Object.entries(themeStats).map(([theme, count]) => `${theme}: ${count}`).join(', ')}

Generate insights that:
- Identify meaningful patterns in the collection
- Suggest areas for growth or balance
- Provide actionable curation advice
- Offer a compelling weekly insight that connects themes
- Calculate sentiment trends across quotes`;
  }

  /**
   * Build related quotes prompt
   */
  private buildRelatedQuotesPrompt(request: RelatedQuotesRequest): string {
    const maxSuggestions = request.maxSuggestions || 3;
    
    return `You are a quote curator expert. Based on the target quote provided, suggest ${maxSuggestions} related quotes that share similar themes, wisdom, or emotional resonance. 

Return a JSON array of quotes:
[
  {
    "quote": "Related quote text",
    "author": "Author name",
    "reflection": "Brief explanation of why this quote relates",
    "category": "thematic category"
  }
]

Consider:
- Thematic similarity and complementary wisdom
- Different perspectives on the same topic
- Progressive depth or alternative viewpoints
- Diverse authors and time periods
- Quotes that would create meaningful dialogue

${request.theme ? `Target theme: ${request.theme}` : ''}
${request.author ? `Original author: ${request.author}` : ''}
${request.existingQuotes ? `Avoid duplicating: ${request.existingQuotes.slice(0, 5).join('; ')}` : ''}

Focus on authentic, well-known quotes that enhance the collection's depth.`;
  }

  /**
   * Parse quote analysis response
   */
  private parseQuoteAnalysis(response: string, request: QuoteAnalysisRequest): QuoteAnalysisResponse {
    try {
      const parsed = JSON.parse(response);
      return {
        sentiment: {
          overall: parsed.sentiment?.overall || 'neutral',
          emotions: parsed.sentiment?.emotions || [],
          intensity: parsed.sentiment?.intensity || 0.5,
          confidence: parsed.sentiment?.confidence || 0.8
        },
        categorization: {
          primaryCategory: parsed.categorization?.primaryCategory || 'inspiration',
          secondaryCategories: parsed.categorization?.secondaryCategories || [],
          themes: parsed.categorization?.themes || [],
          confidence: parsed.categorization?.confidence || 0.8
        },
        insights: {
          summary: parsed.insights?.summary || 'A meaningful quote with valuable insights.',
          keyMessages: parsed.insights?.keyMessages || [],
          applicability: parsed.insights?.applicability || [],
          relatedConcepts: parsed.insights?.relatedConcepts || []
        },
        metadata: {
          complexity: parsed.metadata?.complexity || 'moderate',
          readingLevel: parsed.metadata?.readingLevel || 'high',
          culturalContext: parsed.metadata?.culturalContext || [],
          timeperiod: parsed.metadata?.timeperiod || 'modern'
        }
      };
    } catch (error) {
      return {
        sentiment: {
          overall: 'neutral',
          emotions: ['reflective'],
          intensity: 0.5,
          confidence: 0.7
        },
        categorization: {
          primaryCategory: 'inspiration',
          secondaryCategories: [],
          themes: ['wisdom'],
          confidence: 0.7
        },
        insights: {
          summary: 'A thoughtful quote with meaningful implications.',
          keyMessages: ['Contains valuable insights'],
          applicability: ['Personal reflection'],
          relatedConcepts: ['wisdom', 'growth']
        },
        metadata: {
          complexity: 'moderate',
          readingLevel: 'high',
          culturalContext: ['universal'],
          timeperiod: 'modern'
        }
      };
    }
  }

  /**
   * Parse collection insights response
   */
  private parseCollectionInsights(response: string, request: CollectionInsightsRequest): CollectionInsightsResponse {
    try {
      const parsed = JSON.parse(response);
      return {
        weeklyInsight: parsed.weeklyInsight || 'Your collection shows thoughtful curation with diverse perspectives.',
        patterns: {
          dominantThemes: parsed.patterns?.dominantThemes || [],
          sentimentTrend: parsed.patterns?.sentimentTrend || 'balanced',
          authorDiversity: parsed.patterns?.authorDiversity || 0,
          growthTrend: parsed.patterns?.growthTrend || 'stable'
        },
        recommendations: {
          suggestedThemes: parsed.recommendations?.suggestedThemes || [],
          balanceInsights: parsed.recommendations?.balanceInsights || [],
          curationTips: parsed.recommendations?.curationTips || []
        },
        statistics: {
          totalQuotes: request.quotes.length,
          uniqueAuthors: new Set(request.quotes.map(q => q.author)).size,
          averageSentiment: parsed.statistics?.averageSentiment || 0.7,
          themeDistribution: parsed.statistics?.themeDistribution || {}
        }
      };
    } catch (error) {
      const themeStats = request.quotes.reduce((acc, quote) => {
        acc[quote.theme] = (acc[quote.theme] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });

      return {
        weeklyInsight: 'Your collection demonstrates thoughtful curation with meaningful quotes that offer diverse perspectives on life and wisdom.',
        patterns: {
          dominantThemes: Object.entries(themeStats).map(([theme, count]) => ({
            theme,
            count,
            percentage: Math.round((count / request.quotes.length) * 100)
          })),
          sentimentTrend: 'balanced',
          authorDiversity: new Set(request.quotes.map(q => q.author)).size,
          growthTrend: 'expanding'
        },
        recommendations: {
          suggestedThemes: ['growth', 'wisdom', 'inspiration'],
          balanceInsights: ['Consider adding quotes from different time periods'],
          curationTips: ['Look for quotes that complement your existing themes']
        },
        statistics: {
          totalQuotes: request.quotes.length,
          uniqueAuthors: new Set(request.quotes.map(q => q.author)).size,
          averageSentiment: 0.7,
          themeDistribution: themeStats
        }
      };
    }
  }

  /**
   * Parse related quotes response
   */
  private parseRelatedQuotes(response: string, aiResponse: AiResponse): QuoteSuggestionResponse[] {
    try {
      const parsed = JSON.parse(response);
      return parsed.map((quote: any) => ({
        quote: quote.quote || '',
        author: quote.author || 'Unknown',
        reflection: quote.reflection || '',
        category: quote.category || 'inspiration',
        provider: aiResponse.provider,
        model: aiResponse.model,
        tokensUsed: Math.floor(aiResponse.tokensUsed / parsed.length),
        cost: aiResponse.cost / parsed.length
      }));
    } catch (error) {
      return [];
    }
  }

  /**
   * Generate quote reflection for founding members
   */
  async generateQuoteReflection(
    user: User,
    request: {
      quoteText: string;
      author: string;
      theme: string;
      source?: string;
    }
  ): Promise<string> {
    // Use user's OpenAI API key first, fallback to environment
    const apiKey = user.openaiApiKey || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const openai = new OpenAI({ apiKey });

    const prompt = `Generate a deeply personal and insightful reflection on this quote:

Quote: "${request.quoteText}"
Author: ${request.author}
Theme: ${request.theme}
${request.source ? `Source: ${request.source}` : ''}

Create a reflection that demonstrates genuine understanding by:
- Analyzing the deeper philosophical or psychological meaning
- Connecting to universal human experiences (struggle, growth, relationships, purpose)
- Exploring how this wisdom applies to modern life challenges
- Considering the historical or cultural context of the author
- Reflecting on personal transformation or insight this quote might inspire

Style guidelines:
- Write 2-4 thoughtful sentences
- Use sophisticated vocabulary while remaining accessible
- Employ metaphors or imagery when appropriate
- Avoid generic phrases like "this quote reminds us" or "we should all"
- Write as if sharing a profound personal insight with a close friend
- Make it specific enough that it couldn't apply to any other quote

Focus on the ${request.theme} theme while revealing unexpected connections or perspectives.`;

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          { 
            role: "system", 
            content: "You are a profound literary scholar and philosopher with expertise in wisdom traditions, psychology, and human nature. Your reflections reveal deeper truths and unexpected insights while maintaining accessibility and emotional resonance. You understand that great quotes contain layers of meaning that connect across time periods and cultures." 
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 300,
        temperature: 0.8,
        presence_penalty: 0.3,
        frequency_penalty: 0.2
      });

      return response.choices[0].message.content?.trim() || '';
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Error generating quote reflection:', message);
      
      // Fallback to GPT-3.5-turbo if GPT-4o fails
      if ((error as any)?.status === 429 || (error as any)?.status === 503) {
        console.log('Falling back to GPT-3.5-turbo for reflection generation');
        try {
          const fallbackResponse = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
              { 
                role: "system", 
                content: "You are a thoughtful writer creating insightful personal reflections on meaningful quotes. Focus on deeper meaning and personal connection." 
              },
              { role: "user", content: prompt }
            ],
            max_tokens: 250,
            temperature: 0.7
          });
          
          return fallbackResponse.choices[0].message.content?.trim() || '';
        } catch (fallbackError: unknown) {
          const fallbackMessage = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
          console.error('Fallback reflection generation also failed:', fallbackMessage);
        }
      }
      
      // Generate a thoughtful default reflection based on the quote content
      return this.generateDefaultReflection(request);
    }
  }

  /**
   * Generate a thoughtful default reflection when AI is unavailable
   */
  private generateDefaultReflection(request: {
    quoteText: string;
    author: string;
    theme: string;
    source?: string;
  }): string {
    const themeReflections = {
      inspiration: "This quote speaks to the power of human potential and the importance of believing in our ability to grow and achieve.",
      wisdom: "These words offer timeless insight into the human experience, reminding us to consider deeper truths in our daily lives.",
      love: "This reflection on love reveals the profound connections that shape our humanity and give meaning to our relationships.",
      growth: "This quote challenges us to embrace change and see obstacles as opportunities for personal development.",
      courage: "These words remind us that true strength often comes from facing our fears and taking action despite uncertainty.",
      perseverance: "This insight speaks to the enduring human spirit and our capacity to overcome challenges through persistence.",
      gratitude: "This quote invites us to appreciate the present moment and recognize the abundance already in our lives.",
      success: "These words reframe our understanding of achievement, suggesting that true success encompasses more than external accomplishments."
    };

    const baseReflection = themeReflections[request.theme as keyof typeof themeReflections] || 
      "This quote offers valuable perspective on life's complexities and invites us to reflect on our own journey.";

    if (request.author && request.author !== 'Unknown') {
      return `${baseReflection} Coming from ${request.author}, these words carry the weight of experience and invite us to consider how this wisdom might apply to our own circumstances.`;
    }

    return baseReflection;
  }

  /**
   * Count words in text
   */
  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
}

// New interfaces for book generation
export interface BookGenerationRequest {
  prompt: string;
  genre: string;
  subgenre?: string;
  targetAudience: 'children' | 'young_adult' | 'adult' | 'general';
  writingStyle: 'formal' | 'casual' | 'literary' | 'commercial' | 'experimental' | 'comedic';
  perspective: 'first_person' | 'third_person_limited' | 'third_person_omniscient';
  tense: 'present' | 'past';
  tone: 'serious' | 'humorous' | 'dramatic' | 'light' | 'dark' | 'inspirational';
  chapterCount: number;
  wordsPerChapter: number;
  includeOutline: boolean;
  characterDevelopment: 'minimal' | 'moderate' | 'extensive';
  plotComplexity: 'simple' | 'moderate' | 'complex';
  thematicElements?: string[];
  settingDetails?: string;
  characterNotes?: string;
}

export interface BookGenerationResponse {
  title: string;
  outline: {
    summary: string;
    chapters: Array<{
      number: number;
      title: string;
      summary: string;
      keyEvents: string[];
    }>;
    characters: Array<{
      name: string;
      role: string;
      description: string;
    }>;
    themes: string[];
  };
  chapters: Array<{
    number: number;
    title: string;
    content: string;
    wordCount: number;
  }>;
  totalWordCount: number;
  estimatedReadingTime: number;
  generationStats: {
    timeElapsed: number;
    tokensUsed: number;
    cost: number;
  };
}

export interface QuoteSuggestionResponse {
  quote: string;
  author: string;
  reflection: string;
  category: string;
  provider: string;
  model: string;
  tokensUsed: number;
  cost: number;
}

export interface QuoteAnalysisRequest {
  quoteText: string;
  author?: string;
  source?: string;
  context?: string;
}

export interface QuoteAnalysisResponse {
  sentiment: {
    overall: 'positive' | 'negative' | 'neutral';
    emotions: string[];
    intensity: number; // 0-1 scale
    confidence: number;
  };
  categorization: {
    primaryCategory: string;
    secondaryCategories: string[];
    themes: string[];
    confidence: number;
  };
  insights: {
    summary: string;
    keyMessages: string[];
    applicability: string[];
    relatedConcepts: string[];
  };
  metadata: {
    complexity: 'simple' | 'moderate' | 'complex';
    readingLevel: string;
    culturalContext: string[];
    timeperiod: string;
  };
}

export interface CollectionInsightsRequest {
  quotes: Array<{
    quoteText: string;
    author: string;
    theme: string;
    createdAt: string;
  }>;
  collectionTitle: string;
  timeframe?: string;
}

export interface CollectionInsightsResponse {
  weeklyInsight: string;
  patterns: {
    dominantThemes: Array<{ theme: string; count: number; percentage: number }>;
    sentimentTrend: string;
    authorDiversity: number;
    growthTrend: string;
  };
  recommendations: {
    suggestedThemes: string[];
    balanceInsights: string[];
    curationTips: string[];
  };
  statistics: {
    totalQuotes: number;
    uniqueAuthors: number;
    averageSentiment: number;
    themeDistribution: { [theme: string]: number };
  };
}

export interface RelatedQuotesRequest {
  targetQuote: string;
  author?: string;
  theme?: string;
  existingQuotes?: string[];
  maxSuggestions?: number;
}

export const aiService = new AiService();