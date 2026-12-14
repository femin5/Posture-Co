
import { useState } from "react";
import { productSchema } from "../utils/productSchema";

export function useProductForm(initialForm) {
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");

  function updateForm(event) {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));

    setError("");
  }

  function validateForm() {
    const formData = {
      ...form,
      name: String(form.name ?? ""),
      category: String(form.category ?? ""),
      price: form.price,
      stock: form.stock,
      description: String(form.description ?? ""),
      image: String(form.image ?? ""),
      active: Boolean(form.active),
    };

    const result = productSchema.safeParse(formData);

    if (!result.success) {
      const errors = {};

      result.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      });

      setFieldErrors(errors);
      return null;
    }

    setFieldErrors({});
    return result.data;
  }

  function resetForm(nextForm = initialForm) {
    setForm({ ...nextForm });
    setFieldErrors({});
    setError("");
  }

  return {
    form,
    setForm,
    fieldErrors,
    error,
    setError,
    updateForm,
    validateForm,
    resetForm,
  };
}
