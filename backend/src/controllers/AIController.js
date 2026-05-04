import AIService from '../services/AIService.js';
import Lead from '../models/Lead.js';
import Vendor from '../models/Vendor.js';
import logger from '../utils/logger.js';

class AIController {
  /**
   * Enhance a lead description
   * POST /api/ai/enhance-lead
   */
  static async enhanceLead(req, res) {
    try {
      const { leadId } = req.body;

      if (!leadId) {
        return res.status(400).json({ error: 'leadId is required' });
      }

      // Get lead from database
      const lead = await Lead.getById(leadId);
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      // Enhance the description
      const enhancedDescription = await AIService.enhanceLead({
        description: lead.description,
        service: lead.service_type,
        location: lead.location,
        budget: lead.budget,
      });

      // Update lead with enhanced description
      await Lead.updateDescription(leadId, enhancedDescription);

      logger.info(`Lead ${leadId} enhanced with AI`);

      res.status(200).json({
        success: true,
        message: 'Lead enhanced successfully',
        leadId,
        originalDescription: lead.description,
        enhancedDescription,
      });
    } catch (error) {
      logger.error('Error in enhanceLead:', error.message);
      res.status(500).json({
        error: 'Failed to enhance lead',
        details: error.message,
      });
    }
  }

  /**
   * Analyze lead quality
   * POST /api/ai/analyze-lead
   */
  static async analyzeLead(req, res) {
    try {
      const { leadId } = req.body;

      if (!leadId) {
        return res.status(400).json({ error: 'leadId is required' });
      }

      // Get lead from database
      const lead = await Lead.getById(leadId);
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      // Analyze the lead
      const analysis = await AIService.analyzeLead({
        description: lead.description,
        service: lead.service_type,
        location: lead.location,
        budget: lead.budget,
      });

      logger.info(`Lead ${leadId} analyzed with AI`);

      res.status(200).json({
        success: true,
        leadId,
        analysis,
      });
    } catch (error) {
      logger.error('Error in analyzeLead:', error.message);
      res.status(500).json({
        error: 'Failed to analyze lead',
        details: error.message,
      });
    }
  }

  /**
   * Get AI vendor suggestions for a lead
   * POST /api/ai/suggest-vendors
   */
  static async suggestVendors(req, res) {
    try {
      const { leadId } = req.body;

      if (!leadId) {
        return res.status(400).json({ error: 'leadId is required' });
      }

      // Get lead from database
      const lead = await Lead.getById(leadId);
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      // Get available vendors for this service area
      const vendors = await Vendor.searchByServiceAndArea(lead.service_type, lead.location);

      if (vendors.length === 0) {
        return res.status(404).json({
          success: true,
          message: 'No vendors available for this service area',
          suggestions: [],
        });
      }

      // Get AI suggestions
      const suggestions = await AIService.suggestVendors(
        {
          description: lead.description,
          service: lead.service_type,
          location: lead.location,
          budget: lead.budget,
        },
        vendors
      );

      logger.info(`Vendor suggestions generated for lead ${leadId}`);

      res.status(200).json({
        success: true,
        leadId,
        suggestionsCount: suggestions.length,
        suggestions,
      });
    } catch (error) {
      logger.error('Error in suggestVendors:', error.message);
      res.status(500).json({
        error: 'Failed to suggest vendors',
        details: error.message,
      });
    }
  }

  /**
   * Get lead summary
   * POST /api/ai/summarize-lead
   */
  static async summarizeLead(req, res) {
    try {
      const { leadId } = req.body;

      if (!leadId) {
        return res.status(400).json({ error: 'leadId is required' });
      }

      // Get lead from database
      const lead = await Lead.getById(leadId);
      if (!lead) {
        return res.status(404).json({ error: 'Lead not found' });
      }

      // Summarize the lead
      const summary = await AIService.summarizeLead({
        description: lead.description,
        service: lead.service_type,
        location: lead.location,
        budget: lead.budget,
        created_at: lead.created_at,
      });

      logger.info(`Lead ${leadId} summarized with AI`);

      res.status(200).json({
        success: true,
        leadId,
        summary,
      });
    } catch (error) {
      logger.error('Error in summarizeLead:', error.message);
      res.status(500).json({
        error: 'Failed to summarize lead',
        details: error.message,
      });
    }
  }

  /**
   * Test AI connection
   * GET /api/ai/test
   */
  static async testConnection(req, res) {
    try {
      const isConnected = await AIService.testConnection();

      if (isConnected) {
        logger.info('AI service connection test successful');
        res.status(200).json({
          success: true,
          message: '✅ OpenAI API is connected and working',
          model: process.env.OPENAI_MODEL || 'gpt-4',
        });
      } else {
        res.status(500).json({
          success: false,
          message: '❌ OpenAI API connection failed',
          error: 'Please check your OPENAI_API_KEY in .env file',
        });
      }
    } catch (error) {
      logger.error('Error in testConnection:', error.message);
      res.status(500).json({
        success: false,
        error: 'Failed to test AI connection',
        details: error.message,
      });
    }
  }
}

export default AIController;
