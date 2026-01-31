import { runComprehensiveSeed } from './seed-comprehensive-data';

async function main() {
  console.log('🚀 Running comprehensive database seed...\n');
  
  try {
    await runComprehensiveSeed();
    console.log('\n✅ Seeding completed successfully!');
    console.log('📊 Your database is now populated with sample data.');
    console.log('🔗 You can now log in and explore all features.');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error);
    process.exit(1);
  }
}

main();
