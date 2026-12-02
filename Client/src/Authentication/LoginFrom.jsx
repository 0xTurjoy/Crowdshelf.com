import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import useAuth from "../Hooks/useAuth";

const LoginForm = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [errors, setErrors] = useState({});

  const handleLogin = async (event) => {
    event.preventDefault();

    const form = event.target;
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    let newErrors = {};

    // ---------- VALIDATIONS ----------

    if (!email) {
      newErrors.email = "Email is required";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix form errors");
      return;
    }

    setErrors({});
    setLoading(true);

    // ---------- LOGIN ----------
    try {
      await signIn(email, password);

      toast.success("Login successful!");

      // ⏳ 4 seconds loading then redirect to Home
      setTimeout(() => {
        navigate("/");
      }, 4000);

      form.reset();
    } catch (error) {
      console.error(error);

      const msg = error?.message || "";

      if (msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        toast.error("Incorrect password");
      } else if (msg.includes("user-not-found")) {
        toast.error("No account found with this email");
      } else {
        toast.error("Enter valid email and password");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center px-4 bg-oat">
      <div className="bg-warm-white border border-warm-stone rounded-xl shadow-matcha w-full max-w-md p-8">

        <h2 className="text-3xl font-bold text-moss text-center mb-1">
          Log In to CrowdShelf
        </h2>

        <p className="text-center text-olive text-sm mb-6">
          Welcome back! Please enter your account details
        </p>

        <form onSubmit={handleLogin} className="space-y-4">

          {/* EMAIL */}
          <div>
            <label className="text-sm font-semibold text-moss">
              Email Address
            </label>

            <input
              name="email"
              type="email"
              placeholder="Enter email address"
              className="mt-1 w-full bg-warm-white text-moss border border-warm-stone px-4 py-2.5 rounded-lg focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
            />

            {errors.email && (
              <p className="text-persimmon text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm font-semibold text-moss">
              Password
            </label>

            <div className="relative mt-1">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full bg-warm-white text-moss border border-warm-stone pl-4 pr-10 py-2.5 rounded-lg focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-olive hover:text-matcha cursor-pointer"
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            {errors.password && (
              <p className="text-persimmon text-xs mt-1">{errors.password}</p>
            )}
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-matcha hover:bg-matcha-hover transition text-white py-2.5 rounded-xl font-semibold flex justify-center items-center gap-2 cursor-pointer"
          >
            {loading && (
              <span className="loading loading-infinity loading-lg"></span>
            )}
            Log In
          </button>
        </form>

        {/* Forgot password */}
        <div className="text-center mt-3">
          <Link to="/forgot-password" className="text-sm text-matcha hover:underline">
            Forgotten password?
          </Link>
        </div>

        {/* Signup link */}
        <p className="text-center text-sm text-olive mt-6">
          Don’t have an account?
          <Link to="/sign-up" className="text-matcha font-semibold hover:underline ml-1">
            Sign up now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
