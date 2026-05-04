import express from 'express';
import VendorController from '../controllers/VendorController.js';

const router = express.Router();

/**
 * Vendor Routes
 * Base path: /api/vendors
 */

// Register new vendor
router.post('/register', VendorController.registerVendor);

// Search vendors by service and area
router.get('/search', VendorController.searchVendors);

// Get specific vendor
router.get('/:id', VendorController.getVendor);

// Update vendor availability
router.put('/:id/availability', VendorController.updateAvailability);

// Update vendor stats
router.put('/:id/stats', VendorController.updateStats);

// Get vendor performance metrics
router.get('/:id/metrics', VendorController.getVendorMetrics);

// Get top rated vendors
router.get('/top/rated', VendorController.getTopRatedVendors);

// Match vendors for a lead
router.post('/match', VendorController.matchVendorsForLead);

// Verify vendor (admin)
router.put('/:id/verify', VendorController.verifyVendor);

// Update vendor subscription (admin)
router.put('/:id/subscription', VendorController.updateSubscription);

export default router;
