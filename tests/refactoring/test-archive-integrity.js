/**
 * Archive Integrity Test Suite
 * Validates that archiving redundant files doesn't break functionality
 */

import fs from 'fs';
import path from 'path';

// Files to be archived in Phase 1
const ARCHIVE_TARGETS = {
  pages: [
    'photo-story-creation.tsx',
    'journal-library-broken.tsx', 
    'author-dashboard-broken.tsx',
    'ai-assistant-broken.tsx'
  ],
  components: [
    'unified-navigation-broken.tsx'
  ]
};

// Active files that must remain functional  
const PROTECTED_FILES = [
  './client/src/App.tsx',
  './client/src/pages/photo-story-creation-new.tsx',
  './client/src/pages/journal-library-new.tsx',
  './client/src/pages/author-books.tsx'
];

// Critical imports to verify
const CRITICAL_IMPORTS = [
  'photo-story-creation-new.tsx',
  'journal-library-new.tsx', 
  'author-books.tsx',
  'collaborative-quote-book.tsx'
];

function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

function checkImportReferences(fileName) {
  const appTsxPath = './client/src/App.tsx';
  if (!fs.existsSync(appTsxPath)) {
    console.error('❌ App.tsx not found');
    return false;
  }
  
  const content = fs.readFileSync(appTsxPath, 'utf8');
  const importPattern = new RegExp(`from.*${fileName.replace('.tsx', '')}`, 'g');
  const matches = content.match(importPattern);
  
  return {
    found: !!matches,
    count: matches ? matches.length : 0,
    matches: matches || []
  };
}

function validateArchiveStructure() {
  const archivePaths = [
    './client/src/archive/pages',
    './client/src/archive/components', 
    './client/src/archive/evaluation'
  ];
  
  for (const archivePath of archivePaths) {
    if (!fs.existsSync(archivePath)) {
      console.error(`❌ Archive directory missing: ${archivePath}`);
      return false;
    }
  }
  
  console.log('✅ Archive structure validated');
  return true;
}

function testProtectedFiles() {
  console.log('\n🔒 Testing Protected Files...');
  let allPass = true;
  
  for (const file of PROTECTED_FILES) {
    if (!checkFileExists(file)) {
      console.error(`❌ Protected file missing: ${file}`);
      allPass = false;
    } else {
      console.log(`✅ Protected: ${file}`);
    }
  }
  
  return allPass;
}

function testCriticalImports() {
  console.log('\n📦 Testing Critical Imports...');
  let allPass = true;
  
  for (const importFile of CRITICAL_IMPORTS) {
    const result = checkImportReferences(importFile);
    if (!result.found) {
      console.error(`❌ Import missing for: ${importFile}`);
      allPass = false;
    } else {
      console.log(`✅ Import found: ${importFile} (${result.count} references)`);
    }
  }
  
  return allPass;
}

function runPreArchiveValidation() {
  console.log('🧪 Pre-Archive Validation Suite\n');
  
  const tests = [
    { name: 'Archive Structure', test: validateArchiveStructure },
    { name: 'Protected Files', test: testProtectedFiles },
    { name: 'Critical Imports', test: testCriticalImports }
  ];
  
  let allPass = true;
  for (const { name, test } of tests) {
    console.log(`\n🔍 Running ${name} test...`);
    const result = test();
    if (result === false) allPass = false;
  }
  
  console.log('\n📊 Pre-Archive Validation Summary:');
  console.log(allPass ? '✅ All tests passed - safe to proceed' : '❌ Tests failed - review before archiving');
  
  return allPass;
}

export {
  runPreArchiveValidation,
  checkFileExists,
  checkImportReferences,
  ARCHIVE_TARGETS,
  PROTECTED_FILES
};

// Run if this is the main module
if (import.meta.url === `file://${process.argv[1]}`) {
  runPreArchiveValidation();
}