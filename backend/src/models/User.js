import pool from '../config/database.js';
import logger from '../utils/logger.js';

class UserModel {
  // Create new user
  static async create(userData) {
    const {
      userId,
      user_id,
      phoneNumber,
      phone_number,
      whatsappId,
      whatsapp_id,
      name,
      city,
      area,
      gpsLatitude,
      gps_latitude,
      gpsLongitude,
      gps_longitude
    } = userData;
    
    try {
      const connection = await pool.getConnection();
      const query = `
        INSERT INTO users (user_id, phone_number, whatsapp_id, name, city, area, gps_latitude, gps_longitude, verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, false)
      `;
      
      const [result] = await connection.execute(query, [
        userId || user_id || null,
        phoneNumber || phone_number,
        whatsappId || whatsapp_id || null,
        name || 'Guest User',
        city || null,
        area || null,
        gpsLatitude || gps_latitude || null,
        gpsLongitude || gps_longitude || null
      ]);
      
      connection.release();
      logger.info(`New user created: ${phoneNumber || phone_number}`);
      return { user_id: userId || user_id, ...userData };
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  // Get user by phone number
  static async getByPhone(phone_number) {
    try {
      const connection = await pool.getConnection();
      const query = `SELECT * FROM users WHERE phone_number = ?`;
      
      const [rows] = await connection.execute(query, [phone_number]);
      connection.release();
      
      return rows[0] || null;
    } catch (error) {
      logger.error('Error fetching user:', error);
      throw error;
    }
  }

  // Get user by ID
  static async getById(user_id) {
    try {
      const connection = await pool.getConnection();
      const query = `SELECT * FROM users WHERE user_id = ?`;
      
      const [rows] = await connection.execute(query, [user_id]);
      connection.release();
      
      return rows[0] || null;
    } catch (error) {
      logger.error('Error fetching user:', error);
      throw error;
    }
  }

  // Update user
  static async update(user_id, updateData) {
    try {
      const connection = await pool.getConnection();
      
      // Normalize field names
      const normalized = {};
      for (const [key, value] of Object.entries(updateData)) {
        if (key === 'gpsLatitude') normalized.gps_latitude = value;
        else if (key === 'gpsLongitude') normalized.gps_longitude = value;
        else if (key === 'phoneNumber') normalized.phone_number = value;
        else if (key === 'whatsappId') normalized.whatsapp_id = value;
        else normalized[key] = value;
      }
      
      const fields = Object.keys(normalized).map(key => `${key} = ?`).join(', ');
      const values = Object.values(normalized);
      
      const query = `UPDATE users SET ${fields}, updated_at = NOW() WHERE user_id = ?`;
      
      const [result] = await connection.execute(query, [...values, user_id]);
      connection.release();
      
      return result;
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }
}

export default UserModel;
