import express from 'express';
import LeadController from '../controllers/LeadController.js';

const router = express.Router();

/**
 * Lead Routes
 * Base path: /api/leads
 */

// Create new lead
router.post('/create', LeadController.createLead);

// Get specific lead
router.get('/:id', LeadController.getLead);

// Get all leads for a user
router.get('/user/:userId', LeadController.getUserLeads);

// Get all pending leads
router.get('/status/pending', LeadController.getPendingLeads);

// Update lead status
router.put('/:id/status', LeadController.updateLeadStatus);

// Assign lead to vendor
router.post('/:id/assign', LeadController.assignLeadToVendor);

// Get lead assignment history
router.get('/:id/assignments', LeadController.getLeadAssignments);

// Get lead statistics
router.get('/stats/overview', LeadController.getLeadStats);

export default router;
