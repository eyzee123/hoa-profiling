import { PrismaClient } from '@prisma/client';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { generateToken } from '../../utils/jwt.js';
import {
  ValidationError,
  ConflictError,
  UnauthorizedError,
  NotFoundError,
} from '../../utils/errors.js';

type UserRole = 'HOA_PRESIDENT' | 'HOA_SECRETARY' | 'HOA_TREASURER' | 'SUBDIVISION_ADMIN' | 'BARANGAY_LGU_VIEWER';

const prisma = new PrismaClient();

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  subdivisionId: string;
  role: string;
}

export interface AuthResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  subdivisionId: string;
  token: string;
}

export class AuthService {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Validate input
    if (!data.email || !data.password || !data.firstName || !data.lastName) {
      throw new ValidationError('Missing required fields', {
        required: ['email', 'password', 'firstName', 'lastName'],
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        subdivisionId: data.subdivisionId,
        role: data.role as UserRole,
      },
    });

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      subdivisionId: user.subdivisionId,
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      subdivisionId: user.subdivisionId,
      token,
    };
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    if (!data.email || !data.password) {
      throw new ValidationError('Email and password required');
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await verifyPassword(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('User account is inactive');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
      subdivisionId: user.subdivisionId,
    });

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      subdivisionId: user.subdivisionId,
      token,
    };
  }

  async validateToken(token: string): Promise<AuthResponse | null> {
    try {
      // Token validation happens in middleware
      // This is for additional checks
      return null;
    } catch {
      return null;
    }
  }
}

export default new AuthService();
