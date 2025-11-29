// Test setup and utilities

import dotenv from 'dotenv';

// Load environment variables before tests run
dotenv.config();

// Set test environment
process.env.NODE_ENV = 'test';

// Ensure DATABASE_URL is set for tests
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://postgres:password@localhost:5432/customer_support';
}
