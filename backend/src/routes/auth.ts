// Authentication Routes
// Handles user registration, login, and logout endpoints

import { Router, Request, Response } from 'express';
import authService from '../services/authService';
import { UserRole } from '../models/user';

const router = Router();

/**
 * POST /api/auth/register
 * Register a new user account
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role } = req.body;

    // Validate required fields
    if (!email || !password) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email and password are required',
          details: {
            email: !email ? 'Email is required' : undefined,
            password: !password ? 'Password is required' : undefined
          }
        }
      });
      return;
    }

    // Validate role if provided
    const userRole = role || UserRole.USER;
    if (role && !Object.values(UserRole).includes(role)) {
      res.status(400).json({
        error: {
          code: 'INVALID_ROLE',
          message: 'Invalid role specified'
        }
      });
      return;
    }

    // Register user
    const user = await authService.register(email, password, userRole);

    // Generate token
    const token = authService.generateToken(user);

    // Return user without password hash
    const { passwordHash, ...userWithoutPassword } = user;

    res.status(201).json({
      token,
      user: userWithoutPassword
    });
  } catch (error) {
    // Handle specific errors
    if (error instanceof Error) {
      if (error.message === 'Invalid email format') {
        res.status(400).json({
          error: {
            code: 'INVALID_EMAIL',
            message: error.message
          }
        });
        return;
      }

      if (error.message === 'Password must be at least 8 characters with mixed case and numbers') {
        res.status(400).json({
          error: {
            code: 'WEAK_PASSWORD',
            message: error.message
          }
        });
        return;
      }

      if (error.message === 'Email already registered') {
        res.status(409).json({
          error: {
            code: 'DUPLICATE_EMAIL',
            message: error.message
          }
        });
        return;
      }
    }

    // Generic error
    res.status(500).json({
      error: {
        code: 'REGISTRATION_FAILED',
        message: 'Registration failed'
      }
    });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      res.status(400).json({
        error: {
          code: 'MISSING_FIELDS',
          message: 'Email and password are required',
          details: {
            email: !email ? 'Email is required' : undefined,
            password: !password ? 'Password is required' : undefined
          }
        }
      });
      return;
    }

    // Login user
    const result = await authService.login(email, password);

    res.status(200).json(result);
  } catch (error) {
    // Handle specific errors
    if (error instanceof Error) {
      if (error.message === 'Invalid credentials') {
        res.status(401).json({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password'
          }
        });
        return;
      }
    }

    // Generic error
    res.status(500).json({
      error: {
        code: 'LOGIN_FAILED',
        message: 'Login failed'
      }
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 * Note: With JWT, logout is primarily handled client-side by removing the token
 * This endpoint exists for consistency and future token blacklisting if needed
 */
router.post('/logout', async (req: Request, res: Response): Promise<void> => {
  // With stateless JWT, logout is handled client-side
  // This endpoint acknowledges the logout request
  res.status(200).json({
    message: 'Logout successful'
  });
});

export default router;
