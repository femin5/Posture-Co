
import { useState } from "react";

function useForm(initialValues, onSubmit, schema = null) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;

    setFieldValue(name, value);
  }

  function setFieldValue(name, value) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => {
      if (!prev[name]) return prev;

      const updatedErrors = { ...prev };
      delete updatedErrors[name];
      return updatedErrors;
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (!schema) {
      onSubmit(form);
      return;
    }

    const result = schema.safeParse(form);

    if (!result.success) {
      const fieldErrors = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (field && !fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    onSubmit(result.data);
  }

  return {
    form,
    errors,
    handleChange,
    handleSubmit,
    setFieldValue,
  };
}

export default useForm;
