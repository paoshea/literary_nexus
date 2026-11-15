// One decision for EVERY direct SDK call in application source. Ordered by
// source occurrence per file. The coverage test fails on additions/removals.
const include = (purpose) => ({ policy: "include-if-authorized-project-selected", purpose });
const skip = (purpose) => ({ policy: "deliberate-skip", purpose });
export const providerInventory = {
  "scripts/claude-migration.live.mjs": [
    skip("Manually approved, budget-capped synthetic JSON acceptance check; no user manuscript"),
  ],
  "server/anthropic-provider.ts": [
    skip("Shared transport preserves caller-supplied system prompt; never injects private project instructions into unscoped features"),
  ],
  "server/ai-service.ts": [
    include("makeAICall: OpenAI/DeepSeek writing and multi-stage generation"),
    include("makeAICall: Anthropic writing and multi-stage generation"),
    include("performAdvancedGrammarCheck: Anthropic grammar"),
    include("generateContent: Anthropic draft"),
    include("generateContent: OpenAI-compatible draft"),
    include("generateContent: OpenAI-compatible quality review"),
  ],
  "server/aiService.ts": [
    include("callOpenAI: writing/chat/document-analysis shared transport"),
    include("callAnthropic: writing/chat/document-analysis shared transport"),
    skip("generateQuoteReflection: personal reading reflection, not a manuscript project"),
    skip("generateQuoteReflection fallback: same personal reading scope"),
  ],
  "server/ai-personalities-engine.ts": [
    include("generateResponse: personality prompt; context only when called in authorized request"),
    skip("updatePersonalityFromFeedback: persona learning, not per-book writing"),
  ],
  "server/routes.ts": [
    skip("POST /api/test-openai-keys: Anthropic credential diagnostic"),
    skip("POST /api/test-openai-keys: OpenAI credential diagnostic"),
    skip("GET /api/test-ai-providers: OpenAI diagnostic"),
    skip("GET /api/test-ai-providers: Anthropic diagnostic"),
    skip("GET /api/test-ai-providers: DeepSeek diagnostic"),
    skip("POST /api/quick-quotes: photo-story/personal quote reflection, separate data model"),
    skip("POST /api/cv/latex-convert: CV extraction, not manuscript writing"),
  ],
  "server/predictive-analytics-service-simple.ts": [
    skip("generateSalesForecast: business analytics"),
    skip("analyzeReaderBehavior: business analytics"),
    skip("predictContentPerformance: business analytics"),
    skip("analyzeMarketTrends: business analytics"),
  ],
  "server/predictive-analytics-service.ts": [
    skip("generateAIPrediction: business analytics"),
  ],
  "server/enhanced-predictive-analytics-service.ts": [
    skip("applyMLModels: business analytics"),
    skip("generateBusinessInsights: business analytics"),
  ],
  "server/voice-ai-engine.ts": [
    skip("detectLanguage: audio/language utility"),
    skip("translateAndNarrate: reader translation, no authenticated author-project instruction selection"),
    skip("optimizeTextForAudio: reader audio utility"),
    skip("optimizeTextForSpeech: reader speech utility"),
  ],
  "server/voice-learning-center.ts": [
    skip("learnPronunciation: reader learning"),
    skip("processVoiceQuery: reader comprehension"),
    skip("processVoiceAnnotation: reader notes"),
    skip("startVoiceQASession: reader Q&A; reader access must not reveal private author instructions"),
  ],
  "server/voice-reading-assistant.ts": [
    skip("processVoiceCommand: reader voice commands"),
    skip("createVoiceBookmark: reader bookmarks"),
    skip("getReadingAssistance: reader Q&A; not private author instruction context"),
  ],
  "server/enhanced-collaboration-ai.ts": [
    skip("detectRealTimeConflicts: separate legacy shared-session engine; no author project authorization bridge"),
    skip("generateStyleHarmonization: legacy shared-session engine, not project-scoped assistant collaboration tab"),
    skip("generateMergeRecommendations: legacy shared-session engine; do not leak private owner rules to participants"),
    skip("performAIAnalysis: legacy shared-session engine; not connected to Book Instructions"),
  ],
  "server/ai-tag-suggestion-service.ts": [
    skip("generateTagSuggestions: taxonomy classification, not manuscript generation"),
  ],
  "server/workflow-automation-engine.ts": [
    skip("processAIAnalysisStep: generic workflow engine with separate execution scope; not connected to author project selection"),
  ],
};
