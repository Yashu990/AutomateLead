import logger from '../utils/logger.js';

class QualificationService {
  // Calculate score
  static calculateScore(leadData) {
    let score = 0;

    // Service type valid: +40 (Essential)
    if (leadData.service_type && leadData.service_type.trim()) {
      score += 40;
    }

    // Location provided: +40 (Essential)
    if (leadData.city || leadData.location_text) {
      score += 40;
    }

    // Urgency or Description: +20
    if (leadData.urgency || (leadData.description && leadData.description.length > 5)) {
      score += 20;
    }

    return Math.min(score, 100);
  }

  // Validate lead data
  static validateLead(leadData) {
    const errors = [];

    if (!leadData.service_type) {
      errors.push('Service type is required');
    }

    if (!leadData.city && !leadData.location_text) {
      errors.push('Location is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Qualify lead
  static qualifyLead(leadData) {
    const validation = this.validateLead(leadData);

    if (!validation.isValid) {
      return {
        qualified: false,
        score: 0,
        errors: validation.errors,
        status: 'REJECTED'
      };
    }

    const score = this.calculateScore(leadData);
    const qualified = score >= 40; // Only need Service + City to be qualified
    const status = qualified ? 'QUALIFIED' : 'PARTIAL';

    return {
      qualified,
      score,
      status,
      priority: leadData.urgency === 'EMERGENCY' ? 0 : 2,
      errors: []
    };
  }
}

export default QualificationService;
