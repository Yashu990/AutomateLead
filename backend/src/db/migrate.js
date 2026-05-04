import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * SQLite Migration Runner
 */
async function runMigrations() {
  try {
    logger.info('Starting SQLite database migrations...');

    const dbPath = path.resolve(__dirname, '../../database.sqlite');
    const db = new Database(dbPath);

    logger.info(`Connected to SQLite database at: ${dbPath}`);

    // Read schema-sqlite.sql
    const schemaPath = path.join(__dirname, 'schema-sqlite.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema as a single transaction for speed and safety
    db.exec(schema);

    logger.info(`✓ Database migrations completed successfully.`);

    // Verify tables
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    logger.info(`✓ Database has ${tables.length} tables:`);
    tables.forEach(table => {
      logger.info(`  - ${table.name}`);
    });

    db.close();
    return true;

  } catch (error) {
    logger.error('Migration failed:', error.message);
    process.exit(1);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(() => {
      process.exit(0);
    })
    .catch(error => {
      process.exit(1);
    });
}

export default runMigrations;

