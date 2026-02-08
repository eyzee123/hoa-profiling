import { z } from 'zod';

export const PH_PHONE_REGEX = /^(\+63|0)9\d{9}$/;

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  phoneNumber: z.string().regex(PH_PHONE_REGEX, 'Invalid Philippine phone number'),
});

export const homeownerSchema = z.object({
  firstName: z.string().min(2, 'First name is required'),
  lastName: z.string().min(2, 'Last name is required'),
  middleName: z.string().optional(),
  phoneNumber: z.string().regex(PH_PHONE_REGEX, 'Invalid Philippine phone number'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  residencyType: z.enum(['OWNER', 'TENANT', 'CARETAKER']),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
});

export const propertySchema = z.object({
  blockNumber: z.string().min(1, 'Block number is required'),
  lotNumber: z.string().min(1, 'Lot number is required'),
  streetName: z.string().optional(),
  lotAreaSqm: z.number().positive('Lot area must be positive'),
  houseAreaSqm: z.number().positive().optional(),
  houseStatus: z.enum(['OCCUPIED', 'VACANT', 'UNDER_CONSTRUCTION']),
  ownershipStatus: z.enum(['FULLY_PAID', 'MORTGAGE', 'RENTED']),
  description: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type HomeownerFormData = z.infer<typeof homeownerSchema>;
export type PropertyFormData = z.infer<typeof propertySchema>;
