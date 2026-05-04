import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the data directory exists
const dbPath = path.resolve(__dirname, '../../database.sqlite');

const db = new Database(dbPath, { verbose: (msg) => logger.debug(msg) });

// SELF-HEALING: Ensure columns exist
function ensureColumns() {
  try {
    const tableSchemas = {
      leads: [
        'gps_latitude REAL', 
        'gps_longitude REAL', 
        'qualification_score INTEGER DEFAULT 0', 
        'priority INTEGER DEFAULT 0',
        'assigned_vendor_id TEXT',
        'assignment_count INTEGER DEFAULT 0',
        'assigned_at TIMESTAMP',
        'completed_at TIMESTAMP'
      ],
      vendors: [
        'gps_latitude REAL', 
        'gps_longitude REAL', 
        'subscription_expires_at TIMESTAMP',
        'whatsapp_id TEXT'
      ]
    };

    for (const [table, columns] of Object.entries(tableSchemas)) {
      const info = db.prepare(`PRAGMA table_info(${table})`).all();
      const existingColumns = info.map(c => c.name);
      
      for (const colDef of columns) {
        const colName = colDef.split(' ')[0];
        if (!existingColumns.includes(colName)) {
          logger.info(`Fixing schema: Adding column ${colName} to ${table}`);
          db.prepare(`ALTER TABLE ${table} ADD COLUMN ${colDef}`).run();
        }
      }
    }
  } catch (error) {
    logger.warn('Schema check warning:', error.message);
  }
}

ensureColumns();

// Mock the MySQL pool interface to keep models working with zero changes
const pool = {
  execute: async (sql, params = []) => {
    try {
      // Convert MySQL ? placeholders to SQLite format if needed (better-sqlite3 handles ? fine)
      // Convert MySQL NOW() to SQLite current_timestamp
      let sqliteSql = sql.replace(/NOW\(\)/gi, "CURRENT_TIMESTAMP");
      
      const stmt = db.prepare(sqliteSql);
      
      if (sqliteSql.trim().toUpperCase().startsWith('SELECT')) {
        const rows = stmt.all(params);
        return [rows];
      } else {
        const result = stmt.run(params);
        return [{
          insertId: result.lastInsertRowid,
          affectedRows: result.changes
        }];
      }
    } catch (error) {
      logger.error('SQLite Execution Error:', error.message);
      throw error;
    }
  },
  
  query: async (sql, params = []) => {
    return pool.execute(sql, params);
  },

  getConnection: async () => {
    // Return a mock connection object that also has execute/query
    return {
      execute: pool.execute,
      query: pool.query,
      release: () => {}
    };
  }
};

logger.info(`✅ SQLite database connected at: ${dbPath}`);

export default pool;
