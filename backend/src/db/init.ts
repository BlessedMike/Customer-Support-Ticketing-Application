import pool from './connection';
import fs from 'fs';
import path from 'path';

/**
 * Initialize the database by running the schema SQL file
 */
export async function initializeDatabase(): Promise<void> {
  const client = await pool.connect();
  
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    
    await client.query(schemaSql);
    console.log('Database schema initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Drop all tables (useful for testing)
 */
export async function dropAllTables(): Promise<void> {
  const client = await pool.connect();
  
  try {
    await client.query(`
      DROP TABLE IF EXISTS status_history CASCADE;
      DROP TABLE IF EXISTS tickets CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);
    console.log('All tables dropped successfully');
  } catch (error) {
    console.error('Error dropping tables:', error);
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Reset database (drop and recreate)
 */
export async function resetDatabase(): Promise<void> {
  await dropAllTables();
  await initializeDatabase();
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Database initialization complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}
