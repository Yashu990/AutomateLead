import db from './src/config/database.js';
import LeadController from './src/controllers/LeadController.js';
import { v4 as uuidv4 } from 'uuid';

async function runTest() {
  console.log("🚀 STARTING ATOMIC TEST CASE...");

  try {
    // 1. Ensure Yogesh exists and is Verified
    const vendorId = 'test-yogesh-' + Date.now();
    await db.execute(`
      INSERT OR REPLACE INTO vendors (
        vendor_id, phone_number, business_name, owner_name, 
        service_type, service_areas, verified, is_verified, active, 
        subscription_plan, subscription_active
      ) VALUES (?, '8368479749', 'Yogesh Painter Service', 'Yogesh', 
        'Painter', '["Noida", "Sector 62"]', 1, 1, 1, 'PREMIUM', 1)
    `, [vendorId]);
    console.log("✅ STEP 1: Yogesh verified in Database.");

    // 2. Trigger Lead Creation
    const mockReq = {
      body: {
        phoneNumber: '918888888888',
        name: 'Test Customer',
        serviceType: 'Painter',
        city: 'Noida sector 62',
        description: 'Testing lead transfer to Yogesh. Please ACCEPT.',
        urgency: 'IMMEDIATE'
      }
    };

    const mockRes = {
      status: (code) => {
        console.log(`📡 API Status: ${code}`);
        return { json: (data) => console.log('📡 API Response:', JSON.stringify(data)) };
      },
      json: (data) => console.log('📡 API Response:', JSON.stringify(data))
    };

    console.log("📡 STEP 2: Injecting 'Painter' Lead for Noida Sector 62...");
    await LeadController.createLead(mockReq, mockRes, (err) => {
      if (err) throw err;
    });

    console.log("🏁 TEST CASE COMPLETE. Check Yogesh's WhatsApp!");
    
  } catch (error) {
    console.error("❌ TEST FAILED:", error);
  } finally {
    process.exit(0);
  }
}

runTest();
