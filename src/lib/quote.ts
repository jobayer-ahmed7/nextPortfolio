import { z } from "zod";

export const QUOTE_NEEDS = ["Website", "Online store", "Redesign"] as const;
export const QUOTE_SIZES = ["Small", "Medium", "Large"] as const;

export type QuoteNeed = (typeof QUOTE_NEEDS)[number];
export type QuoteSize = (typeof QUOTE_SIZES)[number];

/**
 * Normalizes a phone number to digits with country code.
 * Converts Bangladeshi local numbers (01XXXXXXXXX) to 8801XXXXXXXXX,
 * and strips formatting / leading '+' or '00' from international numbers.
 */
export function normalizePhone(raw: string): string {
  let cleaned = raw.trim().replace(/[\s\-().]/g, "");

  if (cleaned.startsWith("+")) {
    cleaned = cleaned.slice(1);
  } else if (cleaned.startsWith("00")) {
    cleaned = cleaned.slice(2);
  }

  if (/^01\d{9}$/.test(cleaned)) {
    cleaned = `88${cleaned}`;
  }

  return cleaned;
}

/**
 * Validates that a normalized phone number is a valid Bangladeshi or
 * international E.164 digit sequence (8 to 15 digits, no leading zero).
 */
export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^[1-9]\d{7,14}$/.test(normalized);
}

export const quoteSchema = z.object({
  need: z.enum(QUOTE_NEEDS, {
    message: "Please select what you need",
  }),
  size: z.enum(QUOTE_SIZES, {
    message: "Please select project size",
  }),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your WhatsApp number")
    .refine(isValidPhone, {
      message: "Enter a valid WhatsApp number (e.g. 01XXXXXXXXX or +880...)",
    })
    .transform(normalizePhone),
});

export type QuotePayload = z.infer<typeof quoteSchema>;
