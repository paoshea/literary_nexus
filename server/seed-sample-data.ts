import { db } from "./db";
import { writingMoodEntries } from "../shared/schema";
import { eq } from "drizzle-orm";

export async function seedSampleWritingData(userId: string) {
  console.log("Seeding sample writing data for user:", userId);

  // Create writing mood entries for the past 14 days
  const moodEntries = [];
  const moods = ["excited", "focused", "creative", "motivated", "peaceful", "energetic", "inspired"];
  
  for (let i = 0; i < 14; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    moodEntries.push({
      userId,
      date: date.toISOString().split('T')[0], // YYYY-MM-DD format
      mood: moods[Math.floor(Math.random() * moods.length)],
      energy: Math.floor(Math.random() * 5) + 1, // 1-5
      motivation: Math.floor(Math.random() * 5) + 1, // 1-5
      notes: i === 0 ? "Great writing session today!" : 
             i === 3 ? "Struggled with plot development" :
             i === 7 ? "Found my rhythm again" : ""
    });
  }

  // Delete existing entries first
  await db.delete(writingMoodEntries).where(eq(writingMoodEntries.userId, userId));
  
  // Insert new entries
  await db.insert(writingMoodEntries).values(moodEntries);

  console.log("Sample writing data seeded successfully");
  return true;
}