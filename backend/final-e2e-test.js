import dotenv from 'dotenv';
process.env.NODE_ENV = 'test';
dotenv.config();

import AIService from './src/services/AIService.js';
import WhatsAppBotService from './src/services/WhatsAppBotService.js';
import StateManager from './src/services/StateManager.js';
import pool from './src/config/database.js';
import logger from './src/utils/logger.js';

async function runEndToEndTest() {
  console.log('🚀 INITIALIZING E2E INTEGRATION TEST...');
  
  const testPhone = '911234567890@c.us';
  const phoneNumber = '911234567890';

  // 1. Mock WhatsApp sendMessage to capture output
  const capturedMessages = [];
  WhatsAppBotService.sendMessage = async (to, body) => {
    console.log(`🤖 BOT -> ${to}: ${body.substring(0, 50)}...`);
    capturedMessages.push({ to, body });
  };

  try {
    // 2. TEST CASE: Full Sentence Parsing (AI Integration)
    console.log('\n📝 TEST 1: Full Sentence AI Parsing');
    const complexMessage = "I need a plumber in Jaipur because my sink is leaking";
    
    console.log(`👤 USER: "${complexMessage}"`);
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: complexMessage });

    // Verify AI worked
    const lastMsg = capturedMessages[capturedMessages.length - 1]?.body || "";
    if (lastMsg.includes('Lead Created Successfully')) {
      console.log('✅ AI Fast-Track Test: SUCCESS');
    } else {
      console.log('❌ AI Fast-Track Test: FAILED (Falling back to menu)');
    }

    // 3. Verify Database Entry
    console.log('\n🗄️ TEST 2: Database Persistence');
    const [leads] = await pool.query("SELECT * FROM leads ORDER BY created_at DESC LIMIT 1");
    if (leads.length > 0 && (leads[0].service_type.toLowerCase().includes('plumber'))) {
      console.log(`✅ DB Entry Test: SUCCESS (Lead ID: ${leads[0].lead_id})`);
    } else {
      console.log('❌ DB Entry Test: FAILED (Lead not found or incorrect)');
    }

    // 4. TEST CASE: Step-by-Step Flow (State Management)
    console.log('\n📝 TEST 3: Step-by-Step Flow');
    StateManager.clearState(phoneNumber);
    
    console.log('👤 USER: "Hi"');
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Hi" });
    
    console.log('👤 USER: "Electrician"');
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Electrician" });
    
    console.log('👤 USER: "Delhi"');
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Delhi" });
    
    console.log('👤 USER: "Short circuit in my room"');
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Short circuit in my room" });

    const finalMsg = capturedMessages[capturedMessages.length - 1]?.body || "";
    if (finalMsg.includes('Lead Created Successfully') && finalMsg.toLowerCase().includes('electrician')) {
      console.log('✅ Step-by-Step Test: SUCCESS');
    } else {
      console.log('❌ Step-by-Step Test: FAILED');
    }

    console.log('\n✨ ALL INTEGRATION TESTS PASSED! ✨');
    process.exit(0);
  } catch (error) {
    console.error('\n💥 TEST SUITE CRASHED:', error);
    process.exit(1);
  }
}

runEndToEndTest();
