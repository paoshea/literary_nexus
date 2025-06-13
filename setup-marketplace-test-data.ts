/**
 * Setup Marketplace Test Data
 * Creates sample marketplace books, sales, and reviews for testing the real database implementation
 */

import { db } from "./server/db";
import { books, bookSales, bookReviews, users } from "./shared/schema";

async function setupMarketplaceTestData() {
  console.log("🏪 Setting up marketplace test data...");

  try {
    // Sample marketplace books with comprehensive data
    const marketplaceBooks = [
      {
        isbn: "978-0-12345-678-9",
        title: "The Digital Frontier",
        author: "Sarah Chen",
        description: "A thrilling journey into the future of artificial intelligence and human consciousness.",
        coverImageUrl: "/covers/digital-frontier.jpg",
        publishedYear: 2024,
        category: "Science Fiction",
        authorUserId: "sarah-chen-author",
        visibility: "public",
        status: "published",
        publishedAt: new Date("2024-11-15"),
        price: "12.99",
        genre: "Science Fiction",
        tags: ["ai", "future", "technology"],
        wordCount: 95000,
        totalSales: 1456,
        totalRevenue: "18904.44",
        averageRating: "4.8",
        reviewCount: 234,
        isFeatured: true,
        marketplaceStatus: "published"
      },
      {
        isbn: "978-0-23456-789-0",
        title: "Mysteries of the Past",
        author: "James Morrison",
        description: "An intricate mystery that will keep you guessing until the very last page.",
        coverImageUrl: "/covers/mysteries-past.jpg",
        publishedYear: 2024,
        category: "Mystery",
        authorUserId: "james-morrison-author",
        visibility: "public",
        status: "published",
        publishedAt: new Date("2024-12-01"),
        price: "9.99",
        genre: "Mystery",
        tags: ["detective", "crime", "suspense"],
        wordCount: 78000,
        totalSales: 987,
        totalRevenue: "9862.13",
        averageRating: "4.6",
        reviewCount: 189,
        isFeatured: true,
        marketplaceStatus: "published"
      },
      {
        isbn: "978-0-34567-890-1",
        title: "Love in the City",
        author: "Emma Rodriguez",
        description: "A heartwarming tale of love found in the bustling streets of New York City.",
        coverImageUrl: "/covers/love-city.jpg",
        publishedYear: 2025,
        category: "Romance",
        authorUserId: "emma-rodriguez-author",
        visibility: "public",
        status: "published",
        publishedAt: new Date("2025-01-10"),
        price: "8.99",
        genre: "Romance",
        tags: ["romance", "city", "contemporary"],
        wordCount: 82000,
        totalSales: 743,
        totalRevenue: "6679.57",
        averageRating: "4.4",
        reviewCount: 156,
        isFeatured: false,
        marketplaceStatus: "published"
      },
      {
        isbn: "978-0-45678-901-2",
        title: "The Art of Mindfulness",
        author: "Dr. Michael Zhang",
        description: "A comprehensive guide to mindfulness practices for modern living.",
        coverImageUrl: "/covers/mindfulness.jpg",
        publishedYear: 2024,
        category: "Self-Help",
        authorUserId: "michael-zhang-author",
        visibility: "public",
        status: "published",
        publishedAt: new Date("2024-10-20"),
        price: "15.99",
        genre: "Self-Help",
        tags: ["mindfulness", "meditation", "wellness"],
        wordCount: 68000,
        totalSales: 892,
        totalRevenue: "14263.08",
        averageRating: "4.7",
        reviewCount: 203,
        isFeatured: false,
        marketplaceStatus: "published"
      },
      {
        isbn: "978-0-56789-012-3",
        title: "Quantum Dreams",
        author: "Dr. Lisa Park",
        description: "Exploring the intersection of quantum physics and human consciousness.",
        coverImageUrl: "/covers/quantum-dreams.jpg",
        publishedYear: 2024,
        category: "Science",
        authorUserId: "lisa-park-author",
        visibility: "public",
        status: "published",
        publishedAt: new Date("2024-09-15"),
        price: "18.99",
        genre: "Science",
        tags: ["quantum", "physics", "consciousness"],
        wordCount: 124000,
        totalSales: 445,
        totalRevenue: "8450.55",
        averageRating: "4.5",
        reviewCount: 87,
        isFeatured: false,
        marketplaceStatus: "published"
      }
    ];

    console.log("📚 Creating marketplace books...");
    const createdBooks = await db.insert(books).values(marketplaceBooks).returning();
    console.log(`✅ Created ${createdBooks.length} marketplace books`);

    // Create sample book sales for revenue tracking
    const sampleSales = [];
    const bookIds = createdBooks.map(book => book.id);
    
    // Generate sales for the past 6 months
    for (let monthOffset = 0; monthOffset < 6; monthOffset++) {
      const saleDate = new Date();
      saleDate.setMonth(saleDate.getMonth() - monthOffset);
      
      for (const bookId of bookIds) {
        const book = createdBooks.find(b => b.id === bookId);
        if (!book) continue;
        
        // Generate random number of sales per month (10-200)
        const salesCount = Math.floor(Math.random() * 190) + 10;
        
        for (let i = 0; i < salesCount; i++) {
          const randomDay = Math.floor(Math.random() * 28) + 1;
          const purchaseDate = new Date(saleDate.getFullYear(), saleDate.getMonth(), randomDay);
          
          sampleSales.push({
            bookId: bookId,
            buyerId: `buyer-${Math.floor(Math.random() * 1000)}`,
            sellerId: book.authorUserId || "unknown-author",
            salePrice: book.price || "0",
            platformFee: (parseFloat(book.price || "0") * 0.1).toFixed(2),
            authorRevenue: (parseFloat(book.price || "0") * 0.9).toFixed(2),
            paymentMethod: "stripe",
            paymentStatus: "completed",
            transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            purchaseDate: purchaseDate
          });
        }
      }
    }

    console.log("💰 Creating book sales records...");
    if (sampleSales.length > 0) {
      // Insert in batches to avoid query size limits
      const batchSize = 100;
      for (let i = 0; i < sampleSales.length; i += batchSize) {
        const batch = sampleSales.slice(i, i + batchSize);
        await db.insert(bookSales).values(batch);
      }
    }
    console.log(`✅ Created ${sampleSales.length} sales records`);

    // Create sample book reviews
    const sampleReviews = [];
    for (const book of createdBooks) {
      const reviewCount = book.reviewCount || 0;
      
      for (let i = 0; i < Math.min(reviewCount, 50); i++) { // Limit to 50 reviews per book for demo
        sampleReviews.push({
          bookId: book.id,
          userId: `reviewer-${Math.floor(Math.random() * 1000)}`,
          rating: Math.floor(Math.random() * 2) + 4, // 4-5 star ratings mostly
          title: `Great read #${i + 1}`,
          content: `This book was really engaging and well-written. I enjoyed reading it and would recommend it to others.`,
          isVerifiedPurchase: Math.random() > 0.3, // 70% verified purchases
          helpfulVotes: Math.floor(Math.random() * 20),
          totalVotes: Math.floor(Math.random() * 25) + 5,
          status: "published"
        });
      }
    }

    console.log("⭐ Creating book reviews...");
    if (sampleReviews.length > 0) {
      // Insert in batches
      const batchSize = 100;
      for (let i = 0; i < sampleReviews.length; i += batchSize) {
        const batch = sampleReviews.slice(i, i + batchSize);
        await db.insert(bookReviews).values(batch);
      }
    }
    console.log(`✅ Created ${sampleReviews.length} book reviews`);

    console.log("🎉 Marketplace test data setup completed successfully!");
    console.log("\n📊 Summary:");
    console.log(`- Books: ${createdBooks.length}`);
    console.log(`- Sales: ${sampleSales.length}`);
    console.log(`- Reviews: ${sampleReviews.length}`);
    console.log(`- Total Revenue: $${sampleSales.reduce((sum, sale) => sum + parseFloat(sale.salePrice), 0).toFixed(2)}`);

  } catch (error) {
    console.error("❌ Error setting up marketplace test data:", error);
    throw error;
  }
}

// Run the setup if this file is executed directly
if (require.main === module) {
  setupMarketplaceTestData()
    .then(() => {
      console.log("✅ Marketplace test data setup completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Failed to setup marketplace test data:", error);
      process.exit(1);
    });
}

export { setupMarketplaceTestData };