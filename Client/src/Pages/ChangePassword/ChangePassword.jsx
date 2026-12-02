import { useState } from "react";
import { toast } from "react-toastify";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
import useAuth from "../../Hooks/useAuth";

const ChangePassword = () => {
  const { changeUserPassword } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const passwordStrength =
    newPassword.length >= 10
      ? "strong"
      : newPassword.length >= 6
      ? "medium"
      : "weak";

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("All fields are required");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);
      await changeUserPassword(currentPassword, newPassword);
      toast.success("Password changed successfully");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      toast.error(err.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen max-w-7xl mx-auto p-4 bg-oat flex items-center justify-center">
      {/* Main Content */}
      <main className="w-full flex justify-center">

          <div className="w-full max-w-xl rounded-xl shadow-matcha border border-warm-stone bg-warm-white">

            {/* Header */}
            <div className="rounded-t-xl bg-warm-white border-b border-warm-stone px-5 sm:px-8 py-6 text-center">
              <div className="mx-auto w-12 h-12 rounded-xl bg-pale-sage text-matcha flex items-center justify-center mb-3">
                <FaLock className="text-xl" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-moss">
                Change Password
              </h2>
              <p className="text-xs sm:text-sm text-olive mt-1">
                Keep your CrowdShelf account secure by updating your password regularly
              </p>
            </div>

            {/* Tips */}
            <div className="mx-4 sm:mx-8 mt-5 p-3 sm:p-4 rounded-xl bg-pale-sage/70 border border-warm-stone text-xs sm:text-sm text-matcha">
              Minimum 6 characters · Use letters & numbers · Avoid reusing old passwords
            </div>

            {/* Form */}
            <form
              onSubmit={handleChangePassword}
              className="p-3 sm:p-8 space-y-4 sm:space-y-6"
            >
              {/* Current password */}
              <div>
                <label className="text-sm font-semibold text-moss">Current Password</label>
                <div className="relative mt-1">
                  <input
                    type={showCurrent ? "text" : "password"}
                    className="w-full px-3 py-2 sm:py-3 pr-10 border rounded-xl bg-warm-white text-moss border-warm-stone focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent(!showCurrent)}
                    aria-label="Toggle current password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-olive hover:text-matcha"
                  >
                    {showCurrent ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <div className="flex justify-between">
                  <label className="text-sm font-semibold text-moss">New Password</label>

                  {newPassword && (
                    <span
                      className={`text-xs font-medium ${
                        passwordStrength === "strong"
                          ? "text-matcha"
                          : passwordStrength === "medium"
                          ? "text-olive"
                          : "text-persimmon"
                      }`}
                    >
                      {passwordStrength === "strong" && "Strong"}
                      {passwordStrength === "medium" && "Medium"}
                      {passwordStrength === "weak" && "Weak"}
                    </span>
                  )}
                </div>

                <div className="relative mt-1">
                  <input
                    type={showNew ? "text" : "password"}
                    className="w-full px-3 py-2 sm:py-3 pr-10 border rounded-xl bg-warm-white text-moss border-warm-stone focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    aria-label="Toggle new password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-olive hover:text-matcha"
                  >
                    {showNew ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                {/* 3-segment strength indicator */}
                {newPassword && (
                  <div className="grid grid-cols-3 gap-1.5 mt-2">
                    <span
                      className={`h-1.5 rounded-full transition-colors ${
                        passwordStrength === "weak"
                          ? "bg-persimmon"
                          : passwordStrength === "medium"
                          ? "bg-matcha/70"
                          : "bg-matcha"
                      }`}
                    />
                    <span
                      className={`h-1.5 rounded-full transition-colors ${
                        passwordStrength === "medium"
                          ? "bg-matcha/70"
                          : passwordStrength === "strong"
                          ? "bg-matcha"
                          : "bg-soft-stone"
                      }`}
                    />
                    <span
                      className={`h-1.5 rounded-full transition-colors ${
                        passwordStrength === "strong"
                          ? "bg-matcha"
                          : "bg-soft-stone"
                      }`}
                    />
                  </div>
                )}
              </div>

              {/* Confirm password */}
              <div>
                <label className="text-sm font-semibold text-moss">Confirm New Password</label>
                <div className="relative mt-1">
                  <input
                    type={showConfirm ? "text" : "password"}
                    className="w-full px-3 py-2 sm:py-3 pr-10 border rounded-xl bg-warm-white text-moss border-warm-stone focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-olive hover:text-matcha"
                  >
                    {showConfirm ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              {/* Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 sm:py-3 rounded-xl bg-matcha text-white font-semibold tracking-wide hover:bg-matcha-hover active:scale-95 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Updating..." : "Save New Password"}
              </button>
            </form>
          </div>
      </main>
    </div>
  );
};

export default ChangePassword;
