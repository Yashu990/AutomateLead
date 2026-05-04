import AIService from '../services/AIService.js';
import LeadController from './LeadController.js';
import WhatsAppService from '../services/WhatsAppService.js';
import logger from '../utils/logger.js';

class WebhookController {
  /**
   * Handle incoming WhatsApp messages from Twilio
   * POST /api/webhooks/whatsapp
   */
  static async handleWhatsApp(req, res, next) {
    try {
      const { Body, From, WaId } = req.body;
      const phoneNumber = Body?.phoneNumber || From?.replace('whatsapp:', '') || WaId;

      logger.info(`Incoming WhatsApp message from ${phoneNumber}: ${Body}`);

      // 1. Check if it's a vendor response (e.g., "ACCEPT")
      if (Body?.toUpperCase() === 'ACCEPT') {
        // Handle vendor acceptance logic here
        // (For now, just acknowledge)
        await WhatsAppService.sendMessage(phoneNumber, "Thank you! We are processing your acceptance.");
        return res.status(200).send('OK');
      }

      // 2. Parse lead details using AI
      const parsedData = await AIService.parseMessage(Body);

      if (parsedData.is_lead) {
        // 3. Create lead automatically
        // Simulate LeadController.createLead signature or call it
        // For simplicity, we'll implement a subset here or call a service
        
        const mockReq = {
          body: {
            phoneNumber,
            serviceType: parsedData.service,
            city: parsedData.location,
            urgency: parsedData.urgency,
            description: parsedData.description,
            budgetMax: parsedData.budget ? parseFloat(parsedData.budget) : null
          }
        };

        const mockRes = {
          status: (code) => ({ json: (data) => data }),
          json: (data) => data
        };

        await LeadController.createLead(mockReq, mockRes, next);

        // 4. Respond to customer
        await WhatsAppService.sendMessage(
          phoneNumber, 
          `✅ *Pinglo has received your request!*\n\n` +
          `We are matching you with a verified *${parsedData.service}* in *${parsedData.location}*.\n` +
          `You'll receive an update shortly.`
        );

      } else {
        // 5. Generic response
        await WhatsAppService.sendMessage(
          phoneNumber,
          "Hi! I'm Pinglo. If you need a verified service provider, just tell me what you need (e.g., 'I need a plumber in Jaipur today')."
        );
      }

      return res.status(200).send('OK');
    } catch (error) {
      logger.error('Webhook Error:', error.message);
      // Don't call next(error) for webhooks usually to avoid Twilio retries if not critical
      return res.status(200).send('Error');
    }
  }
}

export default WebhookController;
