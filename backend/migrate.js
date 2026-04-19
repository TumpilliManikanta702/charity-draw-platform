import pool from './src/config/db.js';

async function migrate() {
  try {
    console.log('Starting migration...');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS name VARCHAR(255);');
    console.log('Migration completed: name column added to users table.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

migrate();
