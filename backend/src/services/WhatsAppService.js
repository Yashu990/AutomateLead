import WhatsAppBotService from './WhatsAppBotService.js';
import logger from '../utils/logger.js';

class WhatsAppService {
  /**
   * Send a WhatsApp message
   * @param {string} to - Recipient number 
   * @param {string} body - Message content
   */
  async sendMessage(to, body) {
    try {
      await WhatsAppBotService.notify(to, body);
      return { status: 'sent', service: 'WhatsAppWeb' };
    } catch (error) {
      logger.error(`Error sending message via Bot: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send lead notification to a vendor
   * @param {Object} vendor - Vendor details
   * @param {Object} lead - Lead details
   */
  async notifyVendorOfLead(vendor, lead) {
    const body = `🚀 *New Lead from Pinglo!*\n\n` +
      `*Service:* ${lead.service_type}\n` +
      `*Location:* ${lead.area}, ${lead.city}\n` +
      `*Urgency:* ${lead.urgency}\n` +
      `*Description:* ${lead.description || 'No description provided'}\n\n` +
      `Reply with *ACCEPT* to get customer contact details.`;

    return this.sendMessage(vendor.phone_number, body);
  }

  /**
   * Notify customer that a vendor has been matched
   * @param {Object} user - User details
   * @param {Object} vendor - Vendor details
   */
  async notifyCustomerOfMatch(user, vendor) {
    const body = `✅ *Update from Pinglo!*\n\n` +
      `We've matched your request with *${vendor.business_name}*.\n` +
      `They have been notified and will contact you shortly.\n\n` +
      `Service: ${vendor.service_type}\n` +
      `Vendor Rating: ${vendor.average_rating || 'N/A'} ⭐`;

    return this.sendMessage(user.phone_number, body);
  }
}

export default new WhatsAppService();

