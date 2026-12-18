import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80, 'Name must be under 80 characters.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.'),
  provider: z.string().trim().max(40).optional().default('LESCO'),
  city: z.string().trim().max(60).optional().default('Lahore'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const settingsUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80).optional(),
  city: z.string().trim().max(60).optional(),
  provider: z.string().trim().max(40).optional(),
  meterNumber: z.string().trim().max(40).optional(),
  language: z.enum(['en', 'ur']).optional(),
  appliances: z
    .array(z.string().trim().min(1).max(60))
    .max(30, 'You can save up to 30 appliances.')
    .optional(),
});

export const billUpdateSchema = z.object({
  notes: z.string().trim().max(1000, 'Notes must be 1000 characters or fewer.'),
});

export const billFeedbackSchema = z.object({
  accurate: z.boolean(),
  comment: z.string().trim().max(500, 'Comment must be 500 characters or fewer.').optional().default(''),
});

export const adminUserRoleUpdateSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required.'),
  role: z.enum(['user', 'admin']),
});

export const adminUserDeleteSchema = z.object({
  userId: z.string().trim().min(1, 'User ID is required.'),
});

export const manualBillInputSchema = z.object({
  rawText: z
    .string()
    .trim()
    .min(10, 'Please enter at least 10 characters of bill text or details.')
    .max(10000, 'Bill text is too long (maximum 10,000 characters).'),
  language: z.enum(['en', 'ur']).optional(),
});

export const applianceTipSchema = z.object({
  appliance: z.string().trim().min(1).max(80),
  action: z.string().trim().min(3).max(240),
  estimatedKwhSaved: z.coerce.number().min(0).max(1000),
  estimatedRsSaved: z.coerce.number().min(0).max(500000),
});

/**
 * Strict Zod schema used in Step 5 of the Level 3 AI pipeline
 * to verify every structured JSON response from Google Gemini.
 */
export const aiAnalysisOutputSchema = z.object({
  billingMonth: z.string().trim().min(2).max(50),
  provider: z.string().trim().min(2).max(50),
  unitsConsumed: z.coerce.number().min(0).max(50000),
  totalAmount: z.coerce.number().min(0).max(5000000),
  peakUnits: z.coerce.number().min(0).max(50000).optional().default(0),
  offPeakUnits: z.coerce.number().min(0).max(50000).optional().default(0),
  slabStatus: z.enum(['Safe', 'Near Limit', 'Crossed']),
  unitsRemainingBefore200: z.coerce.number().min(0).max(200),
  summary: z.string().trim().min(10).max(800),
  slabWarning: z.string().trim().min(5).max(500),
  historyComparison: z.object({
    comparedToMonth: z.string().trim().max(50).nullable().optional().default(null),
    unitsDelta: z.coerce.number().nullable().optional().default(null),
    percentChange: z.coerce.number().nullable().optional().default(null),
    insight: z.string().trim().min(5).max(500),
  }),
  appliancePlan: z.array(applianceTipSchema).min(1).max(6),
});

export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

/**
 * Validates uploaded image magic bytes so renamed non-image files are rejected.
 */
export function hasValidImageSignature(buffer, mimeType) {
  if (!buffer || buffer.length < 8) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  return false;
}
