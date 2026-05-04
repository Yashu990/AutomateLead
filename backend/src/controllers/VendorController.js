import { v4 as uuidv4 } from 'uuid';
import Vendor from '../models/Vendor.js';
import VendorMatchingService from '../services/VendorMatchingService.js';
import logger from '../utils/logger.js';

/**
 * Vendor Controller
 * Handles all vendor-related API operations
 */
class VendorController {
  /**
   * Register new vendor
   * POST /api/vendors/register
   */
  static async registerVendor(req, res, next) {
    try {
      const { phoneNumber, businessName, serviceType, serviceAreas, gpsLat, gpsLng, activeHoursStart, activeHoursEnd } = req.body;

      // Validate required fields
      if (!phoneNumber || !businessName || !serviceType) {
        return res.status(400).json({
          success: false,
          message: 'Required fields missing: phoneNumber, businessName, serviceType',
        });
      }

      // Validate service type
      const validServiceTypes = ['Plumbing', 'Electrical', 'HVAC', 'Carpentry', 'Painting', 'Cleaning', 'Landscaping', 'Appliance Repair'];
      if (!validServiceTypes.includes(serviceType)) {
        return res.status(400).json({
          success: false,
          message: `Invalid service type. Valid: ${validServiceTypes.join(', ')}`,
        });
      }

      logger.info(`Registering vendor: ${businessName} - ${serviceType}`);

      const vendorId = uuidv4();
      const vendor = await Vendor.create({
        vendorId,
        phoneNumber,
        businessName,
        serviceType,
        serviceAreas: serviceAreas || [],
        gpsLatitude: gpsLat,
        gpsLongitude: gpsLng,
        activeHoursStart: activeHoursStart || '09:00',
        activeHoursEnd: activeHoursEnd || '18:00',
      });

      logger.info(`Vendor registered: ${vendorId}`);

      return res.status(201).json({
        success: true,
        message: 'Vendor registered successfully',
        vendor,
      });
    } catch (error) {
      logger.error('Error registering vendor:', error);
      next(error);
    }
  }

  /**
   * Search vendors by service and area
   * GET /api/vendors/search
   * Query: ?serviceType=Plumbing&city=NewYork&area=Manhattan&limit=10
   */
  static async searchVendors(req, res, next) {
    try {
      const { serviceType, city, area } = req.query;

      // Clean up parameters - treat empty strings as null
      const cleanService = serviceType && serviceType.trim() !== '' ? serviceType : null;
      const cleanCity = city && city.trim() !== '' ? city : null;
      const cleanArea = area && area.trim() !== '' ? area : null;

      // If no search terms at all, return EVERYTHING
      if (!cleanService && !cleanCity) {
        logger.info('Admin Mode: Returning all vendors');
        const [all] = await (await import('../config/database.js')).default.execute('SELECT * FROM vendors ORDER BY created_at DESC');
        return res.json({ success: true, vendors: all });
      }

      logger.info(`Searching vendors - Service: ${cleanService || 'Any'}, City: ${cleanCity || 'Any'}`);

      const vendors = await Vendor.search({
        serviceType: cleanService,
        city: cleanCity,
        area: cleanArea,
      });

      logger.info(`Found ${vendors.length} vendors`);

      return res.json({
        success: true,
        vendors,
        count: vendors.length,
      });
    } catch (error) {
      logger.error('Error searching vendors:', error);
      next(error);
    }
  }

  /**
   * Get vendor by ID
   * GET /api/vendors/:id
   */
  static async getVendor(req, res, next) {
    try {
      const { id } = req.params;

      const vendor = await Vendor.getById(id);
      if (!vendor) {
        return res.status(404).json({
          success: false,
          message: 'Vendor not found',
        });
      }

      // Calculate conversion rate
      const conversionRate = vendor.total_leads_received > 0
        ? ((vendor.successful_conversions / vendor.total_leads_received) * 100).toFixed(2)
        : 0;

      return res.json({
        success: true,
        vendor: {
          ...vendor,
          conversionRatePercent: conversionRate,
        },
      });
    } catch (error) {
      logger.error('Error fetching vendor:', error);
      next(error);
    }
  }

  /**
   * Update vendor availability
   * PUT /api/vendors/:id/availability
   */
  static async updateAvailability(req, res, next) {
    try {
      const { id } = req.params;
      const { active, activeHoursStart, activeHoursEnd } = req.body;

      if (active === undefined && !activeHoursStart && !activeHoursEnd) {
        return res.status(400).json({
          success: false,
          message: 'At least one field is required: active, activeHoursStart, activeHoursEnd',
        });
      }

      const vendor = await Vendor.updateAvailability(id, {
        active,
        activeHoursStart,
        activeHoursEnd,
      });

      logger.info(`Updated vendor ${id} availability`);

      return res.json({
        success: true,
        message: 'Vendor availability updated',
        vendor,
      });
    } catch (error) {
      logger.error('Error updating availability:', error);
      next(error);
    }
  }

  /**
   * Update vendor stats (conversions, ratings)
   * PUT /api/vendors/:id/stats
   */
  static async updateStats(req, res, next) {
    try {
      const { id } = req.params;
      const { rating, leadAccepted = false, leadCompleted = false, leadRejected = false } = req.body;

      const vendor = await Vendor.updateStats(id, {
        rating,
        leadAccepted,
        leadCompleted,
        leadRejected,
      });

      logger.info(`Updated vendor ${id} stats`);

      return res.json({
        success: true,
        message: 'Vendor stats updated',
        vendor,
      });
    } catch (error) {
      logger.error('Error updating stats:', error);
      next(error);
    }
  }

  /**
   * Get matching vendors for a lead
   * POST /api/vendors/match
   */
  static async matchVendorsForLead(req, res, next) {
    try {
      const { serviceType, city, area, gpsLat, gpsLng, urgency, budgetMin, budgetMax } = req.body;

      if (!serviceType || !city) {
        return res.status(400).json({
          success: false,
          message: 'Required fields: serviceType, city',
        });
      }

      logger.info(`Matching vendors - Service: ${serviceType}, City: ${city}`);

      const matchedVendors = await VendorMatchingService.matchVendors({
        serviceType,
        city,
        area,
        gpsLat: parseFloat(gpsLat),
        gpsLng: parseFloat(gpsLng),
        urgency,
        budgetMin: parseFloat(budgetMin),
        budgetMax: parseFloat(budgetMax),
      });

      logger.info(`Matched ${matchedVendors.length} vendors`);

      return res.json({
        success: true,
        vendors: matchedVendors,
        count: matchedVendors.length,
      });
    } catch (error) {
      logger.error('Error matching vendors:', error);
      next(error);
    }
  }

  /**
   * Get vendor performance metrics
   * GET /api/vendors/:id/metrics
   */
  static async getVendorMetrics(req, res, next) {
    try {
      const { id } = req.params;

      const vendor = await Vendor.getById(id);
      if (!vendor) {
        return res.status(404).json({
          success: false,
          message: 'Vendor not found',
        });
      }

      const conversionRate = vendor.total_leads_received > 0
        ? (vendor.successful_conversions / vendor.total_leads_received) * 100
        : 0;

      const acceptanceRate = (vendor.total_leads_received - vendor.rejected_leads) / vendor.total_leads_received * 100 || 0;

      return res.json({
        success: true,
        metrics: {
          vendorId: id,
          averageRating: vendor.average_rating || 0,
          totalRatings: vendor.total_rating_count || 0,
          totalLeadsReceived: vendor.total_leads_received || 0,
          successfulConversions: vendor.successful_conversions || 0,
          conversionRatePercent: conversionRate.toFixed(2),
          acceptedLeads: vendor.accepted_leads || 0,
          rejectedLeads: vendor.rejected_leads || 0,
          acceptanceRatePercent: acceptanceRate.toFixed(2),
          averageResponseTimeMinutes: vendor.average_response_time_minutes || 0,
        },
      });
    } catch (error) {
      logger.error('Error fetching vendor metrics:', error);
      next(error);
    }
  }

  /**
   * Get top vendors by rating
   * GET /api/vendors/top/rated
   */
  static async getTopRatedVendors(req, res, next) {
    try {
      const { serviceType, limit = 10 } = req.query;

      if (!serviceType) {
        return res.status(400).json({
          success: false,
          message: 'serviceType is required',
        });
      }

      logger.info(`Fetching top ${limit} vendors for ${serviceType}`);

      // This would require a custom query
      // Placeholder for now
      return res.json({
        success: true,
        vendors: [],
        count: 0,
      });
    } catch (error) {
      logger.error('Error fetching top vendors:', error);
      next(error);
    }
  }

  /**
   * Verify vendor (admin operation)
   * PUT /api/vendors/:id/verify
   */
  static async verifyVendor(req, res, next) {
    try {
      const { id } = req.params;
      const { verified } = req.body;

      if (verified === undefined) {
        return res.status(400).json({
          success: false,
          message: 'verified field is required',
        });
      }

      // This requires direct database update
      // Placeholder for now
      logger.info(`Vendor ${id} verification updated to ${verified}`);

      return res.json({
        success: true,
        message: 'Vendor verification status updated',
      });
    } catch (error) {
      logger.error('Error verifying vendor:', error);
      next(error);
    }
  }
  /**
   * Update vendor subscription (admin operation)
   * PUT /api/vendors/:id/subscription
   */
  static async updateSubscription(req, res, next) {
    try {
      const { id } = req.params;
      const { plan, active, durationMonths = 1 } = req.body;

      if (active === undefined) {
        return res.status(400).json({
          success: false,
          message: 'active field is required',
        });
      }

      // Calculate expiry date
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + (durationMonths || 1));

      await Vendor.updateSubscription(id, {
        plan: plan || 'BASIC',
        active: !!active,
        expiresAt: active ? expiresAt : null
      });

      logger.info(`Vendor ${id} subscription updated: ${plan || 'BASIC'} (Active: ${active})`);

      return res.json({
        success: true,
        message: `Vendor subscription updated to ${plan || 'BASIC'}`,
        expiresAt: active ? expiresAt : null
      });
    } catch (error) {
      logger.error('Error updating vendor subscription:', error);
      next(error);
    }
  }
}

export default VendorController;
