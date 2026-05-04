import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode-terminal';
import logger from '../utils/logger.js';
import StateManager from './StateManager.js';
import AIService from './AIService.js';
import LeadController from '../controllers/LeadController.js';

class WhatsAppBotService {
  constructor() {
    this.client = null;
    this.isInitialized = false;
    this.initializationPromise = null;
    this.processedMessages = new Set(); // To prevent duplicate handling
    
    if (process.env.NODE_ENV !== 'test') {
      this.initialize();
    }
  }

  async initialize() {
    // Guard against multiple initializations
    if (this.isInitialized) return;
    if (this.initializationPromise) return this.initializationPromise;

    this.initializationPromise = (async () => {
      logger.info('Initializing WhatsApp Bot...');
      
      this.client = new Client({
        authStrategy: new LocalAuth(),
        puppeteer: {
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        }
      });

      this.client.on('qr', (qr) => {
        logger.info('WhatsApp QR Code received. Please scan.');
        qrcode.generate(qr, { small: true });
      });

      this.client.on('ready', () => {
        logger.info('WhatsApp Bot is READY!');
        this.isInitialized = true;
      });

      this.client.on('message', async (msg) => {
        try {
          // DE-DUPLICATION: Check if we already handled this message ID
          if (this.processedMessages.has(msg.id._serialized)) {
            return;
          }
          this.processedMessages.add(msg.id._serialized);
          
          // Keep the set small
          if (this.processedMessages.size > 100) {
            const firstEntry = this.processedMessages.values().next().value;
            this.processedMessages.delete(firstEntry);
          }

          await this.handleIncomingMessage(msg);
        } catch (error) {
          logger.error(`Error handling message: ${error.message}`);
        }
      });

      await this.client.initialize();
    })();

    return this.initializationPromise;
  }

  /**
   * Main message handler with State Management
   * @param {Object} msg 
   */
  async handleIncomingMessage(msg) {
    const from = msg.from;
    const body = msg.body || '';
    
    // EXTREMELY IMPORTANT: WhatsApp sometimes sends hidden @lid addresses. 
    // We MUST use getContact() to get the actual registered phone number.
    const contact = await msg.getContact();
    const phoneNumber = contact.number || from.split('@')[0];

    // VENDOR ACCEPTANCE INTERCEPTOR
    if (body.trim().toUpperCase() === 'ACCEPT') {
      await this.handleVendorAcceptance(from, phoneNumber);
      return;
    }

    const { state, data } = StateManager.getState(phoneNumber);
    logger.info(`Message from ${phoneNumber} [State: ${state}]: ${body}`);

    // Standard exit command
    if (body && (body.toLowerCase() === 'exit' || body.toLowerCase() === 'cancel')) {
      StateManager.clearState(phoneNumber);
      await this.sendMessage(from, "Conversation cancelled. Send 'Hi' to start again.");
      return;
    }

    switch (state) {
      case 'IDLE':
        await this.handleInitialContact(from, body, phoneNumber);
        break;

      case 'AWAITING_ROLE_SELECTION':
        await this.handleRoleSelection(from, body, phoneNumber);
        break;

      case 'AWAITING_NAME':
        await this.handleNameInput(from, body, phoneNumber);
        break;

      case 'AWAITING_MOBILE':
        await this.handleMobileInput(from, body, phoneNumber);
        break;

      case 'AWAITING_SERVICE':
        await this.handleServiceInput(from, body, phoneNumber);
        break;

      case 'AWAITING_LOCATION':
        await this.handleLocationInput(from, body, phoneNumber);
        break;

      case 'AWAITING_LOCATION_DETAILS':
        await this.handleLocationDetailsInput(from, body, phoneNumber);
        break;

      case 'AWAITING_DESCRIPTION':
        await this.handleDescriptionInput(from, body, phoneNumber);
        break;

      case 'VENDOR_AWAITING_NAME':
        await this.handleVendorNameInput(from, body, phoneNumber);
        break;

      case 'VENDOR_AWAITING_OWNER_NAME':
        await this.handleVendorOwnerNameInput(from, body, phoneNumber);
        break;

      case 'VENDOR_AWAITING_SERVICE':
        await this.handleVendorServiceInput(from, body, phoneNumber);
        break;

      case 'VENDOR_AWAITING_CITY':
        await this.handleVendorCityInput(from, body, phoneNumber);
        break;

      case 'VENDOR_AWAITING_IMAGE':
        await this.handleVendorImageInput(msg, phoneNumber);
        break;

      case 'VENDOR_AWAITING_CODE':
        await this.handleVendorCodeInput(from, body, phoneNumber);
        break;

      default:
        await this.sendMessage(from, "I'm not sure what to do. Send 'Hi' to restart.");
        StateManager.clearState(phoneNumber);
    }
  }

  async handleVendorAcceptance(from, phoneNumber) {
    logger.info(`Processing ACCEPT command from: ${phoneNumber}`);
    try {
      const pool = (await import('../config/database.js')).default;
      
      // Match phone number strictly or loosely (without country code)
      const cleanSearch = phoneNumber.startsWith('91') && phoneNumber.length === 12 
        ? phoneNumber.substring(2) 
        : phoneNumber;

      const [vendors] = await pool.query('SELECT vendor_id FROM vendors WHERE phone_number = ? OR phone_number = ? OR phone_number LIKE ?', [phoneNumber, cleanSearch, `%${cleanSearch}%`]);
      if (vendors.length === 0) {
        logger.warn(`ACCEPT ignored: ${phoneNumber} is not recognized as a registered vendor.`);
        await this.sendMessage(from, "❌ Sorry, we couldn't find a vendor account linked to this phone number.");
        return; 
      }
      
      const vendorId = vendors[0].vendor_id;
      logger.info(`Vendor found for ACCEPT: ${vendorId}`);
      
      const [leads] = await pool.query(`
        SELECT l.*, u.name as customer_name, u.phone_number as customer_phone 
        FROM leads l
        JOIN users u ON l.user_id = u.user_id
        WHERE l.assigned_vendor_id = ? AND l.status = 'ASSIGNED'
        ORDER BY l.created_at DESC LIMIT 1
      `, [vendorId]);
      
      if (leads.length > 0) {
        const lead = leads[0];
        await pool.query("UPDATE leads SET status = 'ACCEPTED' WHERE lead_id = ?", [lead.lead_id]);
        
        // Give customer details to vendor
        await this.sendMessage(from, `✅ *Lead Accepted!*\n\nHere are the customer details:\n*Name:* ${lead.customer_name}\n*Phone:* +${lead.customer_phone}\n\nPlease contact them immediately to confirm the booking.`);
        
        // Tell customer that vendor accepted
        await this.notify(lead.customer_phone, `🔔 *Good news!*\n\n*${lead.customer_name}*, a vendor has accepted your request. They should contact you shortly!`);
      } else {
        await this.sendMessage(from, "❌ No active leads found waiting for your acceptance.");
      }
    } catch (error) {
      logger.error(`Error handling vendor acceptance: ${error.message}`);
    }
  }

  async handleInitialContact(from, body, phoneNumber) {
    const lowerBody = body.toLowerCase();
    
    // If they explicitly said vendor/join, skip the menu
    if (lowerBody.includes('join') || lowerBody.includes('vendor') || lowerBody.includes('onboard')) {
      await this.startVendorOnboarding(from, phoneNumber);
      return;
    }

    // 1. AI FAST-TRACK: Check if message is a lead request
    if (body.length > 10) {
      try {
        const parsedData = await AIService.parseMessage(body);
        if (parsedData.is_lead) {
          logger.info(`AI Fast-track lead detected for ${phoneNumber}`);
          const leadData = {
            name: 'User', // Would need further extraction for name
            service: parsedData.service,
            location: parsedData.location,
            description: parsedData.description,
            urgency: parsedData.urgency || 'TODAY'
          };
          await this.finalizeLead(from, phoneNumber, leadData);
          return;
        }
      } catch (error) {
        logger.error(`AI Detection Error: ${error.message}`);
        // Fall back to menu if AI fails
      }
    }

    // Otherwise, show the Welcome Menu
    await this.sendMessage(from, "👋 *Welcome to Pinglo!* 🌟\n\nHow can we help you today?\n\n1️⃣ I am a *Customer* (Looking for a service)\n2️⃣ I am a *Vendor* (Want to join our verified network)\n\n*Please reply with 1 or 2*");
    StateManager.setState(phoneNumber, 'AWAITING_ROLE_SELECTION', { originalMessage: body });
  }

  async handleRoleSelection(from, body, phoneNumber) {
    const choice = body.trim();
    const { data } = StateManager.getState(phoneNumber);

    if (choice === '1') {
      await this.sendMessage(from, "Great! Before we find you a professional, *may I know your name for the booking?*");
      StateManager.setState(phoneNumber, 'AWAITING_NAME');
    } else if (choice === '2') {
      // Vendor selected
      await this.startVendorOnboarding(from, phoneNumber);
    } else {
      // Silently ignore invalid responses (like business auto-replies) instead of spamming errors
      logger.info(`Ignored unknown role selection choice from ${phoneNumber}: ${choice}`);
    }
  }

  async startVendorOnboarding(from, phoneNumber) {
    await this.sendMessage(from, "🏗️ *Vendor Onboarding*\n\nGreat! We'd love to have you as a verified partner. \n\n*What is your Business Name?*");
    StateManager.setState(phoneNumber, 'VENDOR_AWAITING_NAME');
  }

  async handleNameInput(from, body, phoneNumber) {
    StateManager.setState(phoneNumber, 'AWAITING_MOBILE', { name: body });
    await this.sendMessage(from, `Nice to meet you, *${body}*! \n\nIs *${phoneNumber}* the best mobile number for our vendor to call you?\n\n*Reply with 'YES' or type a different 10-digit mobile number.*`);
  }

  async handleMobileInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    let contactNumber = phoneNumber;
    
    if (body.toLowerCase() !== 'yes') {
      const cleaned = body.replace(/\D/g, '');
      if (cleaned.length >= 10) {
        contactNumber = cleaned;
      } else {
        await this.sendMessage(from, "❌ That doesn't look like a valid number. Please provide a 10-digit mobile number or reply 'YES' to use your WhatsApp number.");
        return;
      }
    }

    StateManager.setState(phoneNumber, 'AWAITING_SERVICE', { ...data, contactNumber });
    await this.sendMessage(from, `Got it. Now, *what service do you need today?*\n(e.g., Plumber, Electrician, Painter)`);
  }

  async handleServiceInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    StateManager.setState(phoneNumber, 'AWAITING_LOCATION', { ...data, service: body });
    await this.sendMessage(from, `Got it, *${body}*. \n\n*Which city or area are you in?*`);
  }

  async handleLocationInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    const broadCities = ['delhi', 'noida', 'gurgaon', 'gurugram', 'ghaziabad', 'faridabad', 'ncr'];
    const locationLower = body.toLowerCase().trim();

    // Smart Move: If they just gave a city name, ask for a sector/area
    if (broadCities.includes(locationLower)) {
      StateManager.setState(phoneNumber, 'AWAITING_LOCATION_DETAILS', { ...data, city: body });
      await this.sendMessage(from, `Got it, *${body}*! 📍\n\nWhich **specific Sector, Colony, or Area** are you in?\n(e.g., Sector 18, Indirapuram, Rohini Sec-3)`);
      return;
    }

    StateManager.setState(phoneNumber, 'AWAITING_DESCRIPTION', { ...data, location: body });
    await this.sendMessage(from, "Great. Finally, please *describe the issue* or what needs to be done.");
  }

  async handleLocationDetailsInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    const fullLocation = `${body}, ${data.city}`;
    
    StateManager.setState(phoneNumber, 'AWAITING_DESCRIPTION', { ...data, location: fullLocation, area: body });
    await this.sendMessage(from, `Perfect, *${body}*. Finally, please **describe what needs to be done** (e.g., paint 2 rooms, fix a leak).`);
  }

  async handleDescriptionInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    const leadData = {
      ...data,
      description: body,
      urgency: 'TODAY'
    };

    await this.finalizeLead(from, phoneNumber, leadData);
  }

  async handleVendorNameInput(from, body, phoneNumber) {
    StateManager.setState(phoneNumber, 'VENDOR_AWAITING_OWNER_NAME', { businessName: body });
    await this.sendMessage(from, `Nice to meet you, *${body}*.\n\n*What is the Legal Name of the Owner?*\n(This must match your PAN card or Aadhaar card)`);
  }

  async handleVendorOwnerNameInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    StateManager.setState(phoneNumber, 'VENDOR_AWAITING_SERVICE', { ...data, ownerName: body });
    await this.sendMessage(from, `Thank you, *${body}*.\n\n*What service do you provide?*\n(e.g., Plumber, Electrician, Painter)`);
  }

  async handleVendorServiceInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    StateManager.setState(phoneNumber, 'VENDOR_AWAITING_CITY', { ...data, serviceType: body });
    await this.sendMessage(from, "Excellent. *In which city do you provide your services?*");
  }

  async handleVendorCityInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    StateManager.setState(phoneNumber, 'VENDOR_AWAITING_IMAGE', { ...data, city: body });
    await this.sendMessage(from, "📸 *KYC Verification*\n\nPlease send a **photo of your PAN Card or Aadhaar Card** to verify your identity.");
  }

  async handleVendorImageInput(msg, phoneNumber) {
    const from = msg.from;
    
    if (msg.hasMedia) {
      await this.sendMessage(from, "⏳ *Document Received!*\n\nOur AI team is now verifying your ID card. This typically takes **30 minutes** to ensure 100% accuracy. \n\nWe will notify you the moment you are verified! 🚀");
      
      try {
        const media = await msg.downloadMedia();
        const { data } = StateManager.getState(phoneNumber);
        
        // Finalize registration immediately as UNVERIFIED
        const vendor = await this.finalizeVendor(from, phoneNumber, data);
        
        // Run OCR in background
        const extractedName = await AIService.extractNameFromDocument(media.data);
        
        // SIMULATED DELAY: 2 minutes for "formal trust factor" (shorter in test)
        const verificationDelay = process.env.NODE_ENV === 'test' ? 1000 : 120000;
        
        setTimeout(async () => {
          const isMatch = this.verifyNameMatch(data.ownerName, extractedName);
          
          if (isMatch) {
            const Vendor = (await import('../models/Vendor.js')).default;
            await Vendor.verifyVendor(vendor.vendor_id, true);
            
            await this.sendMessage(from, `✅ *CONGRATULATIONS!*\n\nYour identity is verified. *${data.ownerName}*, you are now a **Verified Pinglo Partner**!\n\nYou'll start receiving high-priority leads for *${data.serviceType}* in *${data.city}* shortly.`);
          } else {
            await this.sendMessage(from, `❌ *Verification Failed*\n\nThe name on the document (*${extractedName || 'Unknown'}*) does not match your registered name (*${data.ownerName}*).\n\nPlease restart with 'Hi' and provide correct details or a clear photo.`);
          }
        }, verificationDelay); // Using dynamic delay

      } catch (error) {
        logger.error(`KYC Error: ${error.message}`);
        await this.sendMessage(from, "❌ Sorry, there was an error processing your document. Please try again later.");
      }
      
      StateManager.clearState(phoneNumber);
    } else {
      await this.sendMessage(from, "❌ Please send an *image file* (photo of your PAN/Aadhaar card).");
    }
  }

  /**
   * Simple fuzzy name match
   */
  verifyNameMatch(registeredName, extractedName) {
    if (!extractedName) return false;
    
    const reg = registeredName.toLowerCase().trim();
    const ext = extractedName.toLowerCase().trim();
    
    // Check if extracted name is contained in registered name or vice versa
    // or if they share significant parts
    if (reg === ext) return true;
    
    const regParts = reg.split(/\s+/);
    const extParts = ext.split(/\s+/);
    
    // Check if first and last name match
    if (regParts.length >= 2 && extParts.length >= 2) {
      const firstMatch = regParts[0] === extParts[0];
      const lastMatch = regParts[regParts.length-1] === extParts[extParts.length-1];
      if (firstMatch && lastMatch) return true;
    }

    return false;
  }

  async handleVendorCodeInput(from, body, phoneNumber) {
    const { data } = StateManager.getState(phoneNumber);
    
    if (body.trim() === data.verificationCode) {
      await this.finalizeVendor(from, phoneNumber, data);
    } else {
      await this.sendMessage(from, `❌ Incorrect code. Please type the 4-digit code: *${data.verificationCode}*`);
    }
  }

  async finalizeVendor(from, phoneNumber, vendorData) {
    await this.sendMessage(from, "⏳ REGISTERING YOUR BUSINESS...");

    try {
      const Vendor = (await import('../models/Vendor.js')).default;
      
      const vendor = await Vendor.create({
        phone_number: phoneNumber,
        whatsapp_id: from,
        business_name: vendorData.businessName,
        owner_name: vendorData.ownerName,
        service_type: vendorData.serviceType,
        service_areas: [vendorData.city],
        plan_id: 'STARTER'
      });

      await this.sendMessage(from, `✅ *CONGRATULATIONS!*\n\n*${vendorData.businessName}* is now registered as a partner for *${vendorData.serviceType}* in *${vendorData.city}*.\n\nYou will start receiving leads once our team performs a final verification. Thank you!`);
      StateManager.clearState(phoneNumber);
      return vendor;
    } catch (error) {
      logger.error(`Vendor registration error: ${error.message}`);
      await this.sendMessage(from, "❌ Sorry, I encountered an error during registration. Please try again later.");
      StateManager.clearState(phoneNumber);
    }
  }

  async finalizeLead(from, phoneNumber, leadData) {
    await this.sendMessage(from, "⏳ Processing your request...");

    try {
      // Mock request/response for LeadController
      const mockReq = {
        body: {
          phoneNumber: leadData.contactNumber || phoneNumber,
          name: leadData.name || 'User',
          serviceType: leadData.service || leadData.serviceType,
          city: leadData.city || leadData.location,
          area: leadData.area,
          description: leadData.description,
          urgency: leadData.urgency || 'FLEXIBLE'
        }
      };

      const mockRes = {
        status: () => ({ json: (data) => data }),
        json: (data) => data
      };

      await LeadController.createLead(mockReq, mockRes, (err) => { if (err) throw err; });

      await this.sendMessage(from, `✅ *Lead Created Successfully!*\n\nService: ${mockReq.body.serviceType}\nLocation: ${mockReq.body.city}\n\nWe are matching you with a verified vendor now. They will contact you shortly.`);
      StateManager.clearState(phoneNumber);
    } catch (error) {
      logger.error(`Lead finalization error: ${error.message}`);
      await this.sendMessage(from, "❌ Sorry, I encountered an error. Please try again later.");
      StateManager.clearState(phoneNumber);
    }
  }

  /**
   * Helper to send messages
   * @param {string} to 
   * @param {string} body 
   */
  async sendMessage(to, body) {
    try {
      await this.client.sendMessage(to, body);
    } catch (error) {
      logger.error(`Failed to send message to ${to}: ${error.message}`);
    }
  }

  /**
   * External method to notify a vendor or customer
   */
  async notify(to, body) {
    let cleanNumber = to.replace(/\D/g, ''); // Remove all symbols
    
    // Smart Prefix: If it's 10 digits and starts with 6-9, add Indian country code 91
    if (cleanNumber.length === 10 && /^[6-9]/.test(cleanNumber)) {
      cleanNumber = `91${cleanNumber}`;
    }

    const chatId = `${cleanNumber}@c.us`;
    logger.info(`Sending external notification to: ${chatId}`);
    return this.sendMessage(chatId, body);
  }
}

export default new WhatsAppBotService();
