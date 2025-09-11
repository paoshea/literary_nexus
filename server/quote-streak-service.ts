import { storage } from './storage';

export interface QuoteStreak {
  currentStreak: number;
  longestStreak: number;
  lastQuoteDate: string;
  totalQuoteDays: number;
  todayQuoteCount: number;
  streakMilestone?: string;
  celebrationMessage?: string;
}

export class QuoteStreakService {
  async trackQuoteStreak(userId: number): Promise<QuoteStreak> {
    try {
      // Get user's quote history from photo stories
      const userStories = await storage.getUserPhotoStories(userId.toString());
      const quoteBooks = userStories.filter((story: any) => story.template === 'quote_book');
      
      // Collect all quotes with dates
      const allQuotes: any[] = [];
      for (const book of quoteBooks) {
        if (book.storyData?.quotes) {
          allQuotes.push(...book.storyData.quotes.map((quote: any) => ({
            ...quote,
            date: new Date(quote.createdAt || quote.timestamp || Date.now()).toDateString()
          })));
        }
      }
      
      if (allQuotes.length === 0) {
        return {
          currentStreak: 1,
          longestStreak: 1,
          lastQuoteDate: new Date().toDateString(),
          totalQuoteDays: 1,
          todayQuoteCount: 1,
          streakMilestone: 'First Quote',
          celebrationMessage: 'Welcome to your quote journey! 🌟'
        };
      }
      
      // Sort quotes by date
      allQuotes.sort((a, b) => new Date(a.createdAt || a.timestamp).getTime() - new Date(b.createdAt || b.timestamp).getTime());
      
      // Calculate streak statistics
      const today = new Date().toDateString();
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();
      
      // Count today's quotes
      const todayQuotes = allQuotes.filter(quote => quote.date === today);
      const todayQuoteCount = todayQuotes.length;
      
      // Get unique quote dates
      const quoteDates = [...new Set(allQuotes.map(quote => quote.date))].sort();
      const totalQuoteDays = quoteDates.length;
      
      // Calculate current streak
      let currentStreak = 0;
      let checkDate = new Date();
      
      for (let i = 0; i < 365; i++) { // Check up to a year back
        const dateStr = checkDate.toDateString();
        const hasQuoteOnDate = quoteDates.includes(dateStr);
        
        if (hasQuoteOnDate) {
          currentStreak++;
        } else if (i > 0) { // Allow for today if no quote yet
          break;
        }
        
        checkDate.setDate(checkDate.getDate() - 1);
      }
      
      // Calculate longest streak
      let longestStreak = 1;
      let tempStreak = 1;
      
      for (let i = 1; i < quoteDates.length; i++) {
        const prevDate = new Date(quoteDates[i - 1]);
        const currDate = new Date(quoteDates[i]);
        const dayDiff = Math.floor((currDate.getTime() - prevDate.getTime()) / (24 * 60 * 60 * 1000));
        
        if (dayDiff === 1) {
          tempStreak++;
          longestStreak = Math.max(longestStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      }
      
      // Generate celebration message and milestone
      const { streakMilestone, celebrationMessage } = this.generateCelebrationMessage(
        currentStreak, 
        todayQuoteCount, 
        longestStreak, 
        totalQuoteDays
      );
      
      return {
        currentStreak,
        longestStreak,
        lastQuoteDate: today,
        totalQuoteDays,
        todayQuoteCount,
        streakMilestone,
        celebrationMessage
      };
      
    } catch (error) {
      console.error('Error tracking quote streak:', error);
      return {
        currentStreak: 1,
        longestStreak: 1,
        lastQuoteDate: new Date().toDateString(),
        totalQuoteDays: 1,
        todayQuoteCount: 1,
        celebrationMessage: 'Quote added successfully!'
      };
    }
  }
  
  private generateCelebrationMessage(
    currentStreak: number, 
    todayCount: number, 
    longestStreak: number, 
    totalDays: number
  ): { streakMilestone: string; celebrationMessage: string } {
    
    // Special milestone celebrations
    if (currentStreak === 1 && todayCount === 1) {
      return {
        streakMilestone: 'Daily Start',
        celebrationMessage: '🌟 One in a Row for the Day! Your quote journey begins!'
      };
    }
    
    if (currentStreak === 2) {
      return {
        streakMilestone: '2-Day Streak',
        celebrationMessage: '🔥 Two in a Row! You\'re building momentum!'
      };
    }
    
    if (currentStreak === 3) {
      return {
        streakMilestone: '3-Day Streak',
        celebrationMessage: '⚡ Three in a Row! You\'re on fire!'
      };
    }
    
    if (currentStreak === 7) {
      return {
        streakMilestone: 'Week Warrior',
        celebrationMessage: '🏆 Seven days strong! You\'re a quote warrior!'
      };
    }
    
    if (currentStreak === 14) {
      return {
        streakMilestone: 'Two-Week Champion',
        celebrationMessage: '💎 Two weeks of wisdom! You\'re unstoppable!'
      };
    }
    
    if (currentStreak === 30) {
      return {
        streakMilestone: 'Monthly Master',
        celebrationMessage: '👑 30 days of quotes! You\'re a true inspiration!'
      };
    }
    
    if (currentStreak === 100) {
      return {
        streakMilestone: 'Century Club',
        celebrationMessage: '🎯 100 days! Welcome to the Century Club of Wisdom!'
      };
    }
    
    // Personal record celebrations
    if (currentStreak > longestStreak) {
      return {
        streakMilestone: 'Personal Record',
        celebrationMessage: `🎉 New personal record! ${currentStreak} days and counting!`
      };
    }
    
    // Multiple quotes in one day
    if (todayCount > 1) {
      return {
        streakMilestone: `${todayCount} Today`,
        celebrationMessage: `📚 Quote #${todayCount} today! You're sharing wisdom like never before!`
      };
    }
    
    // Milestone decades
    if (currentStreak % 10 === 0 && currentStreak > 0) {
      return {
        streakMilestone: `${currentStreak}-Day Milestone`,
        celebrationMessage: `🌟 ${currentStreak} days of inspiration! Keep the wisdom flowing!`
      };
    }
    
    // Regular streak continuation
    if (currentStreak > 3) {
      return {
        streakMilestone: `${currentStreak}-Day Streak`,
        celebrationMessage: `🔥 ${currentStreak} days in a row! Your consistency is inspiring!`
      };
    }
    
    // Default celebration
    return {
      streakMilestone: 'Quote Added',
      celebrationMessage: `✨ Quote added! Day ${currentStreak} of your journey!`
    };
  }
}

export const quoteStreakService = new QuoteStreakService();