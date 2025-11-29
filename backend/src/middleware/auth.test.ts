// Authentication Middleware Tests

import { Request, Response, NextFunction } from 'express';
import { extractUser, requireAuth, requireAdmin } from './auth';
import authService from '../services/authService';
import { User, UserRole } from '../models/user';

// Mock the auth service
jest.mock('../services/authService');

describe('Authentication Middleware', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    // Reset mocks
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    
    mockRequest = {
      headers: {}
    };
    
    mockResponse = {
      status: statusMock,
      json: jsonMock
    };
    
    nextFunction = jest.fn();
    
    jest.clearAllMocks();
  });

  describe('extractUser', () => {
    it('should attach user to request when valid token is provided', async () => {
      const mockUser: User = {
        id: '123',
        email: 'test@example.com',
        passwordHash: 'hash',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.headers = {
        authorization: 'Bearer valid-token'
      };

      (authService.getUserFromToken as jest.Mock).mockResolvedValue(mockUser);

      await extractUser(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(authService.getUserFromToken).toHaveBeenCalledWith('valid-token');
      expect(mockRequest.user).toEqual(mockUser);
      expect(nextFunction).toHaveBeenCalled();
    });

    it('should continue without user when no token is provided', async () => {
      mockRequest.headers = {};

      await extractUser(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(authService.getUserFromToken).not.toHaveBeenCalled();
      expect(mockRequest.user).toBeUndefined();
      expect(nextFunction).toHaveBeenCalled();
    });

    it('should continue without user when token is invalid', async () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid-token'
      };

      (authService.getUserFromToken as jest.Mock).mockResolvedValue(null);

      await extractUser(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(mockRequest.user).toBeUndefined();
      expect(nextFunction).toHaveBeenCalled();
    });

    it('should continue without user when authorization header is malformed', async () => {
      mockRequest.headers = {
        authorization: 'InvalidFormat token'
      };

      await extractUser(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(authService.getUserFromToken).not.toHaveBeenCalled();
      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('requireAuth', () => {
    it('should attach user and call next when valid token is provided', async () => {
      const mockUser: User = {
        id: '123',
        email: 'test@example.com',
        passwordHash: 'hash',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.headers = {
        authorization: 'Bearer valid-token'
      };

      (authService.getUserFromToken as jest.Mock).mockResolvedValue(mockUser);

      await requireAuth(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(authService.getUserFromToken).toHaveBeenCalledWith('valid-token');
      expect(mockRequest.user).toEqual(mockUser);
      expect(nextFunction).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 401 when no authorization header is provided', async () => {
      mockRequest.headers = {};

      await requireAuth(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'MISSING_TOKEN',
          message: 'Authentication token is required'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should return 401 when authorization header does not start with Bearer', async () => {
      mockRequest.headers = {
        authorization: 'Basic some-token'
      };

      await requireAuth(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'MISSING_TOKEN',
          message: 'Authentication token is required'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should return 401 when token is invalid', async () => {
      mockRequest.headers = {
        authorization: 'Bearer invalid-token'
      };

      (authService.getUserFromToken as jest.Mock).mockResolvedValue(null);

      await requireAuth(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should return 401 when getUserFromToken throws an error', async () => {
      mockRequest.headers = {
        authorization: 'Bearer error-token'
      };

      (authService.getUserFromToken as jest.Mock).mockRejectedValue(new Error('Token error'));

      await requireAuth(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'AUTHENTICATION_FAILED',
          message: 'Authentication failed'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });

  describe('requireAdmin', () => {
    it('should call next when user is an admin', () => {
      const mockUser: User = {
        id: '123',
        email: 'admin@example.com',
        passwordHash: 'hash',
        role: UserRole.ADMIN,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.user = mockUser;

      requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(nextFunction).toHaveBeenCalled();
      expect(statusMock).not.toHaveBeenCalled();
    });

    it('should return 403 when user is not an admin', () => {
      const mockUser: User = {
        id: '123',
        email: 'user@example.com',
        passwordHash: 'hash',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.user = mockUser;

      requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'Admin access required'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });

    it('should return 401 when no user is attached to request', () => {
      mockRequest.user = undefined;

      requireAdmin(mockRequest as Request, mockResponse as Response, nextFunction);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: {
          code: 'AUTHENTICATION_REQUIRED',
          message: 'Authentication is required'
        }
      });
      expect(nextFunction).not.toHaveBeenCalled();
    });
  });
});
