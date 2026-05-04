import pool from './src/config/database.js';
import Vendor from './src/models/Vendor.js';
import LeadController from './src/controllers/LeadController.js';
import { v4 as uuidv4 } from 'uuid';

async function runYogeshTest() {
  console.log('🚀 Starting Test Case: Yogesh Painter Flow');

  const yogeshNumber = '919999999999';
  const yogeshName = 'Yogesh Painter Services';
  
  try {
    // 1. Clean up existing test data
    console.log('Cleaning up existing test data...');
    await pool.execute('DELETE FROM vendors WHERE phone_number = ?', [yogeshNumber]);
    await pool.execute('DELETE FROM users WHERE phone_number = ?', ['918888888888']);

    // 2. Register Yogesh as a verified Painter
    console.log(`Registering ${yogeshName}...`);
    const vendor = await Vendor.create({
      phone_number: yogeshNumber,
      business_name: yogeshName,
      owner_name: 'Yogesh',
      service_type: 'Painter',
      service_areas: ['Noida Sector 62', 'Noida'],
      gps_latitude: 28.6273, // Sector 62 approx
      gps_longitude: 77.3725
    });

    // Ensure he is verified so he can receive leads
    await pool.execute('UPDATE vendors SET is_verified = 1, active = 1, subscription_active = 1 WHERE vendor_id = ?', [vendor.vendor_id]);
    console.log('✅ Yogesh registered and verified.');

    // 3. Create a Lead for a Painter in Noida Sector 62
    console.log('\nCreating lead for "Painter" in "Noida Sector 62"...');
    
    const mockReq = {
      body: {
        phoneNumber: '918888888888',
        name: 'Test Customer',
        serviceType: 'Painter',
        city: 'Noida',
        area: 'Noida Sector 62',
        description: 'Need to paint 2 BHK flat',
        urgency: 'TODAY',
        gpsLat: 28.6270,
        gpsLng: 77.3720
      }
    };

    const mockRes = {
      status: (code) => {
        console.log(`HTTP Status: ${code}`);
        return { json: (data) => {
          console.log('Response:', JSON.stringify(data, null, 2));
          return data;
        }};
      },
      json: (data) => {
        console.log('Response:', JSON.stringify(data, null, 2));
        return data;
      }
    };

    await LeadController.createLead(mockReq, mockRes, (err) => {
      if (err) console.error('Next Error:', err);
    });

    console.log('\n🏁 Test finished. Check logs above for matching vendors count.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
}

runYogeshTest();
