
import { z } from "zod";

export const checkoutSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address"),

  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .min(2, "First name must contain at least 2 characters"),

  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .min(2, "Last name must contain at least 2 characters"),

  address: z
    .string()
    .trim()
    .min(1, "Street address is required")
    .min(5, "Enter a complete street address"),

  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .min(2, "City must contain at least 2 characters"),

  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code"),
});
