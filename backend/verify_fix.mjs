import pool from './src/config/database.js';
import Vendor from './src/models/Vendor.js';
import logger from './src/utils/logger.js';

async function verifyFix() {
  console.log('🔍 Testing if Yogesh (or similar unverified vendors) are now found...');
  
  try {
    // 1. Check if there are any vendors registered as Painters in Noida
    const results = await Vendor.search({ 
      serviceType: 'Painter', 
      city: 'Noida', 
      area: 'Sector 62' 
    });

    if (results.length > 0) {
      console.log(`✅ SUCCESS! Found ${results.length} matching vendor(s).`);
      results.forEach(v => {
        console.log(`   - Vendor: ${v.business_name} | Verified: ${v.is_verified} | Plan: ${v.subscription_plan}`);
      });
      console.log('\n🚀 Yogesh (or any matching Painter) is now eligible for leads.');
    } else {
      console.log('❌ Still no vendors found. Checking why...');
      const [all] = await pool.query('SELECT business_name, service_type, service_areas, active, is_verified FROM vendors');
      console.log('Current Vendors in DB:', all);
    }
  } catch (err) {
    console.error('Test Error:', err);
  }
  process.exit(0);
}

verifyFix();
