
import { useState } from "react";

export default function useAuthForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function clearMessage() {
    setMessage("");
    setIsError(false);
  }

  function showError(text) {
    setMessage(text);
    setIsError(true);
  }

  return {
    showPassword,
    setShowPassword,
    message,
    setMessage,
    isError,
    isLoading,
    setIsLoading,
    clearMessage,
    showError,
  };
}
