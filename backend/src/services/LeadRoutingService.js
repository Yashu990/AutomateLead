import LeadModel from '../models/Lead.js';
import VendorModel from '../models/Vendor.js';
import UserModel from '../models/User.js';
import WhatsAppService from './WhatsAppService.js';
import logger from '../utils/logger.js';

class LeadRoutingService {
  // Route lead to vendors
  static async routeLead(leadId, userId, vendors) {
    if (!vendors || vendors.length === 0) {
      logger.warn(`No vendors available for lead ${leadId}`);
      return null;
    }

    // Try to assign to top vendor
    const topVendor = vendors[0];

    try {
      await LeadModel.assignToVendor(leadId, topVendor.vendor_id);
      logger.info(`Lead ${leadId} routed to vendor ${topVendor.vendor_id}`);

      // Get lead details for notification
      const lead = await LeadModel.getById(leadId);
      const user = await UserModel.getById(userId);

      // AUTOMATION: Send WhatsApp messages
      try {
        // 1. Notify Vendor
        await WhatsAppService.notifyVendorOfLead(topVendor, lead);
        
        // 2. Notify Customer
        await WhatsAppService.notifyCustomerOfMatch(user, topVendor);
      } catch (wsError) {
        logger.error(`Notification failed but routing succeeded: ${wsError.message}`);
      }

      return {
        lead_id: leadId,
        vendor_id: topVendor.vendor_id,
        vendor_name: topVendor.business_name,
        vendor_phone: topVendor.phone_number,
        status: 'ASSIGNED',
        assigned_at: new Date()
      };
    } catch (error) {
      logger.error(`Error routing lead: ${error.message}`);
      throw error;
    }
  }


  // Handle vendor response
  static async handleVendorResponse(leadId, vendorId, accepted, responseTime) {
    try {
      if (accepted) {
        await LeadModel.updateStatus(leadId, 'COMPLETED');
        logger.info(`Lead ${leadId} accepted by vendor ${vendorId}`);
      } else {
        // Try next vendor or mark as rejected
        await LeadModel.updateStatus(leadId, 'PARTIAL');
        logger.info(`Lead ${leadId} rejected by vendor ${vendorId}`);
      }
    } catch (error) {
      logger.error(`Error handling vendor response: ${error.message}`);
      throw error;
    }
  }

  // Get assignment history
  static async getAssignmentHistory(leadId) {
    try {
      // This would query lead_assignments table
      // For now, would need to implement in database
      return [];
    } catch (error) {
      logger.error(`Error fetching assignment history: ${error.message}`);
      throw error;
    }
  }
}

export default LeadRoutingService;
