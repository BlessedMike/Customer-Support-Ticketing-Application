// User model types and interfaces

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin'
}

export interface User {
  id: string;              // UUID
  email: string;           // Unique, validated email
  passwordHash: string;    // Bcrypt hashed password
  role: UserRole;          // 'user' | 'admin'
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserData {
  email: string;
  passwordHash: string;
  role?: UserRole;
}
