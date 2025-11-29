// Property-based tests for validation functions

import * as fc from 'fast-check';
import { validateEmail, validatePassword } from './validation';

describe('Validation Functions', () => {
  describe('Email Validation', () => {
    // Feature: customer-support-ticketing, Property 4: Invalid email formats are rejected
    // Validates: Requirements 1.4
    test('Property 4: Invalid email formats are rejected', () => {
      fc.assert(
        fc.property(
          // Generate strings that are NOT valid emails
          fc.oneof(
            // Missing @ symbol
            fc.string({ minLength: 1, maxLength: 50 }).filter(s => !s.includes('@')),
            // Missing domain part (nothing after @)
            fc.string({ minLength: 1, maxLength: 20 }).map(s => s + '@'),
            // Missing local part (nothing before @)
            fc.string({ minLength: 1, maxLength: 20 }).map(s => '@' + s),
            // Missing dot in domain
            fc.tuple(
              fc.string({ minLength: 1, maxLength: 20 }),
              fc.string({ minLength: 1, maxLength: 20 }).filter(s => !s.includes('.'))
            ).map(([local, domain]) => `${local}@${domain}`),
            // Empty string
            fc.constant(''),
            // Just whitespace
            fc.constant('   '),
            // Multiple @ symbols
            fc.tuple(
              fc.string({ minLength: 1, maxLength: 10 }),
              fc.string({ minLength: 1, maxLength: 10 }),
              fc.string({ minLength: 1, maxLength: 10 })
            ).map(([a, b, c]) => `${a}@${b}@${c}`),
            // Domain ending with dot
            fc.tuple(
              fc.string({ minLength: 1, maxLength: 20 }),
              fc.string({ minLength: 1, maxLength: 20 })
            ).map(([local, domain]) => `${local}@${domain}.`)
          ),
          (invalidEmail) => {
            const result = validateEmail(invalidEmail);
            expect(result).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('valid emails are accepted', () => {
      fc.assert(
        fc.property(
          fc.emailAddress(),
          (email) => {
            const result = validateEmail(email);
            expect(result).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Password Validation', () => {
    // Feature: customer-support-ticketing, Property 5: Weak passwords are rejected
    // Validates: Requirements 1.5
    test('Property 5: Weak passwords are rejected', () => {
      fc.assert(
        fc.property(
          // Generate passwords that violate at least one requirement
          fc.oneof(
            // Too short (less than 8 characters)
            fc.string({ maxLength: 7 }),
            // No uppercase letters
            fc.string({ minLength: 8, maxLength: 20 })
              .filter(s => /[a-z]/.test(s) && /[0-9]/.test(s) && !/[A-Z]/.test(s)),
            // No lowercase letters
            fc.string({ minLength: 8, maxLength: 20 })
              .filter(s => /[A-Z]/.test(s) && /[0-9]/.test(s) && !/[a-z]/.test(s)),
            // No numbers
            fc.string({ minLength: 8, maxLength: 20 })
              .filter(s => /[A-Z]/.test(s) && /[a-z]/.test(s) && !/[0-9]/.test(s)),
            // Empty string
            fc.constant(''),
            // Only lowercase
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'.split('')), { minLength: 8, maxLength: 20 }),
            // Only uppercase
            fc.stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')), { minLength: 8, maxLength: 20 }),
            // Only numbers
            fc.stringOf(fc.constantFrom(...'0123456789'.split('')), { minLength: 8, maxLength: 20 })
          ),
          (weakPassword) => {
            const result = validatePassword(weakPassword);
            expect(result).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    test('valid passwords are accepted', () => {
      fc.assert(
        fc.property(
          // Generate valid passwords: 8+ chars with uppercase, lowercase, and numbers
          fc.tuple(
            fc.stringOf(fc.constantFrom(...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')), { minLength: 1, maxLength: 5 }),
            fc.stringOf(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz'.split('')), { minLength: 1, maxLength: 5 }),
            fc.stringOf(fc.constantFrom(...'0123456789'.split('')), { minLength: 1, maxLength: 5 }),
            fc.string({ maxLength: 10 })
          ).map(([upper, lower, nums, extra]) => {
            const combined = upper + lower + nums + extra;
            // Shuffle to avoid predictable patterns
            return combined.split('').sort(() => Math.random() - 0.5).join('');
          }).filter(s => s.length >= 8),
          (validPassword) => {
            const result = validatePassword(validPassword);
            expect(result).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
