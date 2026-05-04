import express from 'express';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';
import db from '../config/database.js';

dotenv.config();

const router = express.Router();

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'pinglo@2024';

/**
 * Admin Login
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (username === (process.env.ADMIN_USER || 'admin') && 
      password === (process.env.ADMIN_PASS || 'pinglo2024')) {
    logger.info('Admin login successful');
    return res.json({
      success: true,
      token: 'pinglo_admin_secure_token_2024',
      message: 'Welcome to Pinglo Command Center'
    });
  }

  logger.warn(`Failed admin login attempt for user: ${username}`);
  return res.status(401).json({
    success: false,
    message: 'Invalid credentials'
  });
});

/**
 * Fetch All Leads
 * GET /api/admin/leads
 */
router.get('/leads', async (req, res) => {
  try {
    const [leads] = await db.execute(`
      SELECT l.*, v.business_name, u.phone_number 
      FROM leads l 
      LEFT JOIN vendors v ON l.assigned_vendor_id = v.vendor_id
      LEFT JOIN users u ON l.user_id = u.user_id
      ORDER BY l.created_at DESC 
      LIMIT 50
    `);
    res.json({ success: true, leads });
  } catch (error) {
    logger.error('Error fetching leads:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/**
 * Dashboard Summary
 * GET /api/admin/summary
 */
router.get('/summary', async (req, res) => {
    try {
        const [[{ vendorCount }]] = await db.execute('SELECT COUNT(*) as vendorCount FROM vendors');
        const [[{ leadCount }]] = await db.execute('SELECT COUNT(*) as leadCount FROM leads');
        const [[{ revenue }]] = await db.execute('SELECT COUNT(*) * 500 as revenue FROM vendors WHERE subscription_active = 1'); // Mock revenue logic

        res.json({ success: true, stats: { vendors: vendorCount, leads: leadCount, revenue } });
    } catch (e) {
        res.status(500).json({ success: false });
    }
});

/**
 * Fetch All Vendors
 * GET /api/admin/vendors
 */
router.get('/vendors', async (req, res) => {
  try {
    const [vendors] = await db.execute('SELECT * FROM vendors ORDER BY created_at DESC');
    res.json({ success: true, vendors });
  } catch (error) {
    logger.error('Error fetching vendors:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/**
 * Verify Vendor
 * PUT /api/admin/vendors/:id/verify
 */
router.put('/vendors/:id/verify', async (req, res) => {
  const { id } = req.params;
  const { is_verified } = req.body;
  try {
    await db.execute('UPDATE vendors SET is_verified = ? WHERE vendor_id = ?', [is_verified ? 1 : 0, id]);
    res.json({ success: true, message: 'Vendor status updated' });
  } catch (error) {
    logger.error('Error updating vendor:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/**
 * Upgrade Vendor Plan
 * PUT /api/admin/vendors/:id/plan
 */
router.put('/vendors/:id/plan', async (req, res) => {
  const { id } = req.params;
  const { plan } = req.body;
  try {
    await db.execute('UPDATE vendors SET subscription_plan = ?, subscription_active = 1 WHERE vendor_id = ?', [plan, id]);
    res.json({ success: true, message: 'Vendor plan upgraded' });
  } catch (error) {
    logger.error('Error upgrading plan:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

/**
 * Diagnose why a vendor is not receiving leads
 * GET /api/admin/diagnose/vendor/:phone
 */
router.get('/diagnose/vendor/:phone', async (req, res) => {
  const { phone } = req.params;
  try {
    const cleanPhone = phone.replace(/\D/g, '');
    const [vendors] = await db.execute(
      `SELECT * FROM vendors WHERE phone_number = ? OR phone_number = ? OR phone_number LIKE ?`,
      [phone, cleanPhone, `%${cleanPhone.slice(-10)}%`]
    );

    if (vendors.length === 0) {
      return res.json({
        success: false,
        message: `❌ No vendor found with phone: ${phone}`,
        diagnosis: 'Vendor is NOT registered in the database at all. They need to register first via WhatsApp.'
      });
    }

    const vendor = vendors[0];
    const issues = [];

    if (!vendor.active) issues.push('active = 0 (vendor is disabled)');
    if (!vendor.subscription_active) issues.push('subscription_active = 0 (subscription is not active)');
    if (!vendor.is_verified) issues.push('is_verified = 0 (KYC not verified — NOTE: Fixed in code, leads can now flow to unverified vendors too)');
    if (!vendor.service_type) issues.push('service_type is empty');
    if (!vendor.service_areas || vendor.service_areas === '[]') issues.push('service_areas is empty (vendor has no service area set)');

    return res.json({
      success: true,
      vendor: {
        vendor_id: vendor.vendor_id,
        business_name: vendor.business_name,
        owner_name: vendor.owner_name,
        phone_number: vendor.phone_number,
        service_type: vendor.service_type,
        service_areas: vendor.service_areas,
        is_verified: vendor.is_verified,
        active: vendor.active,
        subscription_active: vendor.subscription_active,
        subscription_plan: vendor.subscription_plan,
        created_at: vendor.created_at
      },
      issues: issues.length > 0 ? issues : ['None — vendor looks correctly configured'],
      eligible_for_leads: vendor.active && vendor.subscription_active,
      message: issues.length > 0
        ? `⚠️ Vendor found but has ${issues.length} issue(s) preventing lead matching`
        : `✅ Vendor is correctly configured and should receive leads`
    });
  } catch (error) {
    logger.error('Error diagnosing vendor:', error);
    res.status(500).json({ success: false, message: 'Database error' });
  }
});

export default router;
