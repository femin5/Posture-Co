import { z } from "zod";

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .min(2, "Name must contain at least 2 characters."),

  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
});

export const addressSchema = z.object({
  address: z
    .string()
    .trim()
    .min(1, "Street address is required.")
    .min(5, "Enter a complete street address."),

  city: z
    .string()
    .trim()
    .min(1, "City is required.")
    .min(2, "City must contain at least 2 characters."),

  postalCode: z
    .string()
    .trim()
    .regex(
      /^[1-9][0-9]{5}$/,
      "Enter a valid 6-digit Indian PIN code."
    ),
});