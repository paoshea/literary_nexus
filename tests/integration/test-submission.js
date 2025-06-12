import http from 'http';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const jsonBody = JSON.parse(body);
          resolve({ status: res.statusCode, data: jsonBody });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testSubmissionWorkflow() {
  console.log('Testing Submission Workflow Endpoints...\n');

  try {
    // Test 1: Get book before submission
    console.log('1. Getting book details before submission...');
    const bookResponse = await makeRequest('GET', '/api/books/1');
    console.log(`Status: ${bookResponse.status}`);
    console.log(`Book status: ${bookResponse.data?.status || 'N/A'}\n`);

    // Test 2: Submit book for review (simulating author)
    console.log('2. Submitting book for review...');
    const submitResponse = await makeRequest('POST', '/api/books/1/submit');
    console.log(`Status: ${submitResponse.status}`);
    if (submitResponse.data?.message) {
      console.log(`Message: ${submitResponse.data.message}`);
    } else {
      console.log(`New status: ${submitResponse.data?.status || 'N/A'}`);
    }
    console.log('');

    // Test 3: Get submission history
    console.log('3. Getting submission history...');
    const historyResponse = await makeRequest('GET', '/api/books/1/submission-history');
    console.log(`Status: ${historyResponse.status}`);
    console.log(`History entries: ${Array.isArray(historyResponse.data) ? historyResponse.data.length : 'N/A'}\n`);

    // Test 4: Get submissions for review (simulating publisher)
    console.log('4. Getting submissions for review...');
    const submissionsResponse = await makeRequest('GET', '/api/submissions?organizationId=3');
    console.log(`Status: ${submissionsResponse.status}`);
    console.log(`Pending submissions: ${Array.isArray(submissionsResponse.data) ? submissionsResponse.data.length : 'N/A'}\n`);

    // Test 5: Review book (simulating publisher approval)
    console.log('5. Reviewing book (approving)...');
    const reviewResponse = await makeRequest('POST', '/api/books/1/review', {
      status: 'approved',
      comments: 'Great work! Ready for publication.'
    });
    console.log(`Status: ${reviewResponse.status}`);
    if (reviewResponse.data?.message) {
      console.log(`Message: ${reviewResponse.data.message}`);
    } else {
      console.log(`New status: ${reviewResponse.data?.status || 'N/A'}`);
    }
    console.log('');

    // Test 6: Publish book
    console.log('6. Publishing book...');
    const publishResponse = await makeRequest('POST', '/api/books/1/review', {
      status: 'published'
    });
    console.log(`Status: ${publishResponse.status}`);
    if (publishResponse.data?.message) {
      console.log(`Message: ${publishResponse.data.message}`);
    } else {
      console.log(`Final status: ${publishResponse.data?.status || 'N/A'}`);
    }

  } catch (error) {
    console.error('Test failed:', error.message);
  }
}

testSubmissionWorkflow();