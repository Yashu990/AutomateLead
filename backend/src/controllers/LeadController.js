import { v4 as uuidv4 } from 'uuid';
import Lead from '../models/Lead.js';
import User from '../models/User.js';
import QualificationService from '../services/QualificationService.js';
import VendorMatchingService from '../services/VendorMatchingService.js';
import LeadRoutingService from '../services/LeadRoutingService.js';
import logger from '../utils/logger.js';

/**
 * Lead Controller
 * Handles all lead-related API operations
 */
class LeadController {
  /**
   * Create a new lead
   * POST /api/leads/create
   */
  static async createLead(req, res, next) {
    try {
      const { phoneNumber, name, city, area, serviceType, urgency, description, budgetMin, budgetMax, gpsLat, gpsLng } = req.body;

      // Validate required fields
      if (!phoneNumber || !serviceType || !city) {
        return res.status(400).json({
          success: false,
          message: 'Required fields missing: phoneNumber, serviceType, city',
        });
      }

      logger.info(`Starting lead creation for phone: ${phoneNumber}, service: ${serviceType}`);

      // Check if user exists, if not create
      let user = await User.getByPhone(phoneNumber);
      if (!user) {
        logger.info(`Creating new user for ${phoneNumber}`);
        user = await User.create({
          userId: uuidv4(),
          phoneNumber,
          name: name || 'Guest User',
          city: city || null,
          area: area || null,
          gpsLatitude: gpsLat || null,
          gpsLongitude: gpsLng || null,
        });
        logger.info(`Created new user: ${user.user_id}`);
      } else {
        logger.info(`Found existing user: ${user.user_id}`);
        // Update user profile if new info provided
        await User.update(user.user_id, {
          name: name || user.name,
          gpsLatitude: gpsLat || user.gps_latitude,
          gpsLongitude: gpsLng || user.gps_longitude,
        });
      }

      // Create lead
      const leadId = uuidv4();
      logger.info(`Saving lead ${leadId} to database...`);
      const lead = await Lead.create({
        leadId,
        userId: user.user_id,
        serviceType,
        city,
        area,
        urgency: urgency || 'FLEXIBLE',
        description: description || '',
        budgetMin,
        budgetMax,
        gpsLat,
        gpsLng,
      });

      logger.info(`Lead saved successfully: ${leadId}`);

      // Search for matching vendors
      logger.info(`Searching for vendors matching service: ${serviceType}, city: ${city}`);
      const Vendor = (await import('../models/Vendor.js')).default;
      const vendors = await Vendor.search({ serviceType, city, area });
      
      logger.info(`Found ${vendors.length} potential vendors`);

      let matchingVendors = [];
      if (vendors.length > 0) {
        logger.info(`Scoring vendors for proximity and performance...`);
        matchingVendors = VendorMatchingService.matchVendors(vendors, { lat: gpsLat, lng: gpsLng });
        logger.info(`Top match score: ${matchingVendors[0]?.scores?.finalScore || 0}`);
      }

      // Final Response
      res.status(201).json({
        success: true,
        message: 'Lead created and routing initiated',
        leadId,
        matchCount: matchingVendors.length,
        topVendor: matchingVendors.length > 0 ? {
          name: matchingVendors[0].business_name,
          score: matchingVendors[0].scores.finalScore
        } : null
      });

      // Async Routing
      if (matchingVendors.length > 0) {
        logger.info(`Initiating routing for lead ${leadId} to ${matchingVendors.length} vendors`);
        LeadRoutingService.routeLead(leadId, user.user_id, matchingVendors)
          .then(assignment => logger.info(`Routing completed for lead ${leadId}`))
          .catch(err => logger.error(`Routing failed for lead ${leadId}: ${err.message}`));
      } else {
        logger.warn(`No vendors found for lead ${leadId}`);
      }

    } catch (error) {
      logger.error('Error in createLead controller:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error creating lead', 
        error: error.message 
      });
    }
  }

  /**
   * Get lead by ID
   * GET /api/leads/:id
   */
  static async getLead(req, res, next) {
    try {
      const { id } = req.params;

      const lead = await Lead.getById(id);
      if (!lead) {
        return res.status(404).json({
          success: false,
          message: 'Lead not found',
        });
      }

      return res.json({
        success: true,
        lead,
      });
    } catch (error) {
      logger.error('Error fetching lead:', error);
      next(error);
    }
  }

  /**
   * Get all leads for a user
   * GET /api/leads/user/:userId
   */
  static async getUserLeads(req, res, next) {
    try {
      const { userId } = req.params;
      const { status, limit = 10, offset = 0 } = req.query;

      const leads = await Lead.getByUserId(userId, status, limit, offset);

      return res.json({
        success: true,
        leads,
        count: leads.length,
      });
    } catch (error) {
      logger.error('Error fetching user leads:', error);
      next(error);
    }
  }

  /**
   * Get all pending leads
   * GET /api/leads/status/pending
   */
  static async getPendingLeads(req, res, next) {
    try {
      const { limit = 20, offset = 0 } = req.query;

      const leads = await Lead.getPending(limit, offset);

      return res.json({
        success: true,
        leads,
        count: leads.length,
      });
    } catch (error) {
      logger.error('Error fetching pending leads:', error);
      next(error);
    }
  }

  /**
   * Update lead status
   * PUT /api/leads/:id/status
   */
  static async updateLeadStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required',
        });
      }

      const validStatuses = ['PENDING', 'QUALIFIED', 'ASSIGNED', 'ACCEPTED', 'COMPLETED', 'REJECTED', 'NO_RESPONSE'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Valid: ${validStatuses.join(', ')}`,
        });
      }

      const lead = await Lead.updateStatus(id, status);

      logger.info(`Updated lead ${id} status to ${status}`);

      return res.json({
        success: true,
        message: 'Lead status updated',
        lead,
      });
    } catch (error) {
      logger.error('Error updating lead status:', error);
      next(error);
    }
  }

  /**
   * Assign lead to vendor
   * POST /api/leads/:id/assign
   */
  static async assignLeadToVendor(req, res, next) {
    try {
      const { id } = req.params;
      const { vendorId } = req.body;

      if (!vendorId) {
        return res.status(400).json({
          success: false,
          message: 'Vendor ID is required',
        });
      }

      const lead = await Lead.assignToVendor(id, vendorId);

      logger.info(`Assigned lead ${id} to vendor ${vendorId}`);

      return res.json({
        success: true,
        message: 'Lead assigned to vendor',
        lead,
      });
    } catch (error) {
      logger.error('Error assigning lead:', error);
      next(error);
    }
  }

  /**
   * Get lead assignment history
   * GET /api/leads/:id/assignments
   */
  static async getLeadAssignments(req, res, next) {
    try {
      const { id } = req.params;

      // This would require a query to lead_assignments table
      // Placeholder for future implementation
      logger.info(`Fetching assignments for lead ${id}`);

      return res.json({
        success: true,
        message: 'Feature coming soon',
        assignments: [],
      });
    } catch (error) {
      logger.error('Error fetching assignments:', error);
      next(error);
    }
  }

  /**
   * Get lead statistics
   * GET /api/leads/stats/overview
   */
  static async getLeadStats(req, res, next) {
    try {
      // Placeholder for statistics endpoint
      return res.json({
        success: true,
        stats: {
          totalLeads: 0,
          qualifiedLeads: 0,
          assignedLeads: 0,
          completedLeads: 0,
          rejectedLeads: 0,
          averageResponseTime: 0,
          conversionRate: 0,
        },
      });
    } catch (error) {
      logger.error('Error fetching lead stats:', error);
      next(error);
    }
  }
}

export default LeadController;
