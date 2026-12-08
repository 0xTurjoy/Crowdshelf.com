import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";
import useAuth from "../Hooks/useAuth";
import CaptchaBox from "../Components/Security/CaptchaBox";

const ForgotPassword = () => {
  const { resetPasswordByEmail } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [error, setError] = useState("");

  const handleCaptchaChange = useCallback((ok) => {
    setCaptchaVerified(ok);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      setError("Enter a valid email address");
      return toast.error("Enter a valid email address");
    }

    if (!captchaVerified) {
      setError("Complete human verification first");
      return toast.error("Please enter the verification code");
    }

    try {
      setLoading(true);
      await resetPasswordByEmail(email.trim());
      toast.success("Password reset link sent to your email");
      setEmail("");
      setCaptchaResetKey((k) => k + 1);
    } catch (err) {
      console.error(err);
      toast.error("Failed to send reset link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex justify-center items-center px-3 sm:px-4 py-8 bg-oat">
      <div className="bg-warm-white border border-warm-stone rounded-2xl shadow-matcha w-full max-w-md overflow-hidden">
        <div className="px-6 sm:px-8 pt-7 pb-5 border-b border-warm-stone bg-soft-stone/50">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-pale-sage px-3 py-1 text-[11px] font-semibold text-matcha mb-2.5">
            <KeyRound className="w-3.5 h-3.5" />
            Account Recovery
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-moss">
            Reset Password
          </h2>
          <p className="text-olive text-xs sm:text-sm mt-1">
            Enter your CrowdShelf email to receive a secure password reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wide text-olive">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-4 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
              />
            </div>
            {error && <p className="text-persimmon text-xs mt-1">{error}</p>}
          </div>

          <CaptchaBox
            key={captchaResetKey}
            onVerifyChange={handleCaptchaChange}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-matcha hover:bg-matcha-hover transition text-white py-2.5 rounded-xl text-sm font-semibold flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? "Sending Link..." : "Send Reset Link"}
          </button>

          <div className="text-center pt-3 border-t border-warm-stone">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-matcha font-semibold hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
