import mysql from 'mysql2/promise.js';
import dotenv from 'dotenv';
import runMigrations from './src/db/migrate.js';

dotenv.config();

async function setup() {
  console.log("🛠️ Starting Database Setup...");
  
  const config = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD === 'your_password' ? '' : process.env.DB_PASSWORD,
  };

  try {
    const connection = await mysql.createConnection(config);
    console.log("✅ Connected to MySQL Server");
    
    const dbName = process.env.DB_NAME || 'pinglo_db';
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database "${dbName}" ensured`);
    
    await connection.end();
    
    console.log("➡️ Running Migrations...");
    await runMigrations();
    
    console.log("🎉 DATABASE IS FULLY READY!");
  } catch (err) {
    console.error("❌ FAILED:", err);

    if (err.message.includes('Access denied')) {
      console.log("\n⚠️ TIP: Please update DB_PASSWORD in your .env file with your real MySQL password.");
    }
  }
}

setup();
