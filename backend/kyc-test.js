import dotenv from 'dotenv';
process.env.NODE_ENV = 'test';
dotenv.config();

import AIService from './src/services/AIService.js';
import WhatsAppBotService from './src/services/WhatsAppBotService.js';
import StateManager from './src/services/StateManager.js';
import pool from './src/config/database.js';
import logger from './src/utils/logger.js';

async function runKYCTest() {
  console.log('🚀 INITIALIZING KYC VENDOR ONBOARDING TEST...');
  
  const testPhone = '918888888888@c.us';
  const phoneNumber = '918888888888';

  // 1. Mock WhatsApp sendMessage
  const capturedMessages = [];
  WhatsAppBotService.sendMessage = async (to, body) => {
    console.log(`🤖 BOT -> ${to}: ${body.substring(0, 70)}...`);
    capturedMessages.push({ to, body });
  };

  // 2. Mock AIService OCR
  const originalOCR = AIService.extractNameFromDocument;
  AIService.extractNameFromDocument = async (base64) => {
    console.log('🔍 MOCK OCR: Extracting name...');
    return "Rahul Sharma"; // Hardcoded for success test
  };

  try {
    // START TEST 1: SUCCESSFUL KYC
    console.log('\n📝 TEST 1: Successful KYC (Exact Name Match)');
    StateManager.clearState(phoneNumber);
    
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Join" });
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Apex Plumbing" });
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Rahul Sharma" }); // Matching name
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Plumber" });
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "Jaipur" });
    
    // Send mock image
    console.log('👤 USER: [Sends PAN Card Photo]');
    await WhatsAppBotService.handleIncomingMessage({ 
      from: testPhone, 
      hasMedia: true, 
      downloadMedia: async () => ({ data: "base64encodedfakeimage" }) 
    });

    // Wait for the simulated delay (1 second in test)
    console.log('⏳ Waiting 1.5 seconds for verification result...');
    await new Promise(resolve => setTimeout(resolve, 1500));

    const lastMsg = capturedMessages[capturedMessages.length - 1]?.body || "";
    if (lastMsg.includes('CONGRATULATIONS') && lastMsg.includes('Verified Pinglo Partner')) {
      console.log('✅ Success KYC Test: SUCCESS');
    } else {
      console.log('❌ Success KYC Test: FAILED');
      console.log('Last Message was:', lastMsg);
    }

    // VERIFY DATABASE
    const [vendors] = await pool.query("SELECT * FROM vendors WHERE phone_number = ? AND verified = 1", [phoneNumber]);
    if (vendors.length > 0) {
      console.log(`✅ DB Verification Test: SUCCESS (Vendor ${vendors[0].owner_name} is verified)`);
    } else {
      console.log('❌ DB Verification Test: FAILED (Vendor not verified in DB)');
    }

    // START TEST 2: FAILED KYC
    console.log('\n📝 TEST 2: Failed KYC (Name Mismatch)');
    const failPhone = '917777777777@c.us';
    const failPhoneNumber = '917777777777';
    StateManager.clearState(failPhoneNumber);

    // Mock OCR to return a different name
    AIService.extractNameFromDocument = async (base64) => {
        return "Amit Kumar"; 
    };

    await WhatsAppBotService.handleIncomingMessage({ from: failPhone, body: "Join" });
    await WhatsAppBotService.handleIncomingMessage({ from: failPhone, body: "Amit Services" });
    await WhatsAppBotService.handleIncomingMessage({ from: failPhone, body: "Amit Sharma" }); // Different from Amit Kumar
    await WhatsAppBotService.handleIncomingMessage({ from: failPhone, body: "Electrician" });
    await WhatsAppBotService.handleIncomingMessage({ from: failPhone, body: "Delhi" });
    
    console.log('👤 USER: [Sends Aadhaar Photo]');
    await WhatsAppBotService.handleIncomingMessage({ 
      from: testPhone, // reused for simplicity in test log
      from: failPhone,
      hasMedia: true, 
      downloadMedia: async () => ({ data: "base64encodedfakeimage" }) 
    });

    console.log('⏳ Waiting 1.5 seconds for verification result...');
    await new Promise(resolve => setTimeout(resolve, 1500));

    const failMsg = capturedMessages[capturedMessages.length - 1]?.body || "";
    if (failMsg.includes('Verification Failed') && failMsg.includes('does not match')) {
      console.log('✅ Failure KYC Test: SUCCESS (Caught mismatch correctly)');
    } else {
      console.log('❌ Failure KYC Test: FAILED');
      console.log('Last Message was:', failMsg);
    }

    console.log('\n✨ KYC INTEGRATION TESTS COMPLETE! ✨');
    process.exit(0);
  } catch (error) {
    console.error('\n💥 TEST SUITE CRASHED:', error);
    process.exit(1);
  }
}

runKYCTest();
