import pool from '../config/database.js';
import logger from '../utils/logger.js';

class LeadModel {
  // Create new lead
  static async create(leadData) {
    const {
      lead_id,
      leadId,
      user_id,
      userId,
      service_type,
      serviceType,
      city,
      area,
      urgency,
      description,
      budget_min,
      budgetMin,
      budget_max,
      budgetMax,
      gps_latitude,
      gpsLat,
      gps_longitude,
      gpsLng,
      qualification_score,
      priority
    } = leadData;



    try {
      const connection = await pool.getConnection();
      const query = `
        INSERT INTO leads (
          lead_id, user_id, service_type, city, area, urgency, description,
          budget_min, budget_max, gps_latitude, gps_longitude,
          qualification_score, priority, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'QUALIFIED')

      `;

      const [result] = await connection.execute(query, [
        lead_id || leadId,
        user_id || userId,
        service_type || serviceType,

        city,
        area,
        urgency,
        description,
        budget_min || budgetMin || null,
        budget_max || budgetMax || null,
        gps_latitude || gpsLat || null,
        gps_longitude || gpsLng || null,
        qualification_score || 0,
        priority || 0
      ]);


      connection.release();
      logger.info(`Lead created: ${result.insertId}`);
      return result;
    } catch (error) {
      logger.error('Error creating lead:', error);
      throw error;
    }
  }

  // Get lead by ID
  static async getById(lead_id) {
    try {
      const connection = await pool.getConnection();
      const query = `SELECT * FROM leads WHERE lead_id = ?`;

      const [rows] = await connection.execute(query, [lead_id]);
      connection.release();

      return rows[0] || null;
    } catch (error) {
      logger.error('Error fetching lead:', error);
      throw error;
    }
  }

  // Get pending leads
  static async getPending(limit = 50) {
    try {
      const connection = await pool.getConnection();
      const query = `
        SELECT * FROM leads
        WHERE status = 'QUALIFIED' AND assigned_vendor_id IS NULL
        ORDER BY priority DESC, created_at ASC
        LIMIT ?
      `;

      const [rows] = await connection.execute(query, [limit]);
      connection.release();

      return rows;
    } catch (error) {
      logger.error('Error fetching pending leads:', error);
      throw error;
    }
  }

  // Assign lead to vendor
  static async assignToVendor(lead_id, vendor_id) {
    try {
      const connection = await pool.getConnection();
      const query = `
        UPDATE leads
        SET assigned_vendor_id = ?, assigned_at = NOW(), status = 'ASSIGNED'
        WHERE lead_id = ?
      `;

      const [result] = await connection.execute(query, [vendor_id, lead_id]);
      connection.release();

      logger.info(`Lead ${lead_id} assigned to vendor ${vendor_id}`);
      return result;
    } catch (error) {
      logger.error('Error assigning lead:', error);
      throw error;
    }
  }

  // Update lead
  static async update(lead_id, updateData) {
    try {
      const connection = await pool.getConnection();
      
      const normalized = {};
      for (const [key, value] of Object.entries(updateData)) {
        if (key === 'qualificationScore') normalized.qualification_score = value;
        else normalized[key] = value;
      }
      
      const fields = Object.keys(normalized).map(key => `${key} = ?`).join(', ');
      const values = Object.values(normalized);
      
      const query = `UPDATE leads SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE lead_id = ?`;
      
      const [result] = await connection.execute(query, [...values, lead_id]);
      connection.release();
      
      return result;
    } catch (error) {
      logger.error('Error updating lead:', error);
      throw error;
    }
  }

  // Update lead status
  static async updateStatus(lead_id, status) {
    try {
      const connection = await pool.getConnection();
      const query = `UPDATE leads SET status = ? WHERE lead_id = ?`;

      const [result] = await connection.execute(query, [status, lead_id]);
      connection.release();

      return result;
    } catch (error) {
      logger.error('Error updating lead status:', error);
      throw error;
    }
  }
}

export default LeadModel;
