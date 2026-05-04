import pool from './src/config/database.js';

async function checkSchema() {
  try {
    console.log('--- Leads Table ---');
    const [leadsCols] = await pool.execute('PRAGMA table_info(leads)');
    leadsCols.forEach(col => console.log(`${col.name}: ${col.type}`));

    console.log('\n--- Vendors Table ---');
    const [vendorsCols] = await pool.execute('PRAGMA table_info(vendors)');
    vendorsCols.forEach(col => console.log(`${col.name}: ${col.type}`));

    process.exit(0);
  } catch (error) {
    console.error('Schema check failed:', error);
    process.exit(1);
  }
}

checkSchema();
