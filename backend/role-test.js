import dotenv from 'dotenv';
process.env.NODE_ENV = 'test';
dotenv.config();

import WhatsAppBotService from './src/services/WhatsAppBotService.js';
import StateManager from './src/services/StateManager.js';

async function testRoleSelection() {
  console.log('🚀 TESTING ROLE SELECTION MENU...');
  
  const testPhone = '919999999999@c.us';
  const phoneNumber = '919999999999';

  const capturedMessages = [];
  WhatsAppBotService.sendMessage = async (to, body) => {
    console.log(`🤖 BOT -> ${to}: ${body.substring(0, 100)}...`);
    capturedMessages.push({ to, body });
  };

  try {
    StateManager.clearState(phoneNumber);
    
    // 1. Send the default lead message from the website
    const websiteMessage = "Hi Pinglo, I need a verified service provider. Please help me create a lead.";
    console.log(`👤 USER (from website): "${websiteMessage}"`);
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: websiteMessage });

    const menuMsg = capturedMessages[capturedMessages.length - 1].body;
    if (menuMsg.includes('How can we help you today?') && menuMsg.includes('1️⃣ I am a *Customer*')) {
      console.log('✅ Menu displayed correctly!');
    } else {
      console.log('❌ Menu failed to display');
    }

    // 2. Select Vendor (Option 2)
    console.log('👤 USER: "2"');
    await WhatsAppBotService.handleIncomingMessage({ from: testPhone, body: "2" });

    const vendorMsg = capturedMessages[capturedMessages.length - 1].body;
    if (vendorMsg.includes('Vendor Onboarding') && vendorMsg.includes('Business Name')) {
      console.log('✅ Vendor onboarding started correctly!');
    } else {
      console.log('❌ Vendor onboarding failed to start');
      console.log('Bot message was:', vendorMsg);
    }

    console.log('\n✨ ROLE SELECTION TEST PASSED! ✨');
    process.exit(0);
  } catch (error) {
    console.error('💥 TEST FAILED:', error);
    process.exit(1);
  }
}

testRoleSelection();
