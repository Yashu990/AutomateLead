import dotenv from 'dotenv';
import { OpenAI } from 'openai';

dotenv.config();

console.log('\n🔍 Detailed AI Connection Debug...\n');

try {
  console.log('1. Environment Check:');
  console.log('   OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✓ Present' : '✗ Missing');
  console.log('   OPENAI_MODEL:', process.env.OPENAI_MODEL);
  console.log('   KEY Format:', process.env.OPENAI_API_KEY?.substring(0, 20) + '...');

  console.log('\n2. Creating OpenAI Client...');
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  console.log('   ✓ Client created successfully\n');

  console.log('3. Testing API Call...');
  const message = await client.chat.completions.create({
    model: 'gpt-4',
    max_tokens: 10,
    messages: [
      {
        role: 'user',
        content: 'Hi',
      },
    ],
  });

  console.log('   ✅ SUCCESS! API Response received');
  console.log('   Response:', JSON.stringify(message, null, 2));
} catch (error) {
  console.error('\n   ❌ ERROR DETAILS:');
  console.error('   Status:', error.status);
  console.error('   Message:', error.message);
  console.error('   Type:', error.error?.type);
  console.error('   Code:', error.error?.code);

  if (error.status === 401) {
    console.error('\n   🔴 AUTHENTICATION ERROR:');
    console.error('   • API Key is invalid or expired');
    console.error('   • Please verify your OPENAI_API_KEY in .env file');
    console.error('   • You can get a new key from: https://platform.openai.com/api-keys');
  } else if (error.message.includes('Unexpected end of JSON')) {
    console.error('\n   ⚠️  API Gateway Issue');
    console.error('   • Try again in a few moments');
  }

  console.error('\nFull Error:', error);
}
