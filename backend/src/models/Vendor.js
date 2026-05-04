import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { v4 as uuidv4 } from 'uuid';

class VendorModel {
  /**
   * Create new vendor
   */
  static async create(vendorData) {
    const {
      phone_number,
      whatsapp_id,
      business_name,
      owner_name,
      service_type,
      service_areas,
      gps_latitude,
      gps_longitude,
      subscription_plan = 'STARTER',
      subscription_active = 1
    } = vendorData;

    try {
      const vendor_id = uuidv4();
      const query = `
        INSERT INTO vendors (
          vendor_id, phone_number, whatsapp_id, business_name, owner_name, service_type,
          service_areas, gps_latitude, gps_longitude, is_verified, active,
          subscription_plan, subscription_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)
      `;

      await pool.execute(query, [
        vendor_id,
        phone_number,
        whatsapp_id,
        business_name,
        owner_name || null,
        service_type,
        JSON.stringify(service_areas),
        gps_latitude || null,
        gps_longitude || null,
        subscription_plan,
        subscription_active
      ]);

      logger.info(`Vendor created: ${business_name} (${phone_number})`);
      return { vendor_id, ...vendorData };
    } catch (error) {
      logger.error('Error creating vendor:', error);
      throw error;
    }
  }

  /**
   * Smart Search vendors by service and location
   * FIX: Removed hard is_verified block — verified vendors are ranked first,
   * but active vendors with active subscriptions can also receive leads.
   */
  static async search({ serviceType, city, area }) {
    try {
      // Include ALL active vendors with active subscriptions.
      // Verified vendors will be ranked higher in scoring.
      const query = `
        SELECT * FROM vendors 
        WHERE (LOWER(service_type) LIKE LOWER(?) OR ? IS NULL)
        AND active = 1 
        AND subscription_active = 1
      `;
      
      const [allVendors] = await pool.execute(query, [`%${serviceType}%`, serviceType]);
      logger.info(`Vendor DB search for '${serviceType}' returned ${allVendors.length} active candidates (verified + unverified)`);

      if (allVendors.length === 0) {
        logger.warn(`No active vendors found for service_type LIKE '%${serviceType}%'. Check if vendor is registered, active=1, subscription_active=1.`);
        return [];
      }

      const searchTerms = [city, area].filter(Boolean).map(t => t.toLowerCase().trim());
      
      const filtered = allVendors.filter(vendor => {
        if (searchTerms.length === 0) return true; // no location filter — match all
        
        try {
          const areas = JSON.parse(vendor.service_areas || '[]').map(a => a.toLowerCase().trim());
          const match = areas.some(a => 
            searchTerms.some(st => st.includes(a) || a.includes(st))
          );
          if (!match) {
            logger.debug(`Vendor '${vendor.business_name}' skipped: areas ${JSON.stringify(areas)} did not match search terms ${JSON.stringify(searchTerms)}`);
          }
          return match;
        } catch (e) {
          logger.warn(`Could not parse service_areas for vendor ${vendor.vendor_id}: ${e.message}`);
          return false;
        }
      });

      logger.info(`After location filter: ${filtered.length} vendors match for ${serviceType} in ${city || 'any'}`);

      // Sort: PREMIUM first, then verified, then others
      return filtered.sort((a, b) => {
        if (a.subscription_plan === 'PREMIUM' && b.subscription_plan !== 'PREMIUM') return -1;
        if (b.subscription_plan === 'PREMIUM' && a.subscription_plan !== 'PREMIUM') return 1;
        // Verified vendors ranked before unverified
        const aVerified = a.is_verified == 1 ? 1 : 0;
        const bVerified = b.is_verified == 1 ? 1 : 0;
        return bVerified - aVerified;
      });
    } catch (error) {
      logger.error('Error searching vendors:', error);
      return [];
    }
  }

  /**
   * Get vendor by ID
   */
  static async getById(vendor_id) {
    try {
      const [rows] = await pool.execute(`SELECT * FROM vendors WHERE vendor_id = ?`, [vendor_id]);
      return rows[0] || null;
    } catch (error) {
      logger.error('Error fetching vendor:', error);
      return null;
    }
  }

  /**
   * Get vendor by phone number (for diagnostics and ACCEPT flow)
   */
  static async getByPhone(phone_number) {
    try {
      const cleanPhone = phone_number.replace(/\D/g, '');
      const [rows] = await pool.execute(
        `SELECT * FROM vendors WHERE phone_number = ? OR phone_number = ? OR phone_number LIKE ?`,
        [phone_number, cleanPhone, `%${cleanPhone.slice(-10)}%`]
      );
      if (rows.length > 0) {
        logger.info(`Vendor found by phone: ${rows[0].business_name} | verified=${rows[0].is_verified} | active=${rows[0].active} | sub_active=${rows[0].subscription_active}`);
      } else {
        logger.warn(`No vendor found for phone: ${phone_number}`);
      }
      return rows[0] || null;
    } catch (error) {
      logger.error('Error fetching vendor by phone:', error);
      return null;
    }
  }

  /**
   * Update vendor status
   */
  static async updateStatus(vendor_id, active) {
    try {
      await pool.execute(`UPDATE vendors SET active = ? WHERE vendor_id = ?`, [active ? 1 : 0, vendor_id]);
      return true;
    } catch (error) {
      logger.error('Error updating vendor status:', error);
      throw error;
    }
  }

  /**
   * Verify vendor (KYC)
   */
  static async verifyVendor(vendor_id, verified = true) {
    try {
      await pool.execute(`UPDATE vendors SET is_verified = ? WHERE vendor_id = ?`, [verified ? 1 : 0, vendor_id]);
      return true;
    } catch (error) {
      logger.error('Error verifying vendor:', error);
      throw error;
    }
  }

  /**
   * Update vendor subscription
   */
  static async updateSubscription(vendor_id, subscriptionData) {
    const { plan, active, expiresAt } = subscriptionData;
    try {
      const query = `
        UPDATE vendors 
        SET subscription_plan = ?, 
            subscription_active = ?, 
            subscription_expires_at = ?
        WHERE vendor_id = ?
      `;

      await pool.execute(query, [
        plan || 'BASIC',
        active ? 1 : 0,
        expiresAt || null,
        vendor_id
      ]);
      return true;
    } catch (error) {
      logger.error('Error updating vendor subscription:', error);
      throw error;
    }
  }
}

export default VendorModel;
