/**
 * Test to Avoid Multiple Saves and File Duplication
 * Verifies that photo book and book creation doesn't cause duplication or multiplication of files
 * Tests both rapid button clicks and simultaneous API requests
 */

import fs from 'fs';

// Test configuration
const TEST_CONFIG = {
  baseUrl: 'http://localhost:5000',
  simultaneousRequests: 5,
  testUser: {
    email: 'author@test.com',
    password: 'password123'
  },
  timeout: 30000 // 30 seconds
};

let authCookies = '';

async function makeRequest(method, path, data = null, options = {}) {
  const requestOptions = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Cookie': authCookies,
      ...options.headers
    },
    ...options
  };

  if (data) {
    requestOptions.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(`${TEST_CONFIG.baseUrl}${path}`, requestOptions);
    const responseText = await response.text();
    
    console.log(`${method} ${path} - Status: ${response.status}`);
    
    // Capture cookies for session management
    if (response.headers.get('set-cookie')) {
      authCookies = response.headers.get('set-cookie');
    }
    
    return {
      status: response.status,
      ok: response.ok,
      data: responseText ? JSON.parse(responseText) : null,
      error: !response.ok ? responseText : null
    };
  } catch (error) {
    console.error(`Error with ${method} ${path}:`, error.message);
    return {
      status: 0,
      ok: false,
      data: null,
      error: error.message
    };
  }
}

async function authenticateUser() {
  console.log('🔐 Authenticating user...');
  
  const response = await makeRequest('POST', '/api/auth/login', TEST_CONFIG.testUser);
  
  if (!response.ok) {
    throw new Error(`Authentication failed: ${response.error || 'Unknown error'}`);
  }
  
  console.log('✅ Authentication successful');
  return response.data;
}

async function testPhotoBookCreationDuplication() {
  console.log('\n📸 Testing Photo Book Creation Duplication Prevention...');
  
  const testPhotoBookData = {
    title: `Test Photo Book ${Date.now()}`,
    description: 'Testing duplication prevention for photo books',
    isPublic: false,
    tags: ['test', 'duplication-prevention']
  };

  console.log(`Creating photo book: "${testPhotoBookData.title}"`);
  
  // Test 1: Rapid successive requests
  console.log('\n1️⃣ Testing rapid successive photo book creation requests...');
  
  const photoBookPromises = [];
  for (let i = 0; i < TEST_CONFIG.simultaneousRequests; i++) {
    photoBookPromises.push(
      makeRequest('POST', '/api/photo-books', testPhotoBookData)
        .then(result => ({ index: i, ...result }))
        .catch(error => ({ index: i, ok: false, error: error.message }))
    );
  }

  const photoBookResults = await Promise.all(photoBookPromises);
  
  // Analyze results
  let successCount = 0;
  let errorCount = 0;
  const createdIds = [];
  
  photoBookResults.forEach((result, index) => {
    console.log(`Request ${index + 1}: ${result.ok ? '✅ Success' : `❌ ${result.error || 'Failed'}`}`);
    
    if (result.ok && result.data?.id) {
      successCount++;
      createdIds.push(result.data.id);
    } else {
      errorCount++;
    }
  });

  console.log(`\n📊 Photo Book Results Summary:`);
  console.log(`- Successful creations: ${successCount}`);
  console.log(`- Failed/Rejected requests: ${errorCount}`);
  console.log(`- Created IDs: [${createdIds.join(', ')}]`);
  console.log(`- Unique IDs: ${new Set(createdIds).size}`);
  
  // Check for duplicates
  const hasDuplicates = createdIds.length !== new Set(createdIds).size;
  if (hasDuplicates) {
    console.log('⚠️ WARNING: Duplicate photo book IDs detected!');
  } else {
    console.log('✅ No duplicate photo book IDs found');
  }

  return {
    type: 'photo-book',
    successCount,
    errorCount,
    createdIds,
    hasDuplicates,
    uniqueCreations: new Set(createdIds).size
  };
}

async function testBookCreationDuplication() {
  console.log('\n📚 Testing Book Creation Duplication Prevention...');
  
  const testBookData = {
    title: `Test Book ${Date.now()}`,
    description: 'Testing duplication prevention for regular books',
    genre: 'Fiction',
    language: 'English',
    pages: 100,
    status: 'draft',
    isPublic: false,
    tags: ['test', 'duplication-prevention']
  };

  console.log(`Creating book: "${testBookData.title}"`);
  
  // Test 2: Rapid successive book creation requests
  console.log('\n2️⃣ Testing rapid successive book creation requests...');
  
  const bookPromises = [];
  for (let i = 0; i < TEST_CONFIG.simultaneousRequests; i++) {
    bookPromises.push(
      makeRequest('POST', '/api/books', testBookData)
        .then(result => ({ index: i, ...result }))
        .catch(error => ({ index: i, ok: false, error: error.message }))
    );
  }

  const bookResults = await Promise.all(bookPromises);
  
  // Analyze results
  let successCount = 0;
  let errorCount = 0;
  const createdIds = [];
  const createdISBNs = [];
  
  bookResults.forEach((result, index) => {
    console.log(`Request ${index + 1}: ${result.ok ? '✅ Success' : `❌ ${result.error || 'Failed'}`}`);
    
    if (result.ok && result.data?.id) {
      successCount++;
      createdIds.push(result.data.id);
      if (result.data.isbn) {
        createdISBNs.push(result.data.isbn);
      }
    } else {
      errorCount++;
    }
  });

  console.log(`\n📊 Book Results Summary:`);
  console.log(`- Successful creations: ${successCount}`);
  console.log(`- Failed/Rejected requests: ${errorCount}`);
  console.log(`- Created IDs: [${createdIds.join(', ')}]`);
  console.log(`- Created ISBNs: [${createdISBNs.join(', ')}]`);
  console.log(`- Unique IDs: ${new Set(createdIds).size}`);
  console.log(`- Unique ISBNs: ${new Set(createdISBNs).size}`);
  
  // Check for duplicates
  const hasIdDuplicates = createdIds.length !== new Set(createdIds).size;
  const hasISBNDuplicates = createdISBNs.length !== new Set(createdISBNs).size;
  
  if (hasIdDuplicates) {
    console.log('⚠️ WARNING: Duplicate book IDs detected!');
  } else {
    console.log('✅ No duplicate book IDs found');
  }
  
  if (hasISBNDuplicates) {
    console.log('⚠️ WARNING: Duplicate ISBNs detected!');
  } else {
    console.log('✅ No duplicate ISBNs found');
  }

  return {
    type: 'book',
    successCount,
    errorCount,
    createdIds,
    createdISBNs,
    hasIdDuplicates,
    hasISBNDuplicates,
    uniqueCreations: new Set(createdIds).size
  };
}

async function testChapterCreationDuplication(bookId) {
  console.log(`\n📖 Testing Chapter Creation for Book ID: ${bookId}...`);
  
  const testChapterData = {
    title: `Test Chapter ${Date.now()}`,
    content: 'This is test chapter content for duplication testing',
    status: 'draft'
  };

  console.log(`Creating chapter: "${testChapterData.title}"`);
  
  // Test 3: Rapid successive chapter creation requests
  console.log('\n3️⃣ Testing rapid successive chapter creation requests...');
  
  const chapterPromises = [];
  for (let i = 0; i < 3; i++) { // Use fewer requests for chapters
    chapterPromises.push(
      makeRequest('POST', `/api/books/${bookId}/chapters`, testChapterData)
        .then(result => ({ index: i, ...result }))
        .catch(error => ({ index: i, ok: false, error: error.message }))
    );
  }

  const chapterResults = await Promise.all(chapterPromises);
  
  // Analyze results
  let successCount = 0;
  let errorCount = 0;
  const createdIds = [];
  const chapterNumbers = [];
  
  chapterResults.forEach((result, index) => {
    console.log(`Request ${index + 1}: ${result.ok ? '✅ Success' : `❌ ${result.error || 'Failed'}`}`);
    
    if (result.ok && result.data?.id) {
      successCount++;
      createdIds.push(result.data.id);
      if (result.data.chapterNumber) {
        chapterNumbers.push(result.data.chapterNumber);
      }
    } else {
      errorCount++;
    }
  });

  console.log(`\n📊 Chapter Results Summary:`);
  console.log(`- Successful creations: ${successCount}`);
  console.log(`- Failed/Rejected requests: ${errorCount}`);
  console.log(`- Created IDs: [${createdIds.join(', ')}]`);
  console.log(`- Chapter Numbers: [${chapterNumbers.join(', ')}]`);
  console.log(`- Unique IDs: ${new Set(createdIds).size}`);
  console.log(`- Unique Chapter Numbers: ${new Set(chapterNumbers).size}`);
  
  // Check for duplicates
  const hasIdDuplicates = createdIds.length !== new Set(createdIds).size;
  const hasNumberDuplicates = chapterNumbers.length !== new Set(chapterNumbers).size;
  
  if (hasIdDuplicates) {
    console.log('⚠️ WARNING: Duplicate chapter IDs detected!');
  } else {
    console.log('✅ No duplicate chapter IDs found');
  }
  
  if (hasNumberDuplicates) {
    console.log('⚠️ WARNING: Duplicate chapter numbers detected!');
  } else {
    console.log('✅ No duplicate chapter numbers found');
  }

  return {
    type: 'chapter',
    bookId,
    successCount,
    errorCount,
    createdIds,
    chapterNumbers,
    hasIdDuplicates,
    hasNumberDuplicates,
    uniqueCreations: new Set(createdIds).size
  };
}

async function verifyDatabaseIntegrity() {
  console.log('\n🔍 Verifying Database Integrity...');
  
  try {
    // Get all books and photo books to check for duplicates
    const booksResponse = await makeRequest('GET', '/api/books');
    const photoBooksResponse = await makeRequest('GET', '/api/photo-books');
    
    if (booksResponse.ok && photoBooksResponse.ok) {
      const books = booksResponse.data || [];
      const photoBooks = photoBooksResponse.data || [];
      
      console.log(`📚 Total books in database: ${books.length}`);
      console.log(`📸 Total photo books in database: ${photoBooks.length}`);
      
      // Check for duplicate titles or ISBNs
      const bookTitles = books.map(book => book.title);
      const bookISBNs = books.map(book => book.isbn).filter(isbn => isbn);
      const photoBookTitles = photoBooks.map(book => book.title);
      
      const uniqueBookTitles = new Set(bookTitles);
      const uniqueBookISBNs = new Set(bookISBNs);
      const uniquePhotoBookTitles = new Set(photoBookTitles);
      
      console.log(`📊 Database Integrity Check:`);
      console.log(`- Book titles: ${bookTitles.length} total, ${uniqueBookTitles.size} unique`);
      console.log(`- Book ISBNs: ${bookISBNs.length} total, ${uniqueBookISBNs.size} unique`);
      console.log(`- Photo book titles: ${photoBookTitles.length} total, ${uniquePhotoBookTitles.size} unique`);
      
      const hasBookTitleDuplicates = bookTitles.length !== uniqueBookTitles.size;
      const hasISBNDuplicates = bookISBNs.length !== uniqueBookISBNs.size;
      const hasPhotoBookTitleDuplicates = photoBookTitles.length !== uniquePhotoBookTitles.size;
      
      return {
        totalBooks: books.length,
        totalPhotoBooks: photoBooks.length,
        hasBookTitleDuplicates,
        hasISBNDuplicates,
        hasPhotoBookTitleDuplicates,
        bookTitleDuplicates: bookTitles.length - uniqueBookTitles.size,
        isbnDuplicates: bookISBNs.length - uniqueBookISBNs.size,
        photoBookTitleDuplicates: photoBookTitles.length - uniquePhotoBookTitles.size
      };
    }
  } catch (error) {
    console.error('❌ Database integrity check failed:', error.message);
  }
  
  return null;
}

async function runComprehensiveTest() {
  console.log('🧪 Starting Comprehensive File Duplication Prevention Test...\n');
  
  try {
    // Step 1: Authenticate
    await authenticateUser();
    
    // Step 2: Test photo book creation
    const photoBookResults = await testPhotoBookCreationDuplication();
    
    // Step 3: Test book creation
    const bookResults = await testBookCreationDuplication();
    
    // Step 4: Test chapter creation (if we created at least one book)
    let chapterResults = null;
    if (bookResults.createdIds.length > 0) {
      chapterResults = await testChapterCreationDuplication(bookResults.createdIds[0]);
    }
    
    // Step 5: Verify database integrity
    const integrityResults = await verifyDatabaseIntegrity();
    
    // Step 6: Generate comprehensive report
    console.log('\n📋 COMPREHENSIVE TEST REPORT');
    console.log('='.repeat(50));
    
    console.log('\n🎯 Test Objectives:');
    console.log('- Prevent duplicate file creation from rapid button clicks');
    console.log('- Ensure unique IDs and identifiers for all entities');
    console.log('- Verify database integrity after simultaneous requests');
    
    console.log('\n📊 Test Results:');
    
    // Photo Book Results
    console.log(`\n📸 Photo Books:`);
    console.log(`  - Simultaneous requests: ${TEST_CONFIG.simultaneousRequests}`);
    console.log(`  - Successful creations: ${photoBookResults.successCount}`);
    console.log(`  - Unique creations: ${photoBookResults.uniqueCreations}`);
    console.log(`  - Duplication status: ${photoBookResults.hasDuplicates ? '❌ DUPLICATES FOUND' : '✅ NO DUPLICATES'}`);
    
    // Book Results
    console.log(`\n📚 Books:`);
    console.log(`  - Simultaneous requests: ${TEST_CONFIG.simultaneousRequests}`);
    console.log(`  - Successful creations: ${bookResults.successCount}`);
    console.log(`  - Unique creations: ${bookResults.uniqueCreations}`);
    console.log(`  - ID duplication status: ${bookResults.hasIdDuplicates ? '❌ DUPLICATES FOUND' : '✅ NO DUPLICATES'}`);
    console.log(`  - ISBN duplication status: ${bookResults.hasISBNDuplicates ? '❌ DUPLICATES FOUND' : '✅ NO DUPLICATES'}`);
    
    // Chapter Results
    if (chapterResults) {
      console.log(`\n📖 Chapters:`);
      console.log(`  - Simultaneous requests: 3`);
      console.log(`  - Successful creations: ${chapterResults.successCount}`);
      console.log(`  - Unique creations: ${chapterResults.uniqueCreations}`);
      console.log(`  - ID duplication status: ${chapterResults.hasIdDuplicates ? '❌ DUPLICATES FOUND' : '✅ NO DUPLICATES'}`);
      console.log(`  - Number duplication status: ${chapterResults.hasNumberDuplicates ? '❌ DUPLICATES FOUND' : '✅ NO DUPLICATES'}`);
    }
    
    // Database Integrity
    if (integrityResults) {
      console.log(`\n🔍 Database Integrity:`);
      console.log(`  - Total books: ${integrityResults.totalBooks}`);
      console.log(`  - Total photo books: ${integrityResults.totalPhotoBooks}`);
      console.log(`  - Book title duplicates: ${integrityResults.hasBookTitleDuplicates ? `❌ ${integrityResults.bookTitleDuplicates} found` : '✅ None'}`);
      console.log(`  - ISBN duplicates: ${integrityResults.hasISBNDuplicates ? `❌ ${integrityResults.isbnDuplicates} found` : '✅ None'}`);
      console.log(`  - Photo book title duplicates: ${integrityResults.hasPhotoBookTitleDuplicates ? `❌ ${integrityResults.photoBookTitleDuplicates} found` : '✅ None'}`);
    }
    
    // Overall Assessment
    const hasAnyDuplicates = photoBookResults.hasDuplicates || 
                           bookResults.hasIdDuplicates || 
                           bookResults.hasISBNDuplicates ||
                           (chapterResults && (chapterResults.hasIdDuplicates || chapterResults.hasNumberDuplicates)) ||
                           (integrityResults && (integrityResults.hasBookTitleDuplicates || integrityResults.hasISBNDuplicates || integrityResults.hasPhotoBookTitleDuplicates));
    
    console.log('\n🏆 OVERALL ASSESSMENT:');
    if (hasAnyDuplicates) {
      console.log('❌ DUPLICATION PREVENTION NEEDS IMPROVEMENT');
      console.log('   Some duplicate files or identifiers were created during testing.');
    } else {
      console.log('✅ DUPLICATION PREVENTION WORKING CORRECTLY');
      console.log('   No duplicate files or identifiers were created during testing.');
    }
    
    console.log('\n✅ Test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the comprehensive test
runComprehensiveTest();