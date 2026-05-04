import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import User from '../models/User.js';
import logger from '../utils/logger.js';

const router = express.Router();

/**
 * User Routes
 * Base path: /api/users
 */

// Register new user
router.post('/register', async (req, res, next) => {
  try {
    const { phoneNumber, name, city, area, gpsLat, gpsLng } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required',
      });
    }

    logger.info(`Registering user: ${phoneNumber}`);

    // Check if user already exists
    const existing = await User.getByPhone(phoneNumber);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'User already exists',
        user: existing,
      });
    }

    const user = await User.create({
      userId: uuidv4(),
      phoneNumber,
      name: name || 'Guest User',
      city,
      area,
      gpsLatitude: gpsLat,
      gpsLongitude: gpsLng,
    });

    logger.info(`User registered: ${user.user_id}`);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user,
    });
  } catch (error) {
    logger.error('Error registering user:', error);
    next(error);
  }
});

// Get user by ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await User.getById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    logger.error('Error fetching user:', error);
    next(error);
  }
});

// Get user by phone
router.get('/phone/:phone', async (req, res, next) => {
  try {
    const { phone } = req.params;

    const user = await User.getByPhone(phone);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    logger.error('Error fetching user:', error);
    next(error);
  }
});

// Update user profile
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, city, area, gpsLat, gpsLng, verified } = req.body;

    const updates = {};
    if (name) updates.name = name;
    if (city) updates.city = city;
    if (area) updates.area = area;
    if (gpsLat) updates.gpsLatitude = gpsLat;
    if (gpsLng) updates.gpsLongitude = gpsLng;
    if (verified !== undefined) updates.verified = verified;

    const user = await User.update(id, updates);

    logger.info(`Updated user: ${id}`);

    return res.json({
      success: true,
      message: 'User updated successfully',
      user,
    });
  } catch (error) {
    logger.error('Error updating user:', error);
    next(error);
  }
});

// Verify user phone
router.post('/:id/verify', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { verificationCode } = req.body;

    if (!verificationCode) {
      return res.status(400).json({
        success: false,
        message: 'Verification code is required',
      });
    }

    // TODO: Implement verification logic
    // For now, just mark as verified
    const user = await User.update(id, { verified: true });

    logger.info(`User ${id} verified`);

    return res.json({
      success: true,
      message: 'User verified successfully',
      user,
    });
  } catch (error) {
    logger.error('Error verifying user:', error);
    next(error);
  }
});

export default router;
