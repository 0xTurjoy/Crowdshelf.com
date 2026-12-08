import { Link, useNavigate } from "react-router-dom";
import { useCallback, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import useAuth from "../Hooks/useAuth";
import useAxiosPublic from "../Hooks/useAxiosPublic";
import CaptchaBox from "../Components/Security/CaptchaBox";
import TermsModal from "../Components/Legal/TermsModal";

const LoginForm = () => {
  const { signIn, signInWithGoogle } = useAuth();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [termsOpen, setTermsOpen] = useState(false);
  const [errors, setErrors] = useState({});

  const handleCaptchaChange = useCallback((ok) => {
    setCaptchaVerified(ok);
  }, []);

  const handleGoogleLogin = async () => {
    if (!acceptedTerms) {
      return toast.error("Please accept Terms & Conditions first");
    }
    try {
      setLoading(true);
      const res = await signInWithGoogle();
      const gUser = res?.user;
      if (gUser?.email) {
        await axiosPublic.post(`/users/${gUser.email}`, {
          name: gUser.displayName || "CrowdShelf Customer",
          email: gUser.email,
          photoURL: gUser.photoURL || "",
        });
      }
      toast.success("Signed in with Google!");
      setTimeout(() => navigate("/"), 600);
    } catch (err) {
      console.error(err);
      toast.error("Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    const form = event.target;
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || !emailRegex.test(email)) {
      newErrors.email = "Enter a valid email address";
    }
    if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    if (!captchaVerified) {
      newErrors.captcha = "Complete the verification code above";
    }
    if (!acceptedTerms) {
      newErrors.terms = "Please accept Terms & Conditions";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please complete all required fields");
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      await signIn(email, password);
      toast.success("Welcome back to CrowdShelf!");
      form.reset();
      setTimeout(() => navigate("/"), 700);
    } catch (error) {
      console.error(error);
      setCaptchaResetKey((k) => k + 1);
      const msg = error?.message || "";
      if (msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        toast.error("Incorrect email or password");
      } else if (msg.includes("user-not-found")) {
        toast.error("No account found with this email");
      } else {
        toast.error("Login failed — please check your credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-3 sm:px-4 py-8 sm:py-12 bg-oat">
      <div className="w-full max-w-md rounded-2xl border border-warm-stone bg-warm-white shadow-matcha overflow-hidden">
        {/* Top Accent Header */}
        <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-warm-stone bg-soft-stone/50">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-pale-sage px-3 py-1 text-[11px] font-semibold text-matcha mb-2.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Secure Member Sign In
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-moss tracking-tight">
            Welcome Back
          </h2>
          <p className="text-xs sm:text-sm text-olive mt-1">
            Sign in to track orders, manage your profile & wishlist.
          </p>
        </div>

        <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-4">
          {/* EMAIL */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-olive">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-4 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
              />
            </div>
            {errors.email && (
              <p className="text-persimmon text-xs mt-1">{errors.email}</p>
            )}
          </div>

          {/* PASSWORD */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-olive">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-matcha hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative mt-1.5">
              <Lock className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-10 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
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

          {/* CAPTCHA */}
          <div>
            <CaptchaBox
              key={captchaResetKey}
              onVerifyChange={handleCaptchaChange}
            />
            {errors.captcha && (
              <p className="text-persimmon text-xs mt-1">{errors.captcha}</p>
            )}
          </div>

          {/* TERMS */}
          <div>
            <label className="flex items-start gap-2.5 text-xs text-olive cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-warm-stone accent-matcha cursor-pointer"
              />
              <span>
                I agree to CrowdShelf&apos;s{" "}
                <button
                  type="button"
                  onClick={() => setTermsOpen(true)}
                  className="text-matcha font-semibold hover:underline cursor-pointer"
                >
                  Terms &amp; Conditions
                </button>
                .
              </span>
            </label>
            {errors.terms && (
              <p className="text-persimmon text-xs mt-1">{errors.terms}</p>
            )}
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-matcha hover:bg-matcha-hover transition text-white py-2.5 rounded-xl font-semibold text-sm flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-warm-stone" />
            <span className="mx-3 text-[11px] font-medium text-olive uppercase">
              or
            </span>
            <div className="flex-grow border-t border-warm-stone" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full border border-warm-stone bg-warm-white hover:bg-soft-stone/70 transition text-moss py-2.5 rounded-xl font-semibold text-sm flex justify-center items-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            <FcGoogle className="text-lg" />
            Continue with Google
          </button>

          <p className="text-center text-xs sm:text-sm text-olive pt-2 border-t border-warm-stone">
            New to CrowdShelf?
            <Link
              to="/sign-up"
              className="text-matcha font-semibold hover:underline ml-1.5"
            >
              Create Account
            </Link>
          </p>
        </form>
      </div>

      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
};

export default LoginForm;
