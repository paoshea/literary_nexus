import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { User, AiConversation, AiMessage, InsertAiConversation, InsertAiMessage } from "@shared/schema";
import { storage } from "./storage";
import { UsageLimitsService } from "./usageLimits";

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
  assistanceType: 'grammar' | 'style' | 'tone' | 'structure' | 'plot_analysis' | 'character_development' | 'pacing' | 'dialogue' | 'scene_setting';
  context?: string;
  genre?: string;
  targetAudience?: string;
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
    characterConsistency?: {
      character: string;
      issues: string[];
      suggestions: string[];
    }[];
    plotStructure?: {
      act: string;
      present: boolean;
      feedback: string;
    }[];
    pacing?: {
      overall: 'too_fast' | 'good' | 'too_slow';
      sections: Array<{
        section: string;
        pacing: string;
        suggestion: string;
      }>;
    };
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
    // Clients will be initialized when API keys are provided
  }

  /**
   * Initialize AI clients based on user's API keys
   */
  async initializeClients(user: User): Promise<void> {
    if (user.openaiApiKey) {
      this.openaiClient = new OpenAI({ apiKey: user.openaiApiKey });
    }
    
    if (user.anthropicApiKey) {
      this.anthropicClient = new Anthropic({ apiKey: user.anthropicApiKey });
    }
  }

  /**
   * Get available AI providers for a user
   */
  async getAvailableProviders(user: User): Promise<AiProvider[]> {
    const providers: AiProvider[] = [
      {
        name: 'openai',
        models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo'],
        isConfigured: !!user.openaiApiKey
      },
      {
        name: 'anthropic',
        models: ['claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
        isConfigured: !!user.anthropicApiKey
      },
      {
        name: 'deepseek',
        models: ['deepseek-chat', 'deepseek-coder'],
        isConfigured: !!user.deepseekApiKey
      }
    ];

    return providers;
  }

  /**
   * Send a chat message and get AI response
   */
  async sendChatMessage(
    userId: string,
    conversationId: number,
    message: string,
    provider?: string,
    model?: string
  ): Promise<AiResponse> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error('User not found');

    // Check usage limits
    const limits = await UsageLimitsService.checkAiUsageLimits(userId);
    if (!limits.canUseAi) {
      throw new Error(limits.message || 'AI usage limit exceeded');
    }

    await this.initializeClients(user);

    // Use preferred provider if not specified
    const targetProvider = provider || user.preferredAiProvider || 'openai';
    const targetModel = model || this.getDefaultModel(targetProvider);

    const startTime = Date.now();
    let response: AiResponse;

    try {
      // Get conversation history
      const conversation = await storage.getAiConversation(conversationId);
      if (!conversation || conversation.userId !== userId) {
        throw new Error('Conversation not found or access denied');
      }

      const messages = await storage.getAiMessages(conversationId);
      const chatHistory: ChatMessage[] = messages.map(msg => ({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content
      }));

      // Add the new user message
      chatHistory.push({ role: 'user', content: message });

      if (targetProvider === 'openai') {
        response = await this.callOpenAI(chatHistory, targetModel);
      } else if (targetProvider === 'anthropic') {
        response = await this.callAnthropic(chatHistory, targetModel);
      } else if (targetProvider === 'deepseek') {
        response = await this.callDeepSeek(chatHistory, targetModel, user.deepseekApiKey);
      } else {
        throw new Error(`Unsupported AI provider: ${targetProvider}`);
      }

      response.responseTime = Date.now() - startTime;
      response.provider = targetProvider;
      response.model = targetModel;

      // Save user message
      await storage.createAiMessage({
        conversationId,
        role: 'user',
        content: message,
        tokensUsed: this.estimateTokens(message),
        cost: 0
      });

      // Save AI response
      await storage.createAiMessage({
        conversationId,
        role: 'assistant',
        content: response.content,
        tokensUsed: response.tokensUsed,
        cost: response.cost,
        metadata: {
          responseTime: response.responseTime,
          model: response.model,
          provider: response.provider
        }
      });

      // Update conversation stats
      await storage.updateAiConversation(conversationId, {
        totalMessages: chatHistory.length + 1,
        totalTokens: (conversation.totalTokens || 0) + response.tokensUsed,
        lastMessageAt: new Date()
      });

      // Log usage
      await UsageLimitsService.logAiUsage(userId, {
        featureType: 'chat',
        queryType: 'conversation',
        inputTokens: this.estimateTokens(message),
        outputTokens: response.tokensUsed,
        cost: response.cost,
        responseTime: response.responseTime,
        wasSuccessful: true
      });

      return response;

    } catch (error) {
      // Log failed usage
      await UsageLimitsService.logAiUsage(userId, {
        featureType: 'chat',
        queryType: 'conversation',
        inputTokens: this.estimateTokens(message),
        outputTokens: 0,
        cost: 0,
        responseTime: Date.now() - startTime,
        wasSuccessful: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });

      throw error;
    }
  }

  /**
   * Provide writing assistance
   */
  async getWritingAssistance(
    userId: string,
    request: WritingAssistanceRequest
  ): Promise<WritingAssistanceResponse> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error('User not found');

    const limits = await UsageLimitsService.checkAiUsageLimits(userId);
    if (!limits.canUseAi) {
      throw new Error(limits.message || 'AI usage limit exceeded');
    }

    await this.initializeClients(user);

    const provider = user.preferredAiProvider || 'openai';
    const startTime = Date.now();

    try {
      let prompt = this.buildWritingAssistancePrompt(request);
      let response: AiResponse;

      if (provider === 'openai') {
        response = await this.callOpenAI([{ role: 'user', content: prompt }], 'gpt-4o');
      } else if (provider === 'anthropic') {
        response = await this.callAnthropic([{ role: 'user', content: prompt }], 'claude-3-7-sonnet-20250219');
      } else {
        throw new Error(`Writing assistance not supported for provider: ${provider}`);
      }

      const result = JSON.parse(response.content) as WritingAssistanceResponse;

      // Log usage
      await UsageLimitsService.logAiUsage(userId, {
        featureType: 'writing_assistant',
        queryType: request.assistanceType,
        inputTokens: this.estimateTokens(prompt),
        outputTokens: response.tokensUsed,
        cost: response.cost,
        responseTime: Date.now() - startTime,
        wasSuccessful: true
      });

      return result;

    } catch (error) {
      await UsageLimitsService.logAiUsage(userId, {
        featureType: 'writing_assistant',
        queryType: request.assistanceType,
        inputTokens: this.estimateTokens(request.text),
        outputTokens: 0,
        cost: 0,
        responseTime: Date.now() - startTime,
        wasSuccessful: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });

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
    const startTime = Date.now();
    const userId = user.id;

    // Check usage limits
    const limits = await UsageLimitService.checkLimits(userId);
    if (!limits.canUseAi) {
      throw new Error('AI usage limit exceeded. Please upgrade your plan.');
    }

    await this.initializeClients(user);

    const providers = await this.getAvailableProviders(user);
    if (providers.length === 0) {
      throw new Error('No AI providers configured. Please add API keys in settings.');
    }

    const provider = providers[0].name.toLowerCase();
    const prompt = this.buildDocumentAnalysisPrompt(request);

    try {
      let response: AiResponse;

      if (provider === 'openai') {
        response = await this.callOpenAI([{ role: 'user', content: prompt }], 'gpt-4o');
      } else if (provider === 'anthropic') {
        response = await this.callAnthropic([{ role: 'user', content: prompt }], 'claude-3-7-sonnet-20250219');
      } else {
        throw new Error(`Document analysis not supported for provider: ${provider}`);
      }

      const result = this.parseDocumentAnalysis(response.content, request);

      // Log usage
      await UsageLimitService.logAiUsage(userId, {
        featureType: 'document_analysis',
        queryType: request.analysisType,
        inputTokens: this.estimateTokens(prompt),
        outputTokens: response.tokensUsed,
        cost: response.cost,
        responseTime: Date.now() - startTime,
        wasSuccessful: true
      });

      return result;

    } catch (error) {
      await UsageLimitService.logAiUsage(userId, {
        featureType: 'document_analysis',
        queryType: request.analysisType,
        inputTokens: this.estimateTokens(request.content),
        outputTokens: 0,
        cost: 0,
        responseTime: Date.now() - startTime,
        wasSuccessful: false,
        errorMessage: error instanceof Error ? error.message : 'Unknown error'
      });

      throw error;
    }
  }

  /**
   * Create a new AI conversation
   */
  async createConversation(
    userId: string,
    title: string,
    conversationType: string,
    bookId?: number,
    provider?: string,
    model?: string
  ): Promise<AiConversation> {
    const user = await storage.getUser(userId);
    if (!user) throw new Error('User not found');

    const targetProvider = provider || user.preferredAiProvider || 'openai';
    const targetModel = model || this.getDefaultModel(targetProvider);

    return await storage.createAiConversation({
      userId,
      bookId,
      title,
      provider: targetProvider,
      model: targetModel,
      conversationType,
      isActive: true
    });
  }

  /**
   * OpenAI API call
   */
  private async callOpenAI(messages: ChatMessage[], model: string): Promise<AiResponse> {
    if (!this.openaiClient) {
      throw new Error('OpenAI client not configured. Please provide your OpenAI API key in settings.');
    }

    const response = await this.openaiClient.chat.completions.create({
      model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      temperature: 0.7,
      max_tokens: 2000
    });

    const choice = response.choices[0];
    const usage = response.usage;

    return {
      content: choice.message.content || '',
      tokensUsed: usage?.total_tokens || 0,
      cost: this.calculateOpenAICost(model, usage?.prompt_tokens || 0, usage?.completion_tokens || 0),
      responseTime: 0,
      model,
      provider: 'openai'
    };
  }

  /**
   * Anthropic API call
   */
  private async callAnthropic(messages: ChatMessage[], model: string): Promise<AiResponse> {
    if (!this.anthropicClient) {
      throw new Error('Anthropic client not configured. Please provide your Anthropic API key in settings.');
    }

    const response = await this.anthropicClient.messages.create({
      model,
      max_tokens: 2000,
      temperature: 0.7,
      messages: messages.filter(msg => msg.role !== 'system').map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      }))
    });

    const content = response.content[0];
    const tokensUsed = response.usage.input_tokens + response.usage.output_tokens;

    return {
      content: content.type === 'text' ? content.text : '',
      tokensUsed,
      cost: this.calculateAnthropicCost(model, response.usage.input_tokens, response.usage.output_tokens),
      responseTime: 0,
      model,
      provider: 'anthropic'
    };
  }

  /**
   * DeepSeek API call (using OpenAI-compatible API)
   */
  private async callDeepSeek(messages: ChatMessage[], model: string, apiKey?: string): Promise<AiResponse> {
    if (!apiKey) {
      throw new Error('DeepSeek API key not configured. Please provide your DeepSeek API key in settings.');
    }

    const deepseekClient = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com'
    });

    const response = await deepseekClient.chat.completions.create({
      model,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      temperature: 0.7,
      max_tokens: 2000
    });

    const choice = response.choices[0];
    const usage = response.usage;

    return {
      content: choice.message.content || '',
      tokensUsed: usage?.total_tokens || 0,
      cost: this.calculateDeepSeekCost(model, usage?.prompt_tokens || 0, usage?.completion_tokens || 0),
      responseTime: 0,
      model,
      provider: 'deepseek'
    };
  }

  /**
   * Get default model for a provider
   */
  private getDefaultModel(provider: string): string {
    switch (provider) {
      case 'openai': return 'gpt-4o';
      case 'anthropic': return 'claude-3-7-sonnet-20250219';
      case 'deepseek': return 'deepseek-chat';
      default: return 'gpt-4o';
    }
  }

  /**
   * Build writing assistance prompt
   */
  private buildWritingAssistancePrompt(request: WritingAssistanceRequest): string {
    const basePrompt = `Analyze the following text and provide writing assistance for ${request.assistanceType}.`;
    
    let specificInstructions = '';
    switch (request.assistanceType) {
      case 'grammar':
        specificInstructions = 'Focus on grammar errors, punctuation, and spelling mistakes.';
        break;
      case 'style':
        specificInstructions = 'Analyze writing style, word choice, and sentence structure.';
        break;
      case 'tone':
        specificInstructions = 'Evaluate the tone and suggest improvements for consistency.';
        break;
      case 'structure':
        specificInstructions = 'Review paragraph structure, flow, and organization.';
        break;
      case 'plot_analysis':
        specificInstructions = 'Analyze plot development, pacing, and narrative structure.';
        break;
      case 'character_development':
        specificInstructions = 'Review character development, dialogue, and consistency.';
        break;
    }

    return `${basePrompt} ${specificInstructions}

Context: ${request.context || 'No additional context provided'}

Text to analyze:
${request.text}

Please respond in JSON format with the following structure:
{
  "suggestions": [
    {
      "type": "grammar|style|tone|structure|plot|character",
      "original": "original text",
      "suggestion": "suggested improvement",
      "explanation": "explanation of why this improvement is suggested",
      "confidence": 0.95
    }
  ],
  "overallScore": 85,
  "summary": "Overall assessment and key recommendations"
}`;
  }

  /**
   * Estimate token count (rough approximation)
   */
  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  /**
   * Calculate OpenAI costs based on model and usage
   */
  private calculateOpenAICost(model: string, promptTokens: number, completionTokens: number): number {
    const costs = {
      'gpt-4o': { prompt: 0.0050, completion: 0.0150 },
      'gpt-4o-mini': { prompt: 0.00015, completion: 0.0006 },
      'gpt-4-turbo': { prompt: 0.01, completion: 0.03 }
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
   * Calculate DeepSeek costs
   */
  private calculateDeepSeekCost(model: string, promptTokens: number, completionTokens: number): number {
    // DeepSeek pricing (approximate)
    const costs = {
      'deepseek-chat': { prompt: 0.0014, completion: 0.0028 },
      'deepseek-coder': { prompt: 0.0014, completion: 0.0028 }
    };

    const modelCost = costs[model as keyof typeof costs] || costs['deepseek-chat'];
    return (promptTokens * modelCost.prompt + completionTokens * modelCost.completion) / 1000;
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

Return your analysis in this exact JSON format:
{
  "analysis": {
    "strengths": ["strength1", "strength2", ...],
    "weaknesses": ["weakness1", "weakness2", ...],
    "suggestions": ["suggestion1", "suggestion2", ...]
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

Text to analyze:
${content}`;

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
      // Fallback if JSON parsing fails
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
   * Count words in text
   */
  private countWords(text: string): number {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }
}

export const aiService = new AiService();