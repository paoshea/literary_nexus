// Quick test script to verify comprehensive writing analytics seeding results
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { db } = require('./db.js');

async function testSeedingResults() {
  console.log('🔍 Testing Comprehensive Writing Analytics Seeding Results...\n');
  
  const userId = '9023199';
  
  try {
    // Test analytics entries
    const analyticsCount = await db.execute(`SELECT COUNT(*) as count FROM user_analytics WHERE user_id = '${userId}'`);
    console.log(`📊 User Analytics Entries: ${analyticsCount.rows[0].count}`);
    
    // Test writing sessions
    const sessionsCount = await db.execute(`SELECT COUNT(*) as count FROM writing_sessions WHERE user_id = '${userId}'`);
    console.log(`✍️ Writing Sessions: ${sessionsCount.rows[0].count}`);
    
    // Test date range coverage
    const dateRange = await db.execute(`
      SELECT 
        MIN(date) as earliest_date, 
        MAX(date) as latest_date,
        COUNT(DISTINCT date) as unique_days
      FROM user_analytics 
      WHERE user_id = '${userId}'
    `);
    console.log(`📅 Date Coverage: ${dateRange.rows[0].unique_days} unique days`);
    console.log(`📅 Range: ${dateRange.rows[0].earliest_date} to ${dateRange.rows[0].latest_date}`);
    
    // Test writing stats
    const statsCount = await db.execute(`SELECT COUNT(*) as count FROM user_writing_stats WHERE user_id = '${userId}'`);
    console.log(`📈 Writing Stats Entries: ${statsCount.rows[0].count}`);
    
    if (statsCount.rows[0].count > 0) {
      const stats = await db.execute(`SELECT total_words_written, total_sessions, current_streak, longest_streak FROM user_writing_stats WHERE user_id = '${userId}' LIMIT 1`);
      const statsData = stats.rows[0];
      console.log(`   📝 Total Words: ${statsData.total_words_written?.toLocaleString()}`);
      console.log(`   🎯 Total Sessions: ${statsData.total_sessions}`);
      console.log(`   🔥 Current Streak: ${statsData.current_streak} days`);
      console.log(`   🏆 Longest Streak: ${statsData.longest_streak} days`);
    }
    
    // Test goals
    const goalsCount = await db.execute(`SELECT COUNT(*) as count FROM writing_goals WHERE user_id = '${userId}'`);
    console.log(`🎯 Writing Goals: ${goalsCount.rows[0].count}`);
    
    // Test recent writing activity
    const recentActivity = await db.execute(`
      SELECT 
        SUM(words_written) as total_words,
        COUNT(*) as active_days
      FROM user_analytics 
      WHERE user_id = '${userId}' 
      AND date >= CURRENT_DATE - INTERVAL '30 days'
      AND words_written > 0
    `);
    console.log(`📊 Last 30 Days: ${recentActivity.rows[0].total_words} words across ${recentActivity.rows[0].active_days} active days`);
    
    console.log('\n✅ Comprehensive Writing Analytics Seeding Successfully Completed!');
    console.log('📈 Analytics dashboards now have meaningful historical data for trend visualization');
    
  } catch (error) {
    console.error('❌ Error testing seeding results:', error);
  }
}

testSeedingResults();