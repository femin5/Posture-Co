import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import logo from "../assets/images/Logo.png";
import { loginSchema } from "../schemas/loginSchema";
import { setUser } from "../app/features/authSlice";
import { getUserByEmail } from "../services/authApi";
import useAuthForm from "../hooks/useAuthForm";
import useForm from "../hooks/useForm";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    showPassword,
    setShowPassword,
    message,
    isError,
    isLoading,
    setIsLoading,
    clearMessage,
    showError,
  } = useAuthForm();



async function handleFormSubmit(formData) {
  clearMessage();

  const email = formData.email.toLowerCase().trim();
  const password = formData.password;

  setIsLoading(true);

  try {
    const users = await getUserByEmail(email);

    if (users.length === 0) {
      showError("No account found with this email address.");
      return;
    }

    const user = users[0];

    if (user.isBlocked === true) {
      showError("Your account has been blocked. Please contact support.");
      return;
    }

    if (user.password !== password) {
      showError("Incorrect password. Please try again.");
      return;
    }

    const { password: _, ...safeUser } = user;

    dispatch(setUser(safeUser));
    navigate("/");
  } catch (error) {
    console.error("Login failed:", error);
    showError("Unable to sign in. Please try again.");
  } finally {
    setIsLoading(false);
  }
}


  const { form, errors, handleChange, handleSubmit } = useForm(
  {
    email: "",
    password: "",
  },
  handleFormSubmit,
  loginSchema
);

  return (
    <div>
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
            Welcome back
          </p>

          <h1 className="mb-0 mt-2 text-center font-display text-4xl font-medium tracking-[-0.04em] text-ink">
            Sign in to your account
          </h1>

          <p className="mb-0 mt-3 text-center text-xs leading-6 text-muted">
            Your favourite pieces are just around the corner.
          </p>

          <form
              className="mt-8 grid gap-5"
              onSubmit={handleSubmit}
              noValidate
            >
            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Email address
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
                className={`h-12 w-full border ${
                  errors.email ? "border-red-500" : "border-[#deddd5]"
                } bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]`}
              />

              {errors.email && (
                <span className="text-xs font-normal text-red-600" role="alert">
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
                  aria-describedby={
                    errors.password ? "password-error" : undefined
                  }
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
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>

              {errors.password && (
                <span
                  id="password-error"
                  className="text-xs font-normal text-red-600"
                  role="alert"
                >
                  {errors.password}
                </span>
              )}
            </label>


            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 inline-flex h-12 w-full items-center justify-center gap-3 bg-green px-5 text-xs font-semibold text-beige transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Signing in..." : "Sign in"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`mt-5 border p-3 text-center text-[11px] leading-5 ${
                isError
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-[#e4e2db] bg-[#f8f7f2] text-[#65695f]"
              }`}
            >
              {message}
            </p>
          )}

          <p className="mb-0 mt-7 text-center text-xs text-[#73766d]">
            New to Posture&Co?{" "}
            <Link
              to="/register"
              className="font-semibold text-green underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Login;
