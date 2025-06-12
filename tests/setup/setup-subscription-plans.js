// Setup script to initialize subscription plans
const { db } = require('./server/db.ts');
const { subscriptionPlans } = require('./shared/schema.ts');

const plans = [
  // Reader Plans
  {
    name: 'Free Reader',
    type: 'reader',
    priceMonthly: 0,
    priceYearly: 0,
    features: {
      basicReading: true,
      communityAccess: true,
      readingProgress: true,
      basicAnnotations: true,
      aiQueries: 10,
      bookDownloads: false,
      authorMessaging: false
    },
    maxBooks: null,
    maxAuthors: null,
    maxReaders: null,
    stripePriceIdMonthly: null,
    stripePriceIdYearly: null,
    active: true
  },
  {
    name: 'Premium Reader',
    type: 'reader',
    priceMonthly: 900, // $9.00 in cents
    priceYearly: 9000, // $90.00 in cents (17% savings)
    features: {
      basicReading: true,
      communityAccess: true,
      readingProgress: true,
      advancedAnnotations: true,
      aiQueries: -1, // unlimited
      bookDownloads: true,
      authorMessaging: true,
      exclusiveContent: true,
      prioritySupport: false,
      arcAccess: true
    },
    maxBooks: null,
    maxAuthors: null,
    maxReaders: null,
    stripePriceIdMonthly: 'price_premium_reader_monthly',
    stripePriceIdYearly: 'price_premium_reader_yearly',
    active: true
  },

  // Author Plans
  {
    name: 'Basic Author',
    type: 'author',
    priceMonthly: 1900, // $19.00 in cents
    priceYearly: 19000, // $190.00 in cents (17% savings)
    features: {
      selfPublishing: true,
      communityAccess: true,
      readerMessaging: true,
      basicAnalytics: true,
      aiQueries: 50,
      chapterUploads: true,
      basicExports: true,
      publisherSubmission: false,
      arcGeneration: false,
      marketingTools: false,
      prioritySupport: false
    },
    maxBooks: 2,
    maxAuthors: null,
    maxReaders: null,
    stripePriceIdMonthly: 'price_basic_author_monthly',
    stripePriceIdYearly: 'price_basic_author_yearly',
    active: true
  },
  {
    name: 'Professional Author',
    type: 'author',
    priceMonthly: 4900, // $49.00 in cents
    priceYearly: 49000, // $490.00 in cents (17% savings)
    features: {
      selfPublishing: true,
      communityAccess: true,
      readerMessaging: true,
      advancedAnalytics: true,
      aiQueries: 200,
      chapterUploads: true,
      advancedExports: true,
      publisherSubmission: true,
      arcGeneration: true,
      marketingTools: true,
      liveSessionHosting: true,
      reviewerManagement: true,
      prioritySupport: false
    },
    maxBooks: 10,
    maxAuthors: null,
    maxReaders: null,
    stripePriceIdMonthly: 'price_professional_author_monthly',
    stripePriceIdYearly: 'price_professional_author_yearly',
    active: true
  },
  {
    name: 'Enterprise Author',
    type: 'author',
    priceMonthly: 9900, // $99.00 in cents
    priceYearly: 99000, // $990.00 in cents (17% savings)
    features: {
      selfPublishing: true,
      communityAccess: true,
      readerMessaging: true,
      premiumAnalytics: true,
      aiQueries: -1, // unlimited
      chapterUploads: true,
      allExports: true,
      publisherSubmission: true,
      arcGeneration: true,
      advancedMarketingTools: true,
      liveSessionHosting: true,
      reviewerManagement: true,
      whiteLabelPortal: true,
      multiAuthorManagement: true,
      apiAccess: true,
      prioritySupport: true,
      customBranding: true
    },
    maxBooks: -1, // unlimited
    maxAuthors: null,
    maxReaders: null,
    stripePriceIdMonthly: 'price_enterprise_author_monthly',
    stripePriceIdYearly: 'price_enterprise_author_yearly',
    active: true
  },

  // Publisher Plans
  {
    name: 'Independent Publisher',
    type: 'publisher',
    priceMonthly: 19900, // $199.00 in cents
    priceYearly: 199000, // $1,990.00 in cents (17% savings)
    features: {
      authorManagement: true,
      submissionReview: true,
      ndaManagement: true,
      revenueSharing: true,
      publisherAnalytics: true,
      communityModeration: true,
      bulkContentManagement: true,
      basicAutomation: true,
      prioritySupport: false
    },
    maxBooks: -1, // unlimited
    maxAuthors: 25,
    maxReaders: -1, // unlimited
    stripePriceIdMonthly: 'price_independent_publisher_monthly',
    stripePriceIdYearly: 'price_independent_publisher_yearly',
    active: true
  },
  {
    name: 'Professional Publisher',
    type: 'publisher',
    priceMonthly: 49900, // $499.00 in cents
    priceYearly: 499000, // $4,990.00 in cents (17% savings)
    features: {
      authorManagement: true,
      submissionReview: true,
      ndaManagement: true,
      revenueSharing: true,
      advancedAnalytics: true,
      communityModeration: true,
      bulkContentManagement: true,
      aiManuscriptEvaluation: true,
      automatedRightsManagement: true,
      internationalDistribution: true,
      customReviewerNetworks: true,
      whiteLabelOptions: true,
      prioritySupport: true
    },
    maxBooks: -1, // unlimited
    maxAuthors: 100,
    maxReaders: -1, // unlimited
    stripePriceIdMonthly: 'price_professional_publisher_monthly',
    stripePriceIdYearly: 'price_professional_publisher_yearly',
    active: true
  },
  {
    name: 'Enterprise Publisher',
    type: 'publisher',
    priceMonthly: 99900, // $999.00 in cents
    priceYearly: 999000, // $9,990.00 in cents (17% savings)
    features: {
      authorManagement: true,
      submissionReview: true,
      ndaManagement: true,
      revenueSharing: true,
      enterpriseAnalytics: true,
      communityModeration: true,
      bulkContentManagement: true,
      aiManuscriptEvaluation: true,
      automatedRightsManagement: true,
      internationalDistribution: true,
      customReviewerNetworks: true,
      fullWhiteLabel: true,
      customPlatformIntegration: true,
      dedicatedInfrastructure: true,
      dedicatedSupport: true,
      customContractTemplates: true,
      advancedReporting: true
    },
    maxBooks: -1, // unlimited
    maxAuthors: -1, // unlimited
    maxReaders: -1, // unlimited
    stripePriceIdMonthly: 'price_enterprise_publisher_monthly',
    stripePriceIdYearly: 'price_enterprise_publisher_yearly',
    active: true
  }
];

async function setupSubscriptionPlans() {
  try {
    console.log('Setting up subscription plans...');
    
    for (const plan of plans) {
      console.log(`Creating plan: ${plan.name} (${plan.type})`);
      
      await db
        .insert(subscriptionPlans)
        .values(plan)
        .onConflictDoNothing();
    }
    
    console.log('✅ Subscription plans setup completed successfully!');
    console.log('\nPlans created:');
    console.log('📖 Reader Plans: Free Reader, Premium Reader ($9/month)');
    console.log('✍️ Author Plans: Basic ($19/month), Professional ($49/month), Enterprise ($99/month)');
    console.log('🏢 Publisher Plans: Independent ($199/month), Professional ($499/month), Enterprise ($999/month)');
    console.log('\nNote: Stripe price IDs are placeholders and need to be updated with actual Stripe product IDs');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up subscription plans:', error);
    process.exit(1);
  }
}

setupSubscriptionPlans();