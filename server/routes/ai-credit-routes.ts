import { Router, Request, Response } from "express";
import { aiCreditService } from "../services/ai-credit-service";
import { isAuthenticated } from "../replitAuth";

const router = Router();

router.get("/check", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const creditCheck = await aiCreditService.canUseAICredit(userId);

    res.json({
      hasCredits: creditCheck.hasCredits,
      remaining: creditCheck.remaining,
      limit: creditCheck.limit,
      resetTime: creditCheck.resetTime,
      isUnlimited: creditCheck.isUnlimited,
      message: creditCheck.message
    });
  } catch (error) {
    console.error("Error checking AI credits:", error);
    res.status(500).json({ 
      error: "Failed to check AI credits",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.get("/daily-stats", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const stats = await aiCreditService.getDailyUsageStats(userId);

    res.json(stats);
  } catch (error) {
    console.error("Error getting daily AI credit stats:", error);
    res.status(500).json({ 
      error: "Failed to get daily stats",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.get("/monthly-stats", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const stats = await aiCreditService.getMonthlyUsageStats(userId);

    res.json(stats);
  } catch (error) {
    console.error("Error getting monthly AI credit stats:", error);
    res.status(500).json({ 
      error: "Failed to get monthly stats",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.get("/usage-breakdown", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const period = (req.query.period as 'day' | 'month') || 'day';
    const breakdown = await aiCreditService.getFeatureUsageBreakdown(userId, period);

    res.json(breakdown);
  } catch (error) {
    console.error("Error getting usage breakdown:", error);
    res.status(500).json({ 
      error: "Failed to get usage breakdown",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.post("/consume", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { featureType, queryType, metadata } = req.body;

    if (!featureType || !queryType) {
      return res.status(400).json({ 
        error: "featureType and queryType are required" 
      });
    }

    const result = await aiCreditService.consumeAICredit(
      userId,
      featureType,
      queryType,
      metadata
    );

    if (!result.success) {
      return res.status(403).json({
        error: result.message || "No AI credits remaining",
        remaining: result.remaining
      });
    }

    res.json(result);
  } catch (error) {
    console.error("Error consuming AI credit:", error);
    res.status(500).json({ 
      error: "Failed to consume AI credit",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;
