// Authentication Middleware
// Handles JWT verification, user extraction, and role-based access control

import { Request, Response, NextFunction } from 'express';
import authService from '../services/authService';
import { User, UserRole } from '../models/user';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

/**
 * Extract user from JWT token and attach to request
 * Does not fail if token is missing or invalid - just doesn't attach user
 */
export async function extractUser(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Get user from token
    const user = await authService.getUserFromToken(token);
    if (user) {
      req.user = user;
    }
    
    next();
  } catch (error) {
    // Don't fail - just continue without user
    next();
  }
}

/**
 * Require authentication - verify JWT token and attach user to request
 * Fails with 401 if token is missing or invalid
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: {
          code: 'MISSING_TOKEN',
          message: 'Authentication token is required'
        }
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token and get user
    const user = await authService.getUserFromToken(token);
    if (!user) {
      res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      return;
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({
      error: {
        code: 'AUTHENTICATION_FAILED',
        message: 'Authentication failed'
      }
    });
  }
}

/**
 * Require admin role - must be used after requireAuth
 * Fails with 403 if user is not an admin
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  // Check if user is attached (should be done by requireAuth)
  if (!req.user) {
    res.status(401).json({
      error: {
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Authentication is required'
      }
    });
    return;
  }

  // Check if user has admin role
  if (req.user.role !== UserRole.ADMIN) {
    res.status(403).json({
      error: {
        code: 'INSUFFICIENT_PERMISSIONS',
        message: 'Admin access required'
      }
    });
    return;
  }

  next();
}
