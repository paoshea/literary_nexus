#!/usr/bin/env node

/**
 * Comprehensive Test Runner for BookBridge Platform
 * Systematically executes all test categories with proper error handling
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { readdir, stat } from 'fs/promises';
import { join } from 'path';

const execAsync = promisify(exec);

class ComprehensiveTestRunner {
  constructor() {
    this.testResults = {
      passed: [],
      failed: [],
      skipped: [],
      authentication: [],
      moduleErrors: []
    };
    this.baseUrl = 'http://localhost:5000';
  }

  async discoverTests() {
    const testDirs = [
      'integration',
      'duplication-prevention',
      'scripts/tests',
      '.'
    ];

    const allTests = [];
    for (const dir of testDirs) {
      try {
        const dirPath = join(process.cwd(), dir);
        const files = await readdir(dirPath);
        
        for (const file of files) {
          if (file.endsWith('.js') && (file.includes('test') || file.startsWith('test'))) {
            const filePath = join(dirPath, file);
            const stats = await stat(filePath);
            
            if (stats.isFile()) {
              allTests.push({
                name: file,
                path: filePath,
                directory: dir,
                category: this.categorizeTest(file)
              });
            }
          }
        }
      } catch (error) {
        console.log(`Directory ${dir} not found or inaccessible`);
      }
    }

    return allTests;
  }

  categorizeTest(fileName) {
    if (fileName.includes('auth') || fileName.includes('login')) return 'authentication';
    if (fileName.includes('ai') || fileName.includes('grammar')) return 'ai-features';
    if (fileName.includes('quote')) return 'quote-system';
    if (fileName.includes('duplicate') || fileName.includes('prevent')) return 'data-integrity';
    if (fileName.includes('performance')) return 'performance';
    if (fileName.includes('permission') || fileName.includes('security')) return 'security';
    if (fileName.includes('founding')) return 'membership';
    return 'general';
  }

  async runTest(test) {
    console.log(`\n🧪 Running: ${test.name} (${test.category})`);
    console.log(`📁 Path: ${test.directory}/${test.name}`);
    
    try {
      // Check if server is running
      await this.checkServerHealth();
      
      const { stdout, stderr } = await execAsync(`cd ${test.directory} && node ${test.name}`, {
        cwd: process.cwd(),
        timeout: 30000 // 30 second timeout per test
      });

      const output = stdout || stderr;
      
      // Analyze output to determine result
      if (output.includes('✓') || output.includes('✅') || output.includes('SUCCESS')) {
        this.testResults.passed.push({ ...test, output: output.substring(0, 200) });
        console.log(`✅ PASSED`);
      } else if (output.includes('❌') || output.includes('failed') || output.includes('Failed')) {
        this.testResults.failed.push({ ...test, output: output.substring(0, 200), error: stderr });
        console.log(`❌ FAILED`);
      } else {
        this.testResults.skipped.push({ ...test, output: output.substring(0, 200) });
        console.log(`⚠️  UNCLEAR RESULT`);
      }

      return { success: true, output };

    } catch (error) {
      console.log(`💥 ERROR: ${error.message.substring(0, 100)}`);

      // Categorize different types of errors
      if (error.message.includes('require is not defined') || error.message.includes('module is not defined')) {
        this.testResults.moduleErrors.push({ ...test, error: 'ES Module compatibility issue' });
      } else if (error.message.includes('401') || error.message.includes('Unauthorized') || error.message.includes('authentication')) {
        this.testResults.authentication.push({ ...test, error: 'Authentication required' });
      } else {
        this.testResults.failed.push({ ...test, error: error.message.substring(0, 200) });
      }

      return { success: false, error: error.message };
    }
  }

  async checkServerHealth() {
    try {
      const { stdout } = await execAsync(`curl -s -o /dev/null -w "%{http_code}" ${this.baseUrl}/api/health`);
      if (stdout.trim() !== '200') {
        throw new Error('Server not responding properly');
      }
    } catch (error) {
      throw new Error('Server health check failed');
    }
  }

  generateReport() {
    console.log('\n' + '='.repeat(80));
    console.log('📊 COMPREHENSIVE TEST EXECUTION REPORT');
    console.log('='.repeat(80));

    const total = this.testResults.passed.length + 
                 this.testResults.failed.length + 
                 this.testResults.skipped.length + 
                 this.testResults.authentication.length +
                 this.testResults.moduleErrors.length;

    console.log(`\n📈 SUMMARY:`);
    console.log(`   Total Tests Discovered: ${total}`);
    console.log(`   ✅ Passed: ${this.testResults.passed.length}`);
    console.log(`   ❌ Failed: ${this.testResults.failed.length}`);
    console.log(`   🔐 Authentication Issues: ${this.testResults.authentication.length}`);
    console.log(`   📦 Module Issues: ${this.testResults.moduleErrors.length}`);
    console.log(`   ⚠️  Unclear Results: ${this.testResults.skipped.length}`);

    // Success Rate
    const successRate = total > 0 ? Math.round((this.testResults.passed.length / total) * 100) : 0;
    console.log(`   📊 Success Rate: ${successRate}%`);

    if (this.testResults.passed.length > 0) {
      console.log(`\n✅ SUCCESSFUL TESTS:`);
      this.testResults.passed.forEach(test => {
        console.log(`   • ${test.name} (${test.category})`);
      });
    }

    if (this.testResults.authentication.length > 0) {
      console.log(`\n🔐 AUTHENTICATION REQUIRED:`);
      this.testResults.authentication.forEach(test => {
        console.log(`   • ${test.name} - ${test.error}`);
      });
    }

    if (this.testResults.moduleErrors.length > 0) {
      console.log(`\n📦 MODULE COMPATIBILITY ISSUES:`);
      this.testResults.moduleErrors.forEach(test => {
        console.log(`   • ${test.name} - ES Module/CommonJS mismatch`);
      });
    }

    if (this.testResults.failed.length > 0) {
      console.log(`\n❌ FAILED TESTS:`);
      this.testResults.failed.forEach(test => {
        console.log(`   • ${test.name} (${test.category})`);
        if (test.error) {
          console.log(`     Error: ${test.error.substring(0, 100)}...`);
        }
      });
    }

    console.log('\n' + '='.repeat(80));
    return {
      total,
      passed: this.testResults.passed.length,
      failed: this.testResults.failed.length,
      authRequired: this.testResults.authentication.length,
      moduleIssues: this.testResults.moduleErrors.length,
      successRate
    };
  }
}

async function main() {
  console.log('🚀 Starting Comprehensive BookBridge Test Suite');
  console.log('=' .repeat(60));
  
  const runner = new ComprehensiveTestRunner();
  
  try {
    // Discover all tests
    const tests = await runner.discoverTests();
    console.log(`📋 Discovered ${tests.length} test files`);

    // Group tests by category for organized execution
    const testsByCategory = tests.reduce((acc, test) => {
      if (!acc[test.category]) acc[test.category] = [];
      acc[test.category].push(test);
      return acc;
    }, {});

    console.log('\n📂 Test Categories:');
    Object.entries(testsByCategory).forEach(([category, categoryTests]) => {
      console.log(`   ${category}: ${categoryTests.length} tests`);
    });

    // Execute tests by category
    for (const [category, categoryTests] of Object.entries(testsByCategory)) {
      console.log(`\n📋 Testing Category: ${category.toUpperCase()}`);
      console.log('-'.repeat(50));
      
      for (const test of categoryTests) {
        await runner.runTest(test);
        // Small delay between tests to avoid overwhelming server
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // Generate final report
    const summary = runner.generateReport();

    console.log(`\n🏁 Test execution completed`);
    console.log(`📊 Overall Success Rate: ${summary.successRate}%`);

  } catch (error) {
    console.error('💥 Critical error in test execution:', error.message);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { ComprehensiveTestRunner };