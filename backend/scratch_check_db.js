import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'database.sqlite');

try {
  const db = new Database(dbPath);
  console.log('Database connected.');

  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('Tables:', tables.map(t => t.name));

  for (const table of tables) {
    if (table.name === 'sqlite_sequence') continue;
    const info = db.prepare(`PRAGMA table_info(${table.name})`).all();
    console.log(`Table ${table.name} columns:`, info.map(c => c.name));
  }

  const vendorsCount = db.prepare("SELECT COUNT(*) FROM vendors").get()['COUNT(*)'];
  console.log('Vendors count:', vendorsCount);

  const leadsCount = db.prepare("SELECT COUNT(*) FROM leads").get()['COUNT(*)'];
  console.log('Leads count:', leadsCount);

  db.close();
} catch (error) {
  console.error('Error:', error.message);
}
