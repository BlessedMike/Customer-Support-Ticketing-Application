// Property-based tests for Authentication Service

import * as fc from 'fast-check';
import bcrypt from 'bcrypt';
import authService from './authService';
import userRepository from '../repositories/userRepository';
import pool from '../db/connection';

// Helper to generate valid passwords
const validPasswordArbitrary = fc.tuple(
  fc.stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')), { minLength: 1, maxLength: 5 }),
  fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'.split('')), { minLength: 1, maxLength: 5 }),
  fc.stringOf(fc.constantFrom(...'0123456789'.split('')), { minLength: 1, maxLength: 5 }),
  fc.string({ maxLength: 10 })
).map(([upper, lower, nums, extra]) => {
  const combined = upper + lower + nums + extra;
  return combined.split('').sort(() => Math.random() - 0.5).join('');
}).filter(s => s.length >= 8);

// Check if database is available
let dbAvailable = false;

beforeAll(async () => {
  try {
    await pool.query('SELECT 1');
    dbAvailable = true;
  } catch (error) {
    console.warn('Database not available, skipping database-dependent tests');
    dbAvailable = false;
  }
});

describe('AuthService', () => {
  // Clean up database before and after tests (only if DB is available)
  beforeEach(async () => {
    if (dbAvailable) {
      await pool.query('DELETE FROM users');
    }
  });

  afterAll(async () => {
    if (dbAvailable) {
      await pool.query('DELETE FROM users');
      await pool.end();
    }
  });

  describe('Password Hashing and Comparison', () => {
    test('hashPassword creates bcrypt hash', async () => {
      await fc.assert(
        fc.asyncProperty(
          validPasswordArbitrary,
          async (password) => {
            const hash = await authService.hashPassword(password);
            
            // Hash should not equal original password
            expect(hash).not.toBe(password);
            // Hash should be a non-empty string
            expect(hash.length).toBeGreaterThan(0);
            // Hash should start with bcrypt prefix
            expect(hash).toMatch(/^\$2[aby]\$/);
          }
        ),
        { numRuns: 20 }
      );
    }, 30000);

    test('comparePassword correctly validates passwords', async () => {
      await fc.assert(
        fc.asyncProperty(
          validPasswordArbitrary,
          async (password) => {
            const hash = await authService.hashPassword(password);
            
            // Correct password should match
            const isValid = await authService.comparePassword(password, hash);
            expect(isValid).toBe(true);
            
            // Wrong password should not match
            const wrongPassword = password + 'X';
            const isInvalid = await authService.comparePassword(wrongPassword, hash);
            expect(isInvalid).toBe(false);
          }
        ),
        { numRuns: 20 }
      );
    }, 30000);
  });

  describe('Password Hashing - Database Integration', () => {
    // Feature: customer-support-ticketing, Property 1: Valid registration creates user with hashed password
    // Validates: Requirements 1.1
    test('Property 1: Valid registration creates user with hashed password', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress(),
          validPasswordArbitrary,
          async (email, password) => {
            // Register user
            const user = await authService.register(email, password);

            // Password should be hashed (not equal to original)
            expect(user.passwordHash).not.toBe(password);
            expect(user.passwordHash.length).toBeGreaterThan(0);

            // Verify the hash is valid by comparing
            const isValidHash = await bcrypt.compare(password, user.passwordHash);
            expect(isValidHash).toBe(true);

            // Clean up for next iteration
            await pool.query('DELETE FROM users WHERE id = $1', [user.id]);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Duplicate Email Registration', () => {
    // Feature: customer-support-ticketing, Property 2: Duplicate email registration is rejected
    // Validates: Requirements 1.2
    test('Property 2: Duplicate email registration is rejected', async () => {
      if (!dbAvailable) {
        console.log('Skipping test - database not available');
        return;
      }

      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress(),
          validPasswordArbitrary,
          validPasswordArbitrary,
          async (email, password1, password2) => {
            // Register first user
            await authService.register(email, password1);

            // Attempt to register second user with same email should fail
            await expect(
              authService.register(email, password2)
            ).rejects.toThrow('Email already registered');

            // Clean up
            await pool.query('DELETE FROM users WHERE email = $1', [email]);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
