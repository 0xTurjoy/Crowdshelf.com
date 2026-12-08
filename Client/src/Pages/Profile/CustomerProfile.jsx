import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Camera,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { toast } from "react-toastify";
import useAuth from "../../Hooks/useAuth";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import { imageUpload } from "../../Api/utils";

const CustomerProfile = () => {
  const { user, updateUserProfile, changeUserEmail, changeUserPassword } =
    useAuth();
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ["user-profile", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      const { data } = await axiosSecure.get("/users/profile");
      return data;
    },
  });

  // Personal info state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Email change state
  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [savingEmail, setSavingEmail] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setName(profile?.name || user?.displayName || "");
    setPhone(profile?.phone || "");
    setAddress(profile?.address || "");
    setPhotoURL(profile?.photoURL || user?.photoURL || "");
  }, [profile, user?.displayName, user?.photoURL]);

  const uploadAvatar = async (file) => {
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await axiosSecure.post("/users/upload-avatar", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (data?.url) return data.url;
    } catch (err) {
      const key = import.meta.env.VITE_IMGBB_API_KEY;
      if (key && key !== "your_imgbb_api_key") {
        return imageUpload(file);
      }
      throw err;
    }
    throw new Error("Failed to upload photo");
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return toast.error("Please select a valid image file");
    }

    try {
      setUploadingPhoto(true);
      const uploadedUrl = await uploadAvatar(file);
      setPhotoURL(uploadedUrl);

      await axiosSecure.patch("/users/profile", { photoURL: uploadedUrl });
      await updateUserProfile(name || user?.displayName || "", uploadedUrl);
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      toast.success("Profile picture updated!");
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message || "Failed to update profile picture"
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      return toast.error("Please enter your full name");
    }

    try {
      setSavingProfile(true);
      await axiosSecure.patch("/users/profile", {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        photoURL,
      });
      await updateUserProfile(name.trim(), photoURL);
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      toast.success("Profile details saved!");
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    const cleanNew = newEmail.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!cleanNew || !emailRegex.test(cleanNew)) {
      return toast.error("Enter a valid new email address");
    }
    if (cleanNew.toLowerCase() === (user?.email || "").toLowerCase()) {
      return toast.error("New email must be different from your current email");
    }
    if (!emailPassword) {
      return toast.error("Enter your current password to verify email change");
    }

    try {
      setSavingEmail(true);
      await changeUserEmail(emailPassword, cleanNew);
      toast.success(
        `Verification link sent to ${cleanNew}. Confirm it in your inbox to complete the email update.`
      );
      setNewEmail("");
      setEmailPassword("");
    } catch (error) {
      console.error(error);
      const msg = error?.message || "";
      if (msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        toast.error("Current password is incorrect");
      } else if (msg.includes("email-already-in-use")) {
        toast.error("That email is already used by another account");
      } else {
        toast.error("Could not update email. Please try again.");
      }
    } finally {
      setSavingEmail(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error("All password fields are required");
    }
    if (newPassword.length < 6 || !/\d/.test(newPassword)) {
      return toast.error(
        "New password must be at least 6 characters and include a number"
      );
    }
    if (newPassword !== confirmPassword) {
      return toast.error("New passwords do not match");
    }

    try {
      setSavingPassword(true);
      await changeUserPassword(currentPassword, newPassword);
      toast.success("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error(error);
      const msg = error?.message || "";
      if (msg.includes("wrong-password") || msg.includes("invalid-credential")) {
        toast.error("Current password is incorrect");
      } else {
        toast.error("Failed to update password");
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass =
    "w-full bg-warm-white text-moss border border-warm-stone px-3.5 py-2.5 text-sm rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none";

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-sage px-3 py-0.5 text-[11px] font-semibold text-matcha mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Customer Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-moss">
            My Profile &amp; Settings
          </h1>
          <p className="text-xs sm:text-sm text-olive mt-0.5">
            Update your profile picture, name, phone, delivery address, email, and password.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-warm-stone bg-warm-white p-10 text-center text-olive">
          Loading profile...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: AVATAR + PERSONAL DETAILS */}
          <div className="lg:col-span-7 space-y-6">
            {/* PROFILE PIC + PERSONAL INFO */}
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha space-y-5"
            >
              {/* Avatar Row */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pb-5 border-b border-warm-stone">
                <div className="relative">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt={name || "Profile"}
                      className="w-20 h-20 rounded-full object-cover border-2 border-matcha bg-oat"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-pale-sage border-2 border-warm-stone text-matcha flex items-center justify-center text-2xl font-bold">
                      {(name || user?.email || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <label
                    title="Change profile photo"
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-matcha hover:bg-matcha-hover text-white flex items-center justify-center shadow-xs cursor-pointer transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      disabled={uploadingPhoto}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="text-center sm:text-left">
                  <h2 className="text-base sm:text-lg font-bold text-moss">
                    {name || "CrowdShelf Customer"}
                  </h2>
                  <p className="text-xs text-olive">{user?.email}</p>
                  <p className="text-[11px] text-matcha font-medium mt-1">
                    {uploadingPhoto
                      ? "Uploading profile picture..."
                      : "Click the camera icon to add or change your photo"}
                  </p>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-olive flex items-center gap-1.5 mb-1.5">
                  <User className="w-3.5 h-3.5 text-matcha" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-olive flex items-center gap-1.5 mb-1.5">
                  <Phone className="w-3.5 h-3.5 text-matcha" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 017XXXXXXXX"
                  className={inputClass}
                />
              </div>

              {/* Address */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-olive flex items-center gap-1.5 mb-1.5">
                  <MapPin className="w-3.5 h-3.5 text-matcha" />
                  Delivery Address
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Area, District..."
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-matcha hover:bg-matcha-hover text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {savingProfile ? "Saving..." : "Save Profile Details"}
              </button>
            </form>
          </div>

          {/* RIGHT: EMAIL & PASSWORD SECURITY */}
          <div className="lg:col-span-5 space-y-6">
            {/* CHANGE EMAIL */}
            <form
              onSubmit={handleChangeEmail}
              className="rounded-2xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha space-y-3.5"
            >
              <div className="flex items-center gap-2 pb-3 border-b border-warm-stone">
                <span className="p-2 rounded-xl bg-pale-sage text-matcha">
                  <Mail className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-moss">
                    Change Email Address
                  </h3>
                  <p className="text-[11px] text-olive">
                    Current: {user?.email}
                  </p>
                </div>
              </div>

              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="New email address"
                className={inputClass}
              />
              <input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="Current password (for verification)"
                className={inputClass}
              />

              <button
                type="submit"
                disabled={savingEmail}
                className="w-full py-2.5 rounded-xl border border-matcha text-matcha hover:bg-pale-sage text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingEmail ? "Sending Verification..." : "Update Email Address"}
              </button>
            </form>

            {/* CHANGE PASSWORD */}
            <form
              onSubmit={handleChangePassword}
              className="rounded-2xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha space-y-3.5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-warm-stone">
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-pale-sage text-matcha">
                    <Lock className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-moss">
                    Change Password
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="text-xs text-olive hover:text-matcha inline-flex items-center gap-1 cursor-pointer"
                >
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                  <span>{showPass ? "Hide" : "Show"}</span>
                </button>
              </div>

              <input
                type={showPass ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current password"
                className={inputClass}
              />
              <input
                type={showPass ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 chars + number)"
                className={inputClass}
              />
              <input
                type={showPass ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className={inputClass}
              />

              <button
                type="submit"
                disabled={savingPassword}
                className="w-full py-2.5 rounded-xl bg-matcha hover:bg-matcha-hover text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                {savingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProfile;
