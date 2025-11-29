// Authentication Service
// Handles user registration, login, and JWT token management

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User, UserRole } from '../models/user';
import userRepository from '../repositories/userRepository';
import { validateEmail, validatePassword } from '../utils/validation';

const SALT_ROUNDS = 10;
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';
const JWT_EXPIRATION = '24h';

export interface LoginResponse {
  token: string;
  user: Omit<User, 'passwordHash'>;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export class AuthService {
  /**
   * Hash a password using bcrypt
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, SALT_ROUNDS);
  }

  /**
   * Compare a plain text password with a hashed password
   */
  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  /**
   * Generate a JWT token for a user
   */
  generateToken(user: User): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
  }

  /**
   * Verify and decode a JWT token
   */
  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Register a new user
   * Validates email and password, checks for duplicates, and creates user with hashed password
   */
  async register(email: string, password: string, role: UserRole = UserRole.USER): Promise<User> {
    // Validate email format
    if (!validateEmail(email)) {
      throw new Error('Invalid email format');
    }

    // Validate password strength
    if (!validatePassword(password)) {
      throw new Error('Password must be at least 8 characters with mixed case and numbers');
    }

    // Check for duplicate email
    const existingUser = await userRepository.getUserByEmail(email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await this.hashPassword(password);

    // Create user
    const user = await userRepository.createUser({
      email,
      passwordHash,
      role
    });

    return user;
  }

  /**
   * Login a user with email and password
   * Returns JWT token and user information on success
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    // Get user by email
    const user = await userRepository.getUserByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await this.comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = this.generateToken(user);

    // Return token and user (without password hash)
    const { passwordHash, ...userWithoutPassword } = user;
    return {
      token,
      user: userWithoutPassword
    };
  }

  /**
   * Get user from token
   */
  async getUserFromToken(token: string): Promise<User | null> {
    try {
      const payload = this.verifyToken(token);
      return await userRepository.getUserById(payload.userId);
    } catch (error) {
      return null;
    }
  }
}

export default new AuthService();
