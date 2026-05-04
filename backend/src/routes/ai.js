import express from 'express';
import AIController from '../controllers/AIController.js';

const router = express.Router();

/**
 * AI Assistance Routes
 * Base: /api/ai
 */

// Test AI connection
router.get('/test', AIController.testConnection);

// Enhance lead description
router.post('/enhance-lead', AIController.enhanceLead);

// Analyze lead quality
router.post('/analyze-lead', AIController.analyzeLead);

// Get vendor suggestions
router.post('/suggest-vendors', AIController.suggestVendors);

// Summarize lead
router.post('/summarize-lead', AIController.summarizeLead);

export default router;
