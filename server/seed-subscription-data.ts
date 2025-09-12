import { db } from "./db";
import { subscriptionPlans, userSubscriptions, usageTracking, paymentHistory, subscriptionEvents, type InsertPaymentHistory, type InsertSubscriptionEvent } from "@shared/schema";
import { eq } from "drizzle-orm";

/**
 * Comprehensive Subscription System Data Seeder
 * Creates realistic subscription plans, users, and usage data for testing and demonstration
 */
export class SubscriptionSeeder {
  
  async seedSubscriptionPlans() {
    console.log("🔄 Seeding subscription plans...");
    
    try {
      // Clear existing plans
      await db.delete(subscriptionPlans);
      
      const plans = [
        // Free Plan
        {
          name: "Free",
          type: "reader",
          priceMonthly: 0,
          priceYearly: 0,
          features: {
            books: 3,
            aiQueries: 25,
            storage: "500MB",
            analytics: false,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: false,
            prioritySupport: false,
            customThemes: false,
            exportFormats: ["PDF"]
          },
          maxBooks: 3,
          maxAuthors: 1,
          maxReaders: null,
          stripePriceIdMonthly: null,
          stripePriceIdYearly: null,
          active: true
        },
        
        // Reader Plan
        {
          name: "Reader Pro",
          type: "reader",
          priceMonthly: 499, // $4.99
          priceYearly: 4990, // $49.90 (2 months free)
          features: {
            books: 50,
            aiQueries: 100,
            storage: "2GB",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: false,
            customThemes: true,
            exportFormats: ["PDF", "EPUB", "MOBI"]
          },
          maxBooks: 50,
          maxAuthors: 3,
          maxReaders: null,
          stripePriceIdMonthly: "price_reader_pro_monthly",
          stripePriceIdYearly: "price_reader_pro_yearly",
          active: true
        },
        
        // Author Plan
        {
          name: "Author Essential",
          type: "author",
          priceMonthly: 1299, // $12.99
          priceYearly: 12990, // $129.90 (2 months free)
          features: {
            books: 25,
            aiQueries: 500,
            storage: "5GB",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: true,
            customThemes: true,
            exportFormats: ["PDF", "EPUB", "MOBI", "DOCX"],
            aiWritingAssistant: true,
            collaborativeWriting: true,
            versionControl: true,
            publicationTools: false
          },
          maxBooks: 25,
          maxAuthors: 1,
          maxReaders: null,
          stripePriceIdMonthly: "price_author_essential_monthly",
          stripePriceIdYearly: "price_author_essential_yearly",
          active: true
        },
        
        // Author Professional Plan
        {
          name: "Author Professional",
          type: "author",
          priceMonthly: 2499, // $24.99
          priceYearly: 24990, // $249.90 (2 months free)
          features: {
            books: 100,
            aiQueries: 2000,
            storage: "25GB",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: true,
            customThemes: true,
            exportFormats: ["PDF", "EPUB", "MOBI", "DOCX", "LaTeX"],
            aiWritingAssistant: true,
            collaborativeWriting: true,
            versionControl: true,
            publicationTools: true,
            marketingTools: true,
            advancedAnalytics: true,
            customDomain: false
          },
          maxBooks: 100,
          maxAuthors: 1,
          maxReaders: null,
          stripePriceIdMonthly: "price_author_pro_monthly",
          stripePriceIdYearly: "price_author_pro_yearly",
          active: true
        },
        
        // Self-Publisher Plan
        {
          name: "Self-Publisher Pro",
          type: "self_publisher",
          priceMonthly: 4999, // $49.99
          priceYearly: 49990, // $499.90 (2 months free)
          features: {
            books: 500,
            aiQueries: 5000,
            storage: "100GB",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: true,
            customThemes: true,
            exportFormats: ["PDF", "EPUB", "MOBI", "DOCX", "LaTeX", "InDesign"],
            aiWritingAssistant: true,
            collaborativeWriting: true,
            versionControl: true,
            publicationTools: true,
            marketingTools: true,
            advancedAnalytics: true,
            customDomain: true,
            whiteLabel: false,
            salesDashboard: true,
            distributionNetwork: true,
            royaltyTracking: true,
            isbnGeneration: true
          },
          maxBooks: 500,
          maxAuthors: 5,
          maxReaders: null,
          stripePriceIdMonthly: "price_self_pub_pro_monthly",
          stripePriceIdYearly: "price_self_pub_pro_yearly",
          active: true
        },
        
        // Publisher Plan
        {
          name: "Publisher Enterprise",
          type: "publisher",
          priceMonthly: 9999, // $99.99
          priceYearly: 99990, // $999.90 (2 months free)
          features: {
            books: -1, // Unlimited
            aiQueries: -1, // Unlimited
            storage: "1TB",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: true,
            customThemes: true,
            exportFormats: ["PDF", "EPUB", "MOBI", "DOCX", "LaTeX", "InDesign", "Quark"],
            aiWritingAssistant: true,
            collaborativeWriting: true,
            versionControl: true,
            publicationTools: true,
            marketingTools: true,
            advancedAnalytics: true,
            customDomain: true,
            whiteLabel: true,
            salesDashboard: true,
            distributionNetwork: true,
            royaltyTracking: true,
            isbnGeneration: true,
            multiAuthorSupport: true,
            advancedPermissions: true,
            apiAccess: true,
            customIntegrations: true
          },
          maxBooks: null, // Unlimited
          maxAuthors: 50,
          maxReaders: null,
          stripePriceIdMonthly: "price_publisher_enterprise_monthly",
          stripePriceIdYearly: "price_publisher_enterprise_yearly",
          active: true
        },
        
        // Platform Owner Plan
        {
          name: "Platform Owner",
          type: "platform_owner",
          priceMonthly: 0, // Special access only
          priceYearly: 0,
          features: {
            books: -1, // Unlimited
            aiQueries: -1, // Unlimited
            storage: "Unlimited",
            analytics: true,
            readerMessaging: true,
            communityAccess: true,
            offlineReading: true,
            prioritySupport: true,
            customThemes: true,
            exportFormats: ["All formats"],
            aiWritingAssistant: true,
            collaborativeWriting: true,
            versionControl: true,
            publicationTools: true,
            marketingTools: true,
            advancedAnalytics: true,
            customDomain: true,
            whiteLabel: true,
            salesDashboard: true,
            distributionNetwork: true,
            royaltyTracking: true,
            isbnGeneration: true,
            multiAuthorSupport: true,
            advancedPermissions: true,
            apiAccess: true,
            customIntegrations: true,
            platformManagement: true,
            userManagement: true,
            systemMonitoring: true,
            billingManagement: true
          },
          maxBooks: null, // Unlimited
          maxAuthors: null, // Unlimited
          maxReaders: null,
          stripePriceIdMonthly: null,
          stripePriceIdYearly: null,
          active: true
        }
      ];
      
      const insertedPlans = await db.insert(subscriptionPlans).values(plans).returning();
      console.log(`✅ Successfully seeded ${insertedPlans.length} subscription plans`);
      
      return insertedPlans;
    } catch (error) {
      console.error("❌ Error seeding subscription plans:", error);
      throw error;
    }
  }
  
  async seedSampleSubscriptions(plans: any[]) {
    console.log("🔄 Seeding sample user subscriptions...");
    
    try {
      // Clear existing subscriptions
      await db.delete(userSubscriptions);
      
      const sampleSubscriptions = [
        // Active subscriptions
        {
          userId: "demo-user-reader-1",
          planId: plans.find(p => p.name === "Reader Pro")?.id,
          status: "active",
          billingPeriod: "monthly",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_reader_1",
          stripeSubscriptionId: "sub_demo_reader_1"
        },
        {
          userId: "demo-user-author-1",
          planId: plans.find(p => p.name === "Author Essential")?.id,
          status: "active",
          billingPeriod: "yearly",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_author_1",
          stripeSubscriptionId: "sub_demo_author_1"
        },
        {
          userId: "demo-user-author-2",
          planId: plans.find(p => p.name === "Author Professional")?.id,
          status: "active",
          billingPeriod: "monthly",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_author_2",
          stripeSubscriptionId: "sub_demo_author_2"
        },
        {
          userId: "demo-user-publisher-1",
          planId: plans.find(p => p.name === "Self-Publisher Pro")?.id,
          status: "active",
          billingPeriod: "yearly",
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_publisher_1",
          stripeSubscriptionId: "sub_demo_publisher_1"
        },
        // Canceled subscriptions
        {
          userId: "demo-user-reader-2",
          planId: plans.find(p => p.name === "Reader Pro")?.id,
          status: "canceled",
          billingPeriod: "monthly",
          currentPeriodStart: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_reader_2",
          stripeSubscriptionId: "sub_demo_reader_2",
          cancelAtPeriodEnd: true
        },
        // Past due subscription
        {
          userId: "demo-user-author-3",
          planId: plans.find(p => p.name === "Author Essential")?.id,
          status: "past_due",
          billingPeriod: "monthly",
          currentPeriodStart: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
          currentPeriodEnd: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          stripeCustomerId: "cus_demo_author_3",
          stripeSubscriptionId: "sub_demo_author_3"
        }
      ];
      
      const insertedSubscriptions = await db.insert(userSubscriptions).values(sampleSubscriptions).returning();
      console.log(`✅ Successfully seeded ${insertedSubscriptions.length} sample subscriptions`);
      
      return insertedSubscriptions;
    } catch (error) {
      console.error("❌ Error seeding sample subscriptions:", error);
      throw error;
    }
  }
  
  async seedUsageData(subscriptions: any[]) {
    console.log("🔄 Seeding usage tracking data...");
    
    try {
      // Clear existing usage data
      await db.delete(usageTracking);
      
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
      
      const usageData = subscriptions.map((subscription, index) => ({
        userId: subscription.userId,
        subscriptionId: subscription.id,
        period: "monthly",
        periodStart: monthStart,
        periodEnd: monthEnd,
        booksPublished: Math.floor(Math.random() * 10) + 1,
        aiQueriesUsed: Math.floor(Math.random() * 200) + 50,
        storageUsed: Math.floor(Math.random() * 1024) + 100, // MB
        readerEngagements: Math.floor(Math.random() * 500) + 100
      }));
      
      const insertedUsage = await db.insert(usageTracking).values(usageData).returning();
      console.log(`✅ Successfully seeded ${insertedUsage.length} usage records`);
      
      return insertedUsage;
    } catch (error) {
      console.error("❌ Error seeding usage data:", error);
      throw error;
    }
  }
  
  async seedPaymentHistory(subscriptions: any[]) {
    console.log("🔄 Seeding payment history...");
    
    try {
      // Clear existing payment history
      await db.delete(paymentHistory);
      
      const paymentHistoryData: InsertPaymentHistory[] = [];
      
      subscriptions.forEach(subscription => {
        if (subscription.status === 'active' || subscription.status === 'canceled') {
          // Create 1-3 payment records per subscription
          const paymentCount = Math.floor(Math.random() * 3) + 1;
          
          for (let i = 0; i < paymentCount; i++) {
            const paymentDate = new Date(Date.now() - (i + 1) * 30 * 24 * 60 * 60 * 1000);
            
            paymentHistoryData.push({
              userId: subscription.userId,
              subscriptionId: subscription.id,
              stripePaymentIntentId: `pi_demo_${subscription.userId}_${i}`,
              amount: (subscription.billingPeriod === 'yearly' ? 
                Math.floor(Math.random() * 500) + 50 : // Yearly payments
                Math.floor(Math.random() * 50) + 5).toString(),    // Monthly payments
              currency: "USD",
              status: Math.random() > 0.1 ? "succeeded" : "failed", // 90% success rate
              description: `${subscription.billingPeriod} subscription payment`,
              paymentDate: paymentDate,
              metadata: {
                subscriptionId: subscription.stripeSubscriptionId,
                billingPeriod: subscription.billingPeriod
              }
            });
          }
        }
      });
      
      if (paymentHistoryData.length > 0) {
        const insertedPayments = await db.insert(paymentHistory).values(paymentHistoryData).returning();
        console.log(`✅ Successfully seeded ${insertedPayments.length} payment records`);
        return insertedPayments;
      }
      
      return [];
    } catch (error) {
      console.error("❌ Error seeding payment history:", error);
      throw error;
    }
  }
  
  async seedSubscriptionEvents(subscriptions: any[]) {
    console.log("🔄 Seeding subscription events...");
    
    try {
      // Clear existing subscription events
      await db.delete(subscriptionEvents);
      
      const events: InsertSubscriptionEvent[] = [];
      
      subscriptions.forEach(subscription => {
        // Subscription created event
        events.push({
          userId: subscription.userId,
          subscriptionId: subscription.id,
          eventType: "subscription_created",
          eventData: {
            planName: "Demo Plan",
            billingPeriod: subscription.billingPeriod,
            stripeSubscriptionId: subscription.stripeSubscriptionId
          },
          processedAt: subscription.createdAt || new Date(),
          isProcessed: true
        });
        
        // Additional events for canceled subscriptions
        if (subscription.status === 'canceled') {
          events.push({
            userId: subscription.userId,
            subscriptionId: subscription.id,
            eventType: "subscription_canceled",
            eventData: {
              reason: "user_request",
              canceledAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            },
            processedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            isProcessed: true
          });
        }
        
        // Payment events for active subscriptions
        if (subscription.status === 'active') {
          events.push({
            userId: subscription.userId,
            subscriptionId: subscription.id,
            eventType: "payment_succeeded",
            eventData: {
              amount: subscription.billingPeriod === 'yearly' ? 129.90 : 12.99,
              currency: "USD"
            },
            processedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
            isProcessed: true
          });
        }
      });
      
      const insertedEvents = await db.insert(subscriptionEvents).values(events).returning();
      console.log(`✅ Successfully seeded ${insertedEvents.length} subscription events`);
      
      return insertedEvents;
    } catch (error) {
      console.error("❌ Error seeding subscription events:", error);
      throw error;
    }
  }
  
  async seedAll() {
    console.log("🚀 Starting comprehensive subscription data seeding...");
    
    try {
      const plans = await this.seedSubscriptionPlans();
      const subscriptions = await this.seedSampleSubscriptions(plans);
      const usage = await this.seedUsageData(subscriptions);
      const payments = await this.seedPaymentHistory(subscriptions);
      const events = await this.seedSubscriptionEvents(subscriptions);
      
      console.log("🎉 Subscription system seeding completed successfully!");
      console.log(`📊 Summary:`);
      console.log(`   - ${plans.length} subscription plans`);
      console.log(`   - ${subscriptions.length} user subscriptions`);
      console.log(`   - ${usage.length} usage records`);
      console.log(`   - ${payments.length} payment records`);
      console.log(`   - ${events.length} subscription events`);
      
      return {
        plans,
        subscriptions,
        usage,
        payments,
        events
      };
    } catch (error) {
      console.error("💥 Failed to seed subscription data:", error);
      throw error;
    }
  }
  
  async cleanup() {
    console.log("🧹 Cleaning up subscription data...");
    
    try {
      await db.delete(subscriptionEvents);
      await db.delete(paymentHistory);
      await db.delete(usageTracking);
      await db.delete(userSubscriptions);
      await db.delete(subscriptionPlans);
      
      console.log("✅ Subscription data cleanup completed");
    } catch (error) {
      console.error("❌ Error during cleanup:", error);
      throw error;
    }
  }
  
  async getSubscriptionAnalytics() {
    console.log("📊 Generating subscription analytics...");
    
    try {
      // Get plan distribution
      const planDistribution = await db
        .select({
          planId: userSubscriptions.planId,
          count: db.count()
        })
        .from(userSubscriptions)
        .groupBy(userSubscriptions.planId)
        .where(eq(userSubscriptions.status, 'active'));
      
      // Get status distribution
      const statusDistribution = await db
        .select({
          status: userSubscriptions.status,
          count: db.count()
        })
        .from(userSubscriptions)
        .groupBy(userSubscriptions.status);
      
      // Get billing period distribution
      const billingDistribution = await db
        .select({
          billingPeriod: userSubscriptions.billingPeriod,
          count: db.count()
        })
        .from(userSubscriptions)
        .groupBy(userSubscriptions.billingPeriod)
        .where(eq(userSubscriptions.status, 'active'));
      
      const analytics = {
        planDistribution,
        statusDistribution,
        billingDistribution,
        generatedAt: new Date().toISOString()
      };
      
      console.log("📈 Subscription Analytics:", JSON.stringify(analytics, null, 2));
      return analytics;
    } catch (error) {
      console.error("❌ Error generating analytics:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const subscriptionSeeder = new SubscriptionSeeder();