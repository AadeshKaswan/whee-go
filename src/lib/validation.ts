import { z } from 'zod';
import { istInputsToUtcIso } from './ist';

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
    universityEmail: z.string().trim().email('Enter a valid university email address'),
    universityIdNumber: z
      .string()
      .trim()
      .min(4, 'Enter your official JECRC University ID / Roll Number')
      .max(32),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^[+]?[0-9\s-]{10,15}$/, 'Enter a valid 10-digit Indian or international mobile number'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[0-9]/, 'Include at least one number'),
    confirmPassword: z.string(),
    department: z.string().trim().min(2, 'Department is required'),
    accountType: z.enum(['student', 'faculty']),
    semester: z.string().optional(),
    designation: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine(
    (data) =>
      data.accountType !== 'student' ||
      (typeof data.semester === 'string' && data.semester.trim().length > 0),
    {
      message: 'Current semester is required for students',
      path: ['semester'],
    }
  )
  .refine(
    (data) =>
      data.accountType !== 'faculty' ||
      (typeof data.designation === 'string' && data.designation.trim().length > 0),
    {
      message: 'Designation is required for faculty members',
      path: ['designation'],
    }
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const rideSchema = z
  .object({
    startingLocation: z
      .string()
      .trim()
      .min(2, 'Starting location is required')
      .max(120, 'Keep location concise'),
    destination: z
      .string()
      .trim()
      .min(2, 'Destination is required')
      .max(120, 'Keep destination concise'),
    departureDate: z.string().min(1, 'Departure date is required'),
    departureTime: z.string().min(1, 'Departure time is required'),
    maxGroupSize: z.coerce
      .number()
      .int()
      .min(2, 'Group size must be at least 2 (including you)')
      .max(12, 'Maximum group size is 12'),
    deadlineMinutes: z.coerce
      .number()
      .int()
      .min(5, 'Confirmation deadline must be at least 5 minutes')
      .max(1440, 'Confirmation deadline cannot exceed 24 hours'),
    transportPreference: z.enum(['Taxi', 'Auto', 'Personal Vehicle', 'Other']),
    additionalMessage: z.string().trim().max(280, 'Keep message under 280 characters').optional(),
  })
  .refine(
    (data) => {
      try {
        const depIso = istInputsToUtcIso(data.departureDate, data.departureTime);
        return new Date(depIso).getTime() > Date.now() + 60_000;
      } catch {
        return false;
      }
    },
    {
      message: 'Departure date and time (IST) must be in the future',
      path: ['departureTime'],
    }
  );

export type RideFormValues = z.infer<typeof rideSchema>;

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  department: z.string().trim().min(2, 'Department is required'),
  semester: z.string().optional(),
  designation: z.string().optional(),
  sharePhoneWithConnections: z.boolean(),
});

export type ProfileUpdateValues = z.infer<typeof profileUpdateSchema>;

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  reviewContent: z.string().trim().max(500).optional(),
});

export const reportSchema = z.object({
  category: z.enum([
    'Inappropriate Behaviour',
    'No-Show / Unresponsive',
    'Misleading Ride Info',
    'Harassment or Safety Concern',
    'Spam / Fake Profile',
    'Other',
  ]),
  description: z.string().trim().min(10, 'Please provide at least 10 characters of context').max(1000),
});

export const feedbackSchema = z.object({
  category: z.enum(['general', 'bug', 'feature', 'ux']),
  subject: z.string().trim().min(3, 'Subject is required').max(120),
  message: z.string().trim().min(10, 'Please describe your feedback in at least 10 characters').max(1500),
});
