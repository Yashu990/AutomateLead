import logger from '../utils/logger.js';
import { getDistance } from 'geolib';

class VendorMatchingService {
  static calculateProximityScore(userCoords, vendorCoords) {
    if (!userCoords || !vendorCoords) {
      return 0;
    }

    const uLat = userCoords.lat ?? userCoords.latitude;
    const uLng = userCoords.lng ?? userCoords.longitude;
    const vLat = vendorCoords.lat ?? vendorCoords.latitude;
    const vLng = vendorCoords.lng ?? vendorCoords.longitude;

    if (uLat === undefined || uLat === null || uLng === undefined || uLng === null ||
        vLat === undefined || vLat === null || vLng === undefined || vLng === null) {
      logger.debug(`Proximity skip: Missing coordinates. User: ${uLat},${uLng}. Vendor: ${vLat},${vLng}`);
      return 0;
    }

    try {
      // Ensure they are numbers
      const lat1 = parseFloat(uLat);
      const lng1 = parseFloat(uLng);
      const lat2 = parseFloat(vLat);
      const lng2 = parseFloat(vLng);

      if (isNaN(lat1) || isNaN(lng1) || isNaN(lat2) || isNaN(lng2)) {
        logger.warn(`Proximity skip: Invalid numbers. User: ${uLat},${uLng}. Vendor: ${vLat},${vLng}`);
        return 0;
      }

      const distanceInMeter = getDistance(
        { latitude: lat1, longitude: lng1 },
        { latitude: lat2, longitude: lng2 }
      );

      const distanceInKm = distanceInMeter / 1000;
      
      if (distanceInKm < 2) return 100;
      if (distanceInKm < 5) return 80;
      if (distanceInKm < 10) return 60;
      if (distanceInKm < 15) return 40;
      return 0;
    } catch (error) {
      logger.error(`Distance calculation error: ${error.message} (User: ${uLat},${uLng}, Vendor: ${vLat},${vLng})`);
      return 0;
    }
  }

  // Calculate vendor performance score
  static calculatePerformanceScore(vendor) {
    let score = 0;

    // 1. Subscription Plan Bonus (0-40 points) - MAJOR PRIORITIZATION
    const plan = vendor.subscription_plan?.toUpperCase() || 'BASIC';
    if (plan === 'PREMIUM') score += 40;
    else if (plan === 'PROFESSIONAL' || plan === 'PRO') score += 25;
    else if (plan === 'STARTER') score += 10;
    else score += 0; // Basic/Free

    // 2. Rating (0-20 points)
    if (vendor.average_rating >= 5) score += 20;
    else if (vendor.average_rating >= 4.5) score += 18;
    else if (vendor.average_rating >= 4) score += 15;
    else if (vendor.average_rating >= 3.5) score += 10;
    else score += 5;

    // 3. Response time (0-15 points)
    const responseTimeSeconds = vendor.last_response_time || 600;
    if (responseTimeSeconds < 300) score += 15; // < 5 min
    else if (responseTimeSeconds < 900) score += 12; // < 15 min
    else if (responseTimeSeconds < 3600) score += 8; // < 1 hour

    // 4. Conversion rate (0-15 points)
    const conversionRate = vendor.successful_conversions / Math.max(vendor.total_leads_received, 1);
    if (conversionRate > 0.6) score += 15;
    else if (conversionRate > 0.5) score += 12;
    else if (conversionRate > 0.4) score += 8;
    else score += 3;

    // 5. Verification Status (0-10 points)
    if (vendor.is_verified) score += 10;

    return score; // Max possible: 100
  }

  // Calculate final ranking score
  static calculateFinalScore(userCoords, vendor) {
    const proximityScore = this.calculateProximityScore(
      userCoords,
      {
        lat: vendor.gps_latitude,
        lng: vendor.gps_longitude
      }
    );

    const performanceScore = this.calculatePerformanceScore(vendor);

    // Prioritize Performance/Plan (80%) over Proximity (20%)
    const finalScore = (proximityScore * 0.20) + (performanceScore * 0.80);

    return {
      proximityScore,
      performanceScore,
      finalScore: Math.round(finalScore)
    };
  }

  // Match vendors for lead
  static matchVendors(vendors, userCoords) {
    if (!vendors || vendors.length === 0) {
      logger.warn('No vendors available for matching');
      return [];
    }

    const scoredVendors = vendors.map(vendor => ({
      ...vendor,
      scores: this.calculateFinalScore(userCoords, vendor)
    }));

    return scoredVendors.sort((a, b) => b.scores.finalScore - a.scores.finalScore);
  }

  // Get top 3 vendors
  static getTopVendors(vendors, limit = 3) {
    return vendors.slice(0, limit);
  }
}

export default VendorMatchingService;
