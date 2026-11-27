
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import logo from "../assets/images/Logo.png";
import { setUser } from "../app/features/authSlice";
import {
  getUserByEmail,
  registerUser,
} from "../services/authApi";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setIsError(false);

    const formData = new FormData(event.currentTarget);

    const fullName = formData.get("fullName").trim();
    const email = formData.get("email").trim().toLowerCase();
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setIsError(true);
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Those passwords don't match. Please check and try again.");
      setIsError(true);
      return;
    }

    setIsLoading(true);

    try {
      const existingUsers = await getUserByEmail(email);

      if (existingUsers.length > 0) {
        setMessage("An account with this email already exists.");
        setIsError(true);
        return;
      }

      const newUser = await registerUser({
        fullName,
        email,
        password,
        createdAt: new Date().toISOString(),
      });

      const { password: _, ...safeUser } = newUser;

      dispatch(setUser(safeUser));

      navigate("/");
    } catch (error) {
      console.error("Registration failed:", error);
      setMessage("Unable to create your account. Please try again.");
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      <Navbar />

      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 py-12 sm:py-16">
        <section className="w-full max-w-[500px] bg-white px-6 py-8 shadow-[0_12px_50px_rgba(36,40,33,0.06)] sm:px-12 sm:py-10">
          <Link to="/" className="mb-7 flex justify-center">
            <img
              src={logo}
              alt="Posture&Co"
              className="h-10 w-auto object-contain"
            />
          </Link>

          <p className="m-0 text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-[#74776c]">
            Make yourself at home
          </p>

          <h1 className="mb-0 mt-2 text-center font-display text-4xl font-medium tracking-[-0.04em] text-ink">
            Create an account
          </h1>

          <p className="mb-0 mt-3 text-center text-xs leading-6 text-muted">
            A more comfortable workday starts here.
          </p>

          <form className="mt-7 grid gap-4" onSubmit={handleSubmit}>
            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Full name
              <input
                type="text"
                name="fullName"
                autoComplete="name"
                placeholder="Your name"
                required
                className="h-12 w-full border border-[#deddd5] bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
              />
            </label>

            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Email address
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className="h-12 w-full border border-[#deddd5] bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
              />
            </label>

            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Password

              <span className="relative block">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="At least 8 characters"
                  required
                  className="h-12 w-full border border-[#deddd5] bg-transparent px-3 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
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
            </label>

            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Confirm password
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                autoComplete="new-password"
                placeholder="Enter your password again"
                required
                className="h-12 w-full border border-[#deddd5] bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 inline-flex h-12 w-full items-center justify-center gap-3 bg-green px-5 text-xs font-semibold text-white transition-colors hover:bg-[#2f352b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Creating account..." : "Create account"}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>

          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`mt-5 border border-[#e4e2db] bg-[#f8f7f2] p-3 text-center text-[11px] leading-5 ${
                isError ? "text-red-600" : "text-[#65695f]"
              }`}
            >
              {message}
            </p>
          )}

          <p className="mb-0 mt-6 text-center text-xs text-[#73766d]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-green underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Register;
