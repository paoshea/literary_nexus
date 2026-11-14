import { Router } from 'express';
import { voiceAIEngine } from '../voice-ai-engine';
import { voiceLearningCenter } from '../voice-learning-center';
import { workflowAutomationEngine } from '../workflow-automation-engine';
import { aiPersonalitiesEngine } from '../ai-personalities-engine';
import { voiceReadingAssistant } from '../voice-reading-assistant';
import { enhancedCollaborationAI } from '../enhanced-collaboration-ai';

const router = Router();

// These server features do not produce real audio/transcription yet.
// Reject before reaching provider calls. Browser speechSynthesis is independent.
router.use(['/voice', '/voice-learning', '/voice-reading'], (_req, res) => {
  res.status(501).json({ status: 'coming_soon', message: 'Server voice and audiobook features are coming soon. Browser Read narration remains available.' });
});

// Voice AI Engine Routes
router.get('/voice/audiobooks/:bookId', async (req, res) => {
  try {
    const { bookId } = req.params;
    const options = req.query;
    
    const audiobook = await voiceAIEngine.generateAudiobook(bookId, options as any);
    res.json({ success: true, data: audiobook });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice/synthesize', async (req, res) => {
  try {
    const { text, voiceProfile } = req.body;
    
    const audioBuffer = await voiceAIEngine.synthesizeText(text, voiceProfile);
    // Convert to base64 if it's a Buffer, otherwise pass as-is
    const audioData = Buffer.isBuffer(audioBuffer) 
      ? audioBuffer.toString('base64')
      : audioBuffer;
    res.json({ success: true, data: { audioBuffer: audioData } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice/detect-language', async (req, res) => {
  try {
    const { text } = req.body;
    
    const result = await voiceAIEngine.detectLanguage(text);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice/translate-narrate', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    
    const result = await voiceAIEngine.translateAndNarrate(text, targetLanguage);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Voice Learning Center Routes
router.post('/voice-learning/pronunciation', async (req, res) => {
  try {
    const { userId, words } = req.body;
    
    const guide = await voiceLearningCenter.learnPronunciation(userId, words);
    res.json({ success: true, data: guide });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-learning/voice-query', async (req, res) => {
  try {
    const { userId, audioQuery } = req.body;
    const audioBuffer = Buffer.from(audioQuery, 'base64');
    
    const response = await voiceLearningCenter.processVoiceQuery(userId, audioBuffer);
    res.json({ success: true, data: response });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-learning/annotation', async (req, res) => {
  try {
    const { userId, audioNote, context } = req.body;
    const audioBuffer = Buffer.from(audioNote, 'base64');
    
    const annotation = await voiceLearningCenter.processVoiceAnnotation(userId, audioBuffer, context);
    res.json({ success: true, data: annotation });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-learning/qa-session', async (req, res) => {
  try {
    const { bookId, userId } = req.body;
    
    const session = await voiceLearningCenter.startVoiceQASession(bookId, userId);
    res.json({ success: true, data: session });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/voice-learning/metrics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const metrics = await voiceLearningCenter.getLearningMetrics(userId);
    res.json({ success: true, data: metrics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Workflow Automation Engine Routes
router.get('/workflows/templates', async (req, res) => {
  try {
    const { category } = req.query;
    
    const templates = await workflowAutomationEngine.getWorkflowTemplates(category as string);
    res.json({ success: true, data: templates });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workflows/create', async (req, res) => {
  try {
    const { templateId, name, createdBy } = req.body;
    
    const workflowId = await workflowAutomationEngine.createWorkflowFromTemplate(templateId, name, createdBy);
    res.json({ success: true, data: { workflowId } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workflows/start', async (req, res) => {
  try {
    const { workflowId, entityId, entityType, triggeredBy } = req.body;
    
    const executionId = await workflowAutomationEngine.startWorkflow(workflowId, entityId, entityType, triggeredBy);
    res.json({ success: true, data: { executionId } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/workflows/executions', async (req, res) => {
  try {
    const { userId, status } = req.query;
    const executions = await workflowAutomationEngine.getActiveExecutions(userId as string, status as string);
    res.json({ success: true, data: executions });
  } catch (error: any) {
    res.json({ success: true, data: [] });
  }
});

router.get('/workflows/execution/:executionId', async (req, res) => {
  try {
    const { executionId } = req.params;
    
    const status = await workflowAutomationEngine.getExecutionStatus(parseInt(executionId));
    res.json({ success: true, data: status });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/workflows/next-step', async (req, res) => {
  try {
    const { executionId } = req.body;
    
    const result = await workflowAutomationEngine.processNextStep(executionId);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// AI Personalities Engine Routes
router.get('/personalities/templates', async (req, res) => {
  try {
    const templates = await aiPersonalitiesEngine.getPersonalityTemplates();
    res.json({ success: true, data: templates });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/personalities/create', async (req, res) => {
  try {
    const { userId, config } = req.body;
    
    const personalityId = await aiPersonalitiesEngine.createPersonality(userId, config);
    res.json({ success: true, data: { personalityId } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/personalities/create-from-template', async (req, res) => {
  try {
    const { userId, templateName, customizations } = req.body;
    
    const personalityId = await aiPersonalitiesEngine.createFromTemplate(userId, templateName, customizations);
    res.json({ success: true, data: { personalityId } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/personalities/chat', async (req, res) => {
  try {
    const { context, userMessage } = req.body;
    
    const response = await aiPersonalitiesEngine.generateResponse(context, userMessage);
    res.json({ success: true, data: { response } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/personalities/feedback', async (req, res) => {
  try {
    const { personalityId, feedback } = req.body;
    
    await aiPersonalitiesEngine.updatePersonalityFromFeedback(personalityId, feedback);
    res.json({ success: true, message: 'Feedback processed successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/personalities/analytics/:personalityId', async (req, res) => {
  try {
    const { personalityId } = req.params;
    
    const analytics = await aiPersonalitiesEngine.getPersonalityAnalytics(parseInt(personalityId));
    res.json({ success: true, data: analytics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Voice Reading Assistant Routes
router.post('/voice-reading/command', async (req, res) => {
  try {
    const { userId, audioCommand } = req.body;
    
    const result = await voiceReadingAssistant.processVoiceCommand(userId, audioCommand);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-reading/bookmark', async (req, res) => {
  try {
    const { userId, bookId, chapterId, audioNote, position } = req.body;
    const audioBuffer = Buffer.from(audioNote, 'base64');
    
    const bookmark = await voiceReadingAssistant.createVoiceBookmark(userId, bookId, chapterId, audioBuffer, position);
    res.json({ success: true, data: bookmark });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-reading/assistance', async (req, res) => {
  try {
    const { userId, query, context } = req.body;
    
    const assistance = await voiceReadingAssistant.getReadingAssistance(userId, query, context);
    res.json({ success: true, data: { assistance } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/voice-reading/navigate', async (req, res) => {
  try {
    const { userId, command, currentContext } = req.body;
    
    const result = await voiceReadingAssistant.handleNavigationCommand(userId, command, currentContext);
    res.json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/voice-reading/bookmarks/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { bookId } = req.query;
    
    const bookmarks = await voiceReadingAssistant.getUserBookmarks(userId, bookId ? parseInt(bookId as string) : undefined);
    res.json({ success: true, data: bookmarks });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/voice-reading/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const analytics = await voiceReadingAssistant.getVoiceCommandAnalytics(userId);
    res.json({ success: true, data: analytics });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Enhanced Collaboration AI Routes
router.post('/collaboration/analyze', async (req, res) => {
  try {
    const { sessionId } = req.body;
    
    const analysis = await enhancedCollaborationAI.analyzeCollaborationSession(sessionId);
    res.json({ success: true, data: analysis });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/collaboration/conflicts', async (req, res) => {
  try {
    const { sessionId, newEdit } = req.body;
    
    const conflicts = await enhancedCollaborationAI.detectRealTimeConflicts(sessionId, newEdit);
    res.json({ success: true, data: conflicts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/collaboration/style-harmonization', async (req, res) => {
  try {
    const { sessionId, participantIds } = req.body;
    
    const suggestions = await enhancedCollaborationAI.generateStyleHarmonization(sessionId, participantIds);
    res.json({ success: true, data: suggestions });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/collaboration/merge-recommendations', async (req, res) => {
  try {
    const { sessionId, conflictingEdits } = req.body;
    
    const recommendations = await enhancedCollaborationAI.generateMergeRecommendations(sessionId, conflictingEdits);
    res.json({ success: true, data: recommendations });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/collaboration/insights/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const insights = await enhancedCollaborationAI.getSessionInsights(parseInt(sessionId));
    res.json({ success: true, data: insights });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/collaboration/score/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const score = await enhancedCollaborationAI.calculateCollaborationScore(parseInt(sessionId));
    res.json({ success: true, data: score });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;