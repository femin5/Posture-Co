
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import logo from "../../assets/images/Logo.png";
import { signInAdmin } from "../services/adminAuth";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setMessage("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    const result = loginSchema.safeParse(form);

    if (!result.success) {
      const fieldErrors = {};

      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);

    try {
      const isValidAdmin = signInAdmin(
        result.data.email,
        result.data.password
      );

      if (!isValidAdmin) {
        setMessage("Incorrect administrator email or password.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch {
      setMessage("Unable to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 pb-14 pt-[123px] sm:px-5 sm:pb-20 sm:pt-[158px]">
        <section className="w-full max-w-[460px] bg-white px-6 py-9 shadow-[0_12px_50px_rgba(36,40,33,0.06)] sm:px-12 sm:py-12">
          <Link to="/" className="mb-8 flex justify-center">
            <img
              src={logo}
              alt="Posture&Co"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <p className="m-0 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
            Posture&Co · Administration
          </p>

          <h1 className="mb-0 mt-2 text-center font-display text-4xl font-medium tracking-[-0.04em] text-ink">
            Admin sign in
          </h1>

          <p className="mb-0 mt-3 text-center text-xs leading-6 text-muted">
            Manage your products, orders, customers and inventory.
          </p>

          <form
            className="mt-8 grid gap-5"
            onSubmit={handleSubmit}
            noValidate
          >
            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Administrator email

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="username"
                placeholder="admin@postureco.com"
                aria-invalid={Boolean(errors.email)}
                className={`h-12 w-full border ${
                  errors.email
                    ? "border-red-500"
                    : "border-[#deddd5]"
                } bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]`}
              />

              {errors.email && (
                <span role="alert" className="text-xs font-normal text-red-600">
                  {errors.email}
                </span>
              )}
            </label>

            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Password

              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  className={`h-12 w-full border ${
                    errors.password
                      ? "border-red-500"
                      : "border-[#deddd5]"
                  } bg-transparent px-3 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#7c8076] hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </span>

              {errors.password && (
                <span role="alert" className="text-xs font-normal text-red-600">
                  {errors.password}
                </span>
              )}
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 inline-flex h-12 w-full items-center justify-center gap-3 bg-green px-5 text-xs font-semibold text-beige transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : "Sign in to dashboard"}

              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {message && (
            <p
              role="alert"
              className="mt-5 border border-red-200 bg-red-50 p-3 text-center text-[11px] leading-5 text-red-700"
            >
              {message}
            </p>
          )}

          <p className="mb-0 mt-7 text-center text-xs text-[#73766d]">
            <Link
              to="/"
              className="font-semibold text-green underline underline-offset-4"
            >
              Back to storefront
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AdminLogin;
