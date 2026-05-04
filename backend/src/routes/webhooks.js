import express from 'express';
import WebhookController from '../controllers/WebhookController.js';

const router = express.Router();

/**
 * Webhook Routes
 * Base path: /api/webhooks
 */

// Twilio WhatsApp Webhook
router.post('/whatsapp', WebhookController.handleWhatsApp);

export default router;
