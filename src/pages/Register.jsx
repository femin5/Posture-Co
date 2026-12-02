
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import logo from "../assets/images/Logo.png";
import { setUser } from "../app/features/authSlice";
import { getUserByEmail, registerUser} from "../services/authApi";
import useAuthForm from "../hooks/useAuthForm";
import useForm from "../hooks/useForm";

function Register() {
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

    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (password.length < 8) {
      showError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showError(
        "Those passwords don't match. Please check and try again."
      );
      return;
    }

    setIsLoading(true);

    try {
      const existingUsers = await getUserByEmail(email);

      if (existingUsers.length > 0) {
        showError("An account with this email already exists.");
        return;
      }

      const newUser = await registerUser({
        fullName,
        email,
        password,
        createdAt: new Date().toISOString(),
      });

      const safeUser = { ...newUser };
      delete safeUser.password;

      dispatch(setUser(safeUser));
      navigate("/");
    } catch (error) {
      console.error("Registration failed:", error);
      showError("Unable to create your account. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const { form, handleChange, handleSubmit } = useForm(
    {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
    handleFormSubmit
  );

  return (
    <div>
      <Navbar />

      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 pb-12 pt-[115px] min-[651px]:pb-16 min-[651px]:pt-[142px]">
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
                value={form.fullName}
                onChange={handleChange}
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
                value={form.email}
                onChange={handleChange}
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
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  placeholder="At least 8 characters"
                  required
                  className="h-12 w-full border border-[#deddd5] bg-transparent px-3 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((visible) => !visible)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#7c8076] hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </span>
            </label>

            <label className="grid gap-2 text-[11px] font-medium text-[#55594f]">
              Confirm password
              <input
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                placeholder="Enter your password again"
                required
                className="h-12 w-full border border-[#deddd5] bg-transparent px-3 text-sm text-ink outline-none transition-colors placeholder:text-[#a2a39b] focus:border-[#737b69]"
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-1 inline-flex h-12 w-full items-center justify-center gap-3 bg-green px-5 text-xs font-semibold text-black"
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
