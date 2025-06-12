/**
 * Navigation Audit Test
 * Tests all navigation links to ensure they work correctly
 */

const http = require('http');

// Extract all navigation links from the improved-navigation.tsx file
const navigationLinks = [
  // Writing section
  '/create-book',
  '/quote-book',
  '/ai-assistant',
  '/book-editor',
  
  // Reading section
  '/books',
  '/book-clubs',
  '/reading-analytics',
  
  // Community section
  '/community-forum',
  '/collaboration',
  '/collaboration-sessions',
  
  // Analytics section
  '/analytics',
  '/usage',
  '/reading-analytics',
  
  // Publishing section
  '/self-publishing',
  '/marketplace',
  '/publishing-dashboard'
];

async function testNavigationLink(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: 'GET',
      headers: {
        'User-Agent': 'Navigation-Audit-Test'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const isSuccess = res.statusCode === 200;
        const hasErrorMessage = data.includes('Oops! Page not found') || 
                               data.includes('404') || 
                               data.includes('Not Found') ||
                               data.includes('error') ||
                               data.includes('Error');
        
        resolve({
          path,
          statusCode: res.statusCode,
          success: isSuccess && !hasErrorMessage,
          hasContent: data.length > 1000, // Basic check for actual content
          error: hasErrorMessage
        });
      });
    });

    req.on('error', (err) => {
      resolve({
        path,
        statusCode: 0,
        success: false,
        hasContent: false,
        error: true,
        errorMessage: err.message
      });
    });

    req.setTimeout(5000, () => {
      req.destroy();
      resolve({
        path,
        statusCode: 0,
        success: false,
        hasContent: false,
        error: true,
        errorMessage: 'Timeout'
      });
    });

    req.end();
  });
}

async function runNavigationAudit() {
  console.log('🔍 Starting Navigation Audit...\n');
  
  const results = [];
  
  for (const link of navigationLinks) {
    console.log(`Testing: ${link}`);
    const result = await testNavigationLink(link);
    results.push(result);
    
    if (result.success) {
      console.log(`✅ ${link} - Working`);
    } else {
      console.log(`❌ ${link} - Status: ${result.statusCode}, Error: ${result.error}`);
    }
  }
  
  console.log('\n📊 Navigation Audit Summary:');
  console.log('============================');
  
  const working = results.filter(r => r.success);
  const broken = results.filter(r => !r.success);
  
  console.log(`✅ Working links: ${working.length}/${results.length}`);
  console.log(`❌ Broken links: ${broken.length}/${results.length}`);
  
  if (broken.length > 0) {
    console.log('\n🔧 Links that need fixing:');
    broken.forEach(link => {
      console.log(`  - ${link.path} (Status: ${link.statusCode})`);
    });
  }
  
  return { working, broken, total: results.length };
}

runNavigationAudit().catch(console.error);