/**
 * Navigation Audit Test for Author Dashboard
 * Tests all navigation links to ensure they work correctly
 */

async function testNavigationLink(path, description) {
  try {
    const response = await fetch(`http://localhost:5000${path}`, {
      method: 'GET',
      headers: {
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'Mozilla/5.0 (compatible; Navigation-Audit/1.0)'
      }
    });
    
    const status = response.status;
    const statusText = response.statusText;
    
    if (status === 200) {
      console.log(`✅ ${path} - ${description}: OK (${status})`);
      return { path, description, status, success: true };
    } else if (status === 404) {
      console.log(`❌ ${path} - ${description}: NOT FOUND (${status})`);
      return { path, description, status, success: false, error: 'Page not found' };
    } else {
      console.log(`⚠️  ${path} - ${description}: ${statusText} (${status})`);
      return { path, description, status, success: status < 400, warning: true };
    }
  } catch (error) {
    console.log(`💥 ${path} - ${description}: ERROR - ${error.message}`);
    return { path, description, status: 'ERROR', success: false, error: error.message };
  }
}

async function runNavigationAudit() {
  console.log('🔍 Starting Author Dashboard Navigation Audit...\n');
  
  // All navigation links from the Author Dashboard
  const navigationLinks = [
    // CREATE SECTION
    { path: '/create-book', description: 'Book Project - Traditional book publishing' },
    { path: '/photo-story-creation?template=journal', description: 'Journal - Daily reflections & entries' },
    { path: '/photo-story-creation', description: 'Photo Story - Create multimedia narratives' },
    { path: '/submissions', description: 'Self-Publishing - Publish directly to readers' },
    
    // AI WRITING TOOLS SECTION
    { path: '/ai-writing', description: 'Writing Assistant - Grammar, style & content enhancement' },
    { path: '/ai-assistant', description: 'Document Analysis - Comprehensive manuscript review' },
    { path: '/ai-assistant', description: 'Content Enhancement - AI-powered plot & character development' },
    { path: '/ai-assistant', description: 'AI Book Generator (Premium) - Generate complete books' },
    
    // ENGAGE WITH READERS SECTION
    { path: '/live-sessions', description: 'Live Sessions - Schedule reader Q&As' },
    { path: '/messages', description: 'Messages - Connect with readers' },
    
    // SUBMISSIONS & PUBLISHING SECTION
    { path: '/submissions', description: 'Submissions - Track book review status' },
    { path: '/author-books', description: 'My Books - Access all authored projects' },
    { path: '/create-book', description: 'New Book - Start a new project quickly' }
  ];

  const results = [];
  
  for (const link of navigationLinks) {
    const result = await testNavigationLink(link.path, link.description);
    results.push(result);
    
    // Small delay to avoid overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Summary report
  console.log('\n📊 NAVIGATION AUDIT SUMMARY');
  console.log('=' .repeat(50));
  
  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);
  const warnings = results.filter(r => r.warning);
  
  console.log(`✅ Working links: ${successful.length}`);
  console.log(`❌ Broken links: ${failed.length}`);
  console.log(`⚠️  Warning links: ${warnings.length}`);
  console.log(`📊 Total tested: ${results.length}`);
  
  if (failed.length > 0) {
    console.log('\n🚨 BROKEN LINKS THAT NEED FIXING:');
    failed.forEach(link => {
      console.log(`   • ${link.path} - ${link.description}`);
      console.log(`     Error: ${link.error || 'HTTP ' + link.status}`);
    });
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️  LINKS WITH WARNINGS:');
    warnings.forEach(link => {
      console.log(`   • ${link.path} - Status: ${link.status}`);
    });
  }
  
  console.log('\n✨ Navigation audit complete!');
  
  return {
    total: results.length,
    successful: successful.length,
    failed: failed.length,
    warnings: warnings.length,
    results
  };
}

// Run the audit
runNavigationAudit().catch(console.error);