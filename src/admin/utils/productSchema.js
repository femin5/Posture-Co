
import { z } from "zod";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must contain at least 2 characters."),

  category: z
    .string()
    .min(1, "Please select a category."),

  price: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === ""
        ? Number.NaN
        : Number(value),
    z
      .number()
      .finite("Enter a valid price.")
      .positive("Price must be greater than zero.")
  ),

  stock: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === ""
        ? Number.NaN
        : Number(value),
    z
      .number()
      .finite("Enter a valid quantity.")
      .int("Quantity must be a whole number.")
      .nonnegative("Quantity cannot be negative.")
  ),

  description: z
    .string()
    .trim()
    .min(1, "Please enter a product description."),

  image: z
    .string()
    .trim()
    .min(1, "Please upload a product image or enter an image URL."),

  badge: z.string().trim(),

  active: z.boolean(),
});
