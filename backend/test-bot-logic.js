import StateManager from './src/services/StateManager.js';
import AIService from './src/services/AIService.js';
import WhatsAppBotService from './src/services/WhatsAppBotService.js';
import LeadController from './src/controllers/LeadController.js';

import logger from './src/utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * MOCK MESSAGE GENERATOR
 */
class MockMessage {
  constructor(from, body) {
    this.from = from;
    this.body = body;
  }
  async sendMessage(to, body) {
    console.log(`\n🤖 BOT RESPONSE to ${to}: \n"${body}"`);
  }
}

async function runSimulation() {
  console.log('--- STARTING BOT LOGIC SIMULATION ---');
  
  const userPhone = '917819036687@c.us';
  const phoneNumber = '917819036687';

  // Overriding sendMessage for the test
  WhatsAppBotService.sendMessage = async (to, body) => {
    console.log(`\n📩 [SENT TO ${to}]: ${body}`);
  };

  // Mock AIService.parseMessage to avoid API calls
  AIService.parseMessage = async (body) => {
    console.log(`[Mock AI] Parsing: ${body}`);
    return { is_lead: false }; // Force step-by-step for testing
  };

  // Mock LeadController.createLead to avoid DB calls
  LeadController.createLead = async (req, res, next) => {
    console.log(`[Mock DB] Lead Created for ${req.body.phoneNumber}`);
    return { success: true };
  };


  // Step 1: User says Hi
  console.log('\n👤 USER: "Hi"');
  await WhatsAppBotService.handleIncomingMessage({ from: userPhone, body: 'Hi' });

  // Step 2: User specifies Service
  console.log('\n👤 USER: "I need a Plumber"');
  await WhatsAppBotService.handleIncomingMessage({ from: userPhone, body: 'I need a Plumber' });

  // Step 3: User specifies Location
  console.log('\n👤 USER: "Jaipur"');
  await WhatsAppBotService.handleIncomingMessage({ from: userPhone, body: 'Jaipur' });

  // Step 4: User specifies Description
  console.log('\n👤 USER: "My sink is leaking"');
  await WhatsAppBotService.handleIncomingMessage({ from: userPhone, body: 'My sink is leaking' });

  console.log('\n--- SIMULATION COMPLETE ---');
  process.exit(0);
}

runSimulation();
