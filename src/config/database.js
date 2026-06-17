import Database from 'better-sqlite3';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../../carwash.db');

// Create SQLite database connection
const db = new Database(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON');

// Wrapper to match PostgreSQL API
const pool = {
  query(sql, params = []) {
    // Convert PostgreSQL $1, $2 style to SQLite ? style
    const sqliteSql = sql.replace(/\$(\d+)/g, '?');
    
    // For SELECT queries
    if (sqliteSql.trim().toLowerCase().startsWith('select')) {
      const stmt = db.prepare(sqliteSql);
      const rows = stmt.all(...params);
      return { rows, rowCount: rows.length };
    }
    
    // For INSERT/UPDATE/DELETE
    const stmt = db.prepare(sqliteSql);
    const result = stmt.run(...params);
    return { 
      rows: result.lastInsertRowid ? [{ id: result.lastInsertRowid }] : [],
      rowCount: result.changes 
    };
  }
};

export default pool;

