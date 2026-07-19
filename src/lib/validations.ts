import { z } from "zod";

/** Reusable password policy: 8+ chars, upper, lower, number. */
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long")
  .regex(/[a-z]/, "Must include a lowercase letter")
  .regex(/[A-Z]/, "Must include an uppercase letter")
  .regex(/[0-9]/, "Must include a number");

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address");

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your name").max(80),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    // Honeypot — must stay empty (bots fill it in).
    company: z.string().max(0).optional().default(""),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
});

export const fundWalletSchema = z.object({
  amount: z.coerce
    .number()
    .int("Amount must be a whole number")
    .min(100, "Minimum funding is ₦100")
    .max(5_000_000, "Amount exceeds the limit"),
});

export const purchaseSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(4, "Add a short subject").max(120),
  message: z.string().trim().min(10, "Describe your issue").max(2000),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const ticketReplySchema = z.object({
  ticketId: z.string().uuid(),
  body: z.string().trim().min(1).max(2000),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: emailSchema,
  message: z.string().trim().min(10).max(2000),
  company: z.string().max(0).optional().default(""), // honeypot
});

// ── Admin ──────────────────────────────────────────────────
export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  description: z.string().trim().max(4000).optional().default(""),
  price: z.coerce.number().min(0),
  categoryId: z.string().uuid().nullable().optional(),
  imageUrl: z.string().url().nullable().optional().or(z.literal("")),
  status: z.enum(["active", "inactive", "sold_out"]).default("active"),
  autoDelivery: z.boolean().default(true),
  featured: z.boolean().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  description: z.string().trim().max(500).optional().default(""),
  icon: z.string().max(40).optional().default(""),
});

export const stockUploadSchema = z.object({
  productId: z.string().uuid(),
  // One secret per line.
  secrets: z.string().trim().min(1, "Paste at least one key"),
});

export const adjustWalletSchema = z.object({
  userId: z.string().uuid(),
  amount: z.coerce.number(),
  reason: z.string().trim().min(3).max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
