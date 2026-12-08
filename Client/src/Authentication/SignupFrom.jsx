import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import {
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import useAuth from "../Hooks/useAuth";
import useAxiosPublic from "../Hooks/useAxiosPublic";
import { toast } from "react-toastify";
import { useCallback, useRef, useState } from "react";
import CaptchaBox from "../Components/Security/CaptchaBox";
import TermsModal from "../Components/Legal/TermsModal";

const SignupFrom = () => {
  const { createUser, updateUserProfile, signInWithGoogle } = useAuth();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();

  const [errors, setErrors] = useState({});

  // OTP STATES
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [emailForOtp, setEmailForOtp] = useState("");
  const [emailExists, setEmailExists] = useState(false);
  const [checkingEmail, setCheckingEmail] = useState(false);
  const lastExistsToastEmailRef = useRef("");

  // TERMS & CAPTCHA
  const [captchaVerified, setCaptchaVerified] = useState(false);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  // LOADING
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);

  // PASSWORD SHOW / HIDE
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleCaptchaChange = useCallback((ok) => {
    setCaptchaVerified(ok);
  }, []);

  const handleGoogleSignup = async () => {
    if (!acceptedTerms) {
      return toast.error("Please accept Terms & Conditions first");
    }
    try {
      setCreatingUser(true);
      const res = await signInWithGoogle();
      const gUser = res?.user;
      if (gUser?.email) {
        await axiosPublic.post(`/users/${gUser.email}`, {
          name: gUser.displayName || "CrowdShelf Customer",
          email: gUser.email,
          photoURL: gUser.photoURL || "",
        });
      }
      toast.success("Signed up with Google!");
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error("Google sign-up failed");
    } finally {
      setCreatingUser(false);
    }
  };

  const checkEmailAvailability = async (email, showToast = false) => {
    if (!email) return false;
    try {
      setCheckingEmail(true);
      const emailCheckRes = await axiosPublic.post("/users/check-email", {
        email,
      });
      const exists = Boolean(emailCheckRes?.data?.exists);
      setEmailExists(exists);

      if (exists) {
        setOtpSent(false);
        setOtpVerified(false);
        if (showToast && lastExistsToastEmailRef.current !== email) {
          toast.error("This email is already registered. Use another email.");
          lastExistsToastEmailRef.current = email;
        }
      } else if (lastExistsToastEmailRef.current === email) {
        lastExistsToastEmailRef.current = "";
      }

      return exists;
    } catch {
      return false;
    } finally {
      setCheckingEmail(false);
    }
  };

  // SEND OTP
  const sendOTP = async () => {
    const cleanEmail = emailForOtp.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return toast.error("Enter a valid email address first");
    }

    try {
      setSendingOtp(true);
      const unavailable = await checkEmailAvailability(cleanEmail, true);
      if (unavailable) return;

      await axiosPublic.post("/send-otp", { email: cleanEmail });
      toast.success("Verification code sent to your email");
      setOtpSent(true);
    } catch {
      toast.error("Failed to send verification code");
    } finally {
      setSendingOtp(false);
    }
  };

  // VERIFY OTP
  const verifyOTP = async () => {
    if (!otpCode.trim()) return toast.error("Enter the 6-digit OTP");

    try {
      setVerifyingOtp(true);
      const res = await axiosPublic.post("/verify-otp", {
        email: emailForOtp.trim(),
        otp: otpCode.trim(),
      });

      if (res.data.success) {
        toast.success("Email verified successfully");
        setOtpVerified(true);
      } else {
        toast.error("Invalid verification code");
      }
    } catch {
      toast.error("OTP verification failed");
    } finally {
      setVerifyingOtp(false);
    }
  };

  // SIGNUP SUBMIT
  const handleSignup = async (event) => {
    event.preventDefault();

    const form = event.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 3) newErrors.name = "Name must be at least 3 characters";
    if (!emailRegex.test(email)) newErrors.email = "Enter a valid email";
    if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/\d/.test(password)) {
      newErrors.password = "Password must include at least one number";
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!captchaVerified) {
      newErrors.captcha = "Complete human verification";
    }
    if (!acceptedTerms) {
      newErrors.terms = "You must accept the Terms & Conditions";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the highlighted fields");
      return;
    }

    if (!otpVerified) {
      return toast.error("Verify your email OTP before creating account");
    }

    setErrors({});
    setCreatingUser(true);

    try {
      const unavailable = await checkEmailAvailability(email, true);
      if (unavailable) return;

      await createUser(email, password);
      await updateUserProfile(name, null);

      await axiosPublic.post(`/users/${email}`, {
        name,
        email,
        photoURL: "",
      });

      toast.success("Account created successfully!");
      form.reset();
      navigate("/");
    } catch (error) {
      setCaptchaResetKey((k) => k + 1);
      toast.error(error.message || "Signup failed");
    } finally {
      setCreatingUser(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-oat px-3 sm:px-4 py-8 sm:py-12">
      <div className="w-full max-w-4xl rounded-2xl border border-warm-stone bg-warm-white shadow-matcha grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* LEFT BRAND / BENEFITS PANEL */}
        <div className="lg:col-span-5 bg-soft-stone/75 border-b lg:border-b-0 lg:border-r border-warm-stone p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-sage px-3 py-1 text-[11px] font-semibold text-matcha">
              <Sparkles className="w-3.5 h-3.5" />
              Join CrowdShelf
            </span>
            <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-moss tracking-tight">
              Create your account
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-olive leading-relaxed">
              Verify your email once and enjoy quick checkout, real-time order tracking, and full profile control.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-moss">
            <div className="flex items-center gap-2.5 rounded-xl bg-warm-white border border-warm-stone p-3">
              <CheckCircle2 className="w-4 h-4 text-matcha shrink-0" />
              <span>Email OTP + CAPTCHA protected signup</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-warm-white border border-warm-stone p-3">
              <CheckCircle2 className="w-4 h-4 text-matcha shrink-0" />
              <span>Customize photo, phone &amp; delivery address anytime in Profile</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-xl bg-warm-white border border-warm-stone p-3">
              <CheckCircle2 className="w-4 h-4 text-matcha shrink-0" />
              <span>Fast delivery &amp; 7-day easy returns</span>
            </div>
          </div>
        </div>

        {/* RIGHT SIGNUP FORM */}
        <div className="lg:col-span-7 p-6 sm:p-8">
          <form onSubmit={handleSignup} className="space-y-4">
            {/* NAME */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-olive">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-4 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
                />
              </div>
              {errors.name && (
                <p className="text-persimmon text-xs mt-1">{errors.name}</p>
              )}
            </div>

            {/* EMAIL + OTP BUTTON */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wide text-olive">
                Email Address &amp; Verification
              </label>
              <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    onChange={(e) => {
                      setEmailForOtp(e.target.value);
                      setEmailExists(false);
                    }}
                    onBlur={(e) =>
                      checkEmailAvailability(e.target.value.trim(), true)
                    }
                    disabled={otpVerified}
                    className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-4 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none disabled:bg-soft-stone/50"
                  />
                </div>

                {!otpVerified && (
                  <button
                    type="button"
                    onClick={sendOTP}
                    disabled={sendingOtp || checkingEmail || emailExists}
                    className="px-4 py-2.5 rounded-xl bg-persimmon hover:bg-persimmon-hover text-white text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    {sendingOtp || checkingEmail
                      ? "Sending..."
                      : emailExists
                        ? "Email Exists"
                        : otpSent
                          ? "Resend OTP"
                          : "Send OTP"}
                  </button>
                )}
              </div>
              {errors.email && (
                <p className="text-persimmon text-xs mt-1">{errors.email}</p>
              )}
            </div>

            {/* MODERN OTP VERIFICATION BOX */}
            {otpSent && (
              <div className="rounded-xl border border-matcha/30 bg-pale-sage/45 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-matcha">
                    <ShieldCheck className="w-4 h-4" />
                    Email Verification Code
                  </span>
                  {otpVerified && (
                    <span className="text-[11px] font-semibold bg-matcha text-white px-2.5 py-0.5 rounded-full">
                      Verified
                    </span>
                  )}
                </div>

                {!otpVerified && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit OTP"
                      className="flex-1 bg-warm-white text-moss border border-warm-stone px-3.5 py-2 text-sm tracking-widest font-semibold rounded-xl outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    />
                    <button
                      type="button"
                      onClick={verifyOTP}
                      disabled={verifyingOtp}
                      className="px-4 py-2 rounded-xl bg-matcha hover:bg-matcha-hover text-white text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                    >
                      {verifyingOtp ? "Verifying..." : "Verify"}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* PASSWORDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-olive">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    disabled={!otpVerified}
                    onFocus={() =>
                      !otpVerified && toast.info("Verify email OTP first")
                    }
                    placeholder="Min 6 chars + number"
                    className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-9 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none disabled:bg-soft-stone/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-olive hover:text-matcha"
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-persimmon text-xs mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-olive">
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="w-4 h-4 text-olive absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    disabled={!otpVerified}
                    onFocus={() =>
                      !otpVerified && toast.info("Verify email OTP first")
                    }
                    placeholder="Re-enter password"
                    className="w-full bg-warm-white text-moss border border-warm-stone pl-10 pr-9 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none disabled:bg-soft-stone/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-olive hover:text-matcha"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-persimmon text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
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

            {/* TERMS & CONDITIONS */}
            <div>
              <label className="flex items-start gap-2.5 text-xs text-olive cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 rounded border-warm-stone accent-matcha cursor-pointer"
                />
                <span>
                  I accept CrowdShelf&apos;s{" "}
                  <button
                    type="button"
                    onClick={() => setTermsOpen(true)}
                    className="text-matcha font-semibold hover:underline cursor-pointer"
                  >
                    Terms &amp; Conditions
                  </button>{" "}
                  and privacy policy.
                </span>
              </label>
              {errors.terms && (
                <p className="text-persimmon text-xs mt-1">{errors.terms}</p>
              )}
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={!otpVerified || creatingUser}
              className="w-full bg-matcha hover:bg-matcha-hover transition text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center cursor-pointer disabled:opacity-55"
            >
              {creatingUser ? "Creating Account..." : "Create Account"}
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
              onClick={handleGoogleSignup}
              disabled={creatingUser}
              className="w-full border border-warm-stone bg-warm-white hover:bg-soft-stone/70 transition text-moss py-2.5 rounded-xl font-semibold text-sm flex justify-center items-center gap-2.5 cursor-pointer disabled:opacity-60"
            >
              <FcGoogle className="text-lg" />
              Sign Up with Google
            </button>
          </form>

          <p className="text-xs sm:text-sm text-olive mt-5 text-center pt-4 border-t border-warm-stone">
            Already have an account?
            <Link
              to="/login"
              className="text-matcha font-semibold hover:underline ml-1.5"
            >
              Sign in now
            </Link>
          </p>
        </div>
      </div>

      <TermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
};

export default SignupFrom;
