
import { useState } from "react";

function useForm(initialValues, onSubmit) {
  const [form, setForm] = useState(initialValues);

  function handleChange(e) {
      const name=e.target.name
      const value=e.target.value
      
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(form);
  }

  return {
    form,
    handleChange,
    handleSubmit,
  };
}

export default useForm;
