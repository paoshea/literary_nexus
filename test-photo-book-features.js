// Photo Book Features Comprehensive Test
const axios = require('axios').default;

const BASE_URL = 'http://localhost:5000';

async function testPhotoBookFeatures() {
  console.log('Testing Photo Story Book Features...\n');
  
  const routes = [
    { path: '/photo-story-creation', name: 'Create Photo Story' },
    { path: '/photo-collaboration', name: 'Collaborative Stories' },
    { path: '/group-collections', name: 'Group Collections' },
    { path: '/multimedia-templates', name: 'Story Templates' },
    { path: '/photo-story-gallery', name: 'Story Gallery' },
    { path: '/multimedia-tools', name: 'Editing Tools' },
    { path: '/photo-books', name: 'Photo Books Main' }
  ];

  const results = [];

  for (const route of routes) {
    try {
      const response = await axios.get(`${BASE_URL}${route.path}`, {
        timeout: 5000,
        validateStatus: (status) => status < 500 // Accept redirects and client errors
      });
      
      const status = response.status;
      const isHTML = response.headers['content-type']?.includes('text/html');
      
      results.push({
        route: route.path,
        name: route.name,
        status,
        working: status === 200 && isHTML,
        contentType: response.headers['content-type']
      });
      
      console.log(`✓ ${route.name} (${route.path}): ${status} - ${status === 200 ? 'WORKING' : 'NEEDS ATTENTION'}`);
    } catch (error) {
      results.push({
        route: route.path,
        name: route.name,
        status: error.response?.status || 'ERROR',
        working: false,
        error: error.message
      });
      
      console.log(`✗ ${route.name} (${route.path}): ${error.response?.status || 'ERROR'} - ${error.message}`);
    }
  }

  console.log('\n=== Summary ===');
  const working = results.filter(r => r.working).length;
  const total = results.length;
  console.log(`Working Routes: ${working}/${total}`);
  
  if (working === total) {
    console.log('🎉 All Photo Story Book features are functional!');
  } else {
    console.log('⚠️  Some features need attention:');
    results.filter(r => !r.working).forEach(r => {
      console.log(`   - ${r.name}: ${r.status}`);
    });
  }
  
  return results;
}

// Run the test
testPhotoBookFeatures().catch(console.error);