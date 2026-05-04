import dotenv from 'dotenv';
import AIService from './src/services/AIService.js';
import logger from './src/utils/logger.js';

// Load environment variables
dotenv.config();

console.log('\n🧪 Testing AI Service Connection...\n');

async function testAI() {
  try {
    // Test 1: Connection test
    console.log('Test 1: Testing OpenAI API Connection...');
    const isConnected = await AIService.testConnection();

    if (isConnected) {
      console.log('✅ PASSED: OpenAI API is connected\n');
    } else {
      console.log('❌ FAILED: OpenAI API connection issue\n');
      process.exit(1);
    }

    // Test 2: Enhance Lead
    console.log('Test 2: Testing Lead Enhancement...');
    const testLead = {
      description: 'Need to fix my kitchen sink.',
      service: 'Plumbing',
      location: 'New York, NY',
      budget: '$200-300',
    };

    const enhanced = await AIService.enhanceLead(testLead);
    console.log('✅ PASSED: Lead enhanced successfully');
    console.log('Enhanced text sample:', enhanced.substring(0, 100) + '...\n');

    // Test 3: Analyze Lead
    console.log('Test 3: Testing Lead Analysis...');
    const analysis = await AIService.analyzeLead(testLead);
    console.log('✅ PASSED: Lead analyzed successfully');
    console.log('Analysis:', JSON.stringify(analysis, null, 2), '\n');

    // Test 4: Summarize Lead
    console.log('Test 4: Testing Lead Summarization...');
    const summary = await AIService.summarizeLead({
      ...testLead,
      created_at: new Date().toISOString(),
    });
    console.log('✅ PASSED: Lead summarized successfully');
    console.log('Summary:', summary, '\n');

    console.log('═══════════════════════════════════════════');
    console.log('🎉 ALL AI TESTS PASSED! ');
    console.log('═══════════════════════════════════════════\n');
    console.log('📊 AI Service is fully operational!');
    console.log('Available endpoints:');
    console.log('  • GET  /api/ai/test');
    console.log('  • POST /api/ai/enhance-lead');
    console.log('  • POST /api/ai/analyze-lead');
    console.log('  • POST /api/ai/suggest-vendors');
    console.log('  • POST /api/ai/summarize-lead\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ TEST FAILED:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check your OPENAI_API_KEY in .env file');
    console.error('2. Ensure the API key is valid and has active credits');
    console.error('3. Check your internet connection');
    console.error('\nError details:', error);
    process.exit(1);
  }
}

testAI();
