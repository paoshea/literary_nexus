import { Router, Request, Response } from "express";
import { engagementTrackingService } from "../services/engagement-tracking-service";
import { isAuthenticated } from "../replitAuth";

const router = Router();

router.get("/score", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const engagementScore = await engagementTrackingService.getUserEngagementScore(userId);
    res.json(engagementScore);
  } catch (error) {
    console.error("Error getting engagement score:", error);
    res.status(500).json({ 
      error: "Failed to get engagement score",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

router.post("/track", isAuthenticated, async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).id;
    const { eventType, metadata } = req.body;

    if (!eventType) {
      return res.status(400).json({ error: "eventType is required" });
    }

    await engagementTrackingService.trackEngagementEvent(userId, eventType, metadata);
    res.json({ success: true });
  } catch (error) {
    console.error("Error tracking engagement event:", error);
    res.status(500).json({ 
      error: "Failed to track engagement event",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;
