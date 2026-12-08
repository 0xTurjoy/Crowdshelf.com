import {
  FaPhoneAlt,
  FaUser,
  FaHeart,
  FaSearch,
  FaChevronDown,
  FaSignOutAlt,
  FaThLarge,
  FaBoxes,
  FaPlus,
  FaBullhorn,
  FaLock,
  FaShoppingCart,
} from "react-icons/fa";
import { MdManageAccounts } from "react-icons/md";
import { RiFileList3Line } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import logo from "../../src/assets/Logo/logo-mark.png";

import useAuth from "../Hooks/useAuth";
import useAxiosPublic from "../Hooks/useAxiosPublic";
import useAxiosSecure from "../Hooks/useAxiosSecure";
import useRole from "../Hooks/useRole";

const Navbar = () => {
  const { user, logOut } = useAuth();
  const axiosPublic = useAxiosPublic();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [role] = useRole();

  const { data: adminOrders = [] } = useQuery({
    queryKey: ["admin-orders-badge"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/orders");
      return data;
    },
    enabled: role === "admin",
    refetchInterval: 5000,
    staleTime: 0,
  });

  const newOrdersCount = adminOrders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [wishlistCount, setWishlistCount] = useState(0);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);

  /* ================= LOGOUT ================= */
  const handleLogout = async () => {
    try {
      setProfileMenuOpen(false);
      await logOut();
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  /* ================= SEARCH ================= */
  const handleSearch = () => {
    if (!searchText.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchText)}`);
    setSuggestions([]);
    setSearchText("");
  };

  /* ================= LIVE SEARCH ================= */
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await axiosPublic.get(`/products/search?q=${searchText}`);
        setSuggestions(res.data.slice(0, 6));
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [searchText, axiosPublic]);

  /* ================= CLICK OUTSIDE SEARCH & PROFILE ================= */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSuggestions([]);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= WISHLIST COUNT (AUTO UPDATE) ================= */
  useEffect(() => {
    if (!user?.email) {
      setWishlistCount(0);
      return;
    }

    const loadWishlistCount = () => {
      axiosPublic
        .get(`/wishlists?email=${user.email}`)
        .then((res) => setWishlistCount(res.data?.length || 0))
        .catch(() => setWishlistCount(0));
    };

    // first load
    loadWishlistCount();

    // listen wishlist update signal
    window.addEventListener("wishlist-updated", loadWishlistCount);

    return () =>
      window.removeEventListener("wishlist-updated", loadWishlistCount);
  }, [user, axiosPublic]);

  return (
    <nav className="relative z-30 w-full border-b border-warm-stone bg-warm-white/95 backdrop-blur-md px-3 sm:px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">

        {/* ================= LEFT ================= */}
        <div className="flex items-center gap-3 md:gap-4 lg:gap-6 flex-1 min-w-0">
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <img
              src={logo}
              alt="CrowdShelf Logo"
              className="h-8 sm:h-9 md:h-10 w-auto object-contain"
            />
            <span className="text-sm sm:text-lg md:text-xl font-bold tracking-[0.08em] sm:tracking-[0.12em] text-matcha">
              CROWDSHELF
            </span>
          </Link>

          {/* ================= SEARCH ================= */}
          <div
            ref={searchRef}
            className="hidden md:flex flex-1 max-w-xl relative items-center"
          >
            <input
              type="text"
              placeholder="Search products on CrowdShelf..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full bg-warm-white text-moss border border-warm-stone pl-4 pr-12 py-2 text-sm rounded-full focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
            />

            <button
              onClick={handleSearch}
              aria-label="Search"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center bg-matcha hover:bg-matcha-hover transition-colors rounded-full cursor-pointer"
            >
              <FaSearch className="text-white text-sm" />
            </button>

            {/* ===== SEARCH SUGGESTIONS ===== */}
            {suggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-warm-white border border-warm-stone shadow-matcha rounded-xl mt-2 z-50 max-h-80 overflow-y-auto">
                {loading && (
                  <p className="px-4 py-2 text-sm text-olive">
                    Searching...
                  </p>
                )}

                {suggestions.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => {
                      navigate(`/product-details/${item._id}`);
                      setSuggestions([]);
                      setSearchText("");
                    }}
                    className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-pale-sage transition-colors"
                  >
                    <img
                      src={
                        item.images?.[0] ||
                        item.categoryImage ||
                        "https://via.placeholder.com/40"
                      }
                      alt={item.name}
                      className="w-10 h-10 object-contain border border-warm-stone bg-warm-white rounded-lg"
                    />

                    <div className="flex flex-col">
                      <span className="text-sm text-moss line-clamp-1 font-medium">
                        {item.name}
                      </span>
                      <span className="text-xs text-matcha font-semibold">
                        ৳ {item.finalAmount || item.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">

          {/* Phone Pill */}
          <div className="hidden lg:flex items-center gap-2 bg-soft-stone border border-warm-stone rounded-full px-3 py-1.5 text-moss">
            <span className="p-1.5 rounded-full bg-pale-sage text-matcha">
              <FaPhoneAlt className="text-[11px]" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] text-olive">Hotline</p>
              <p className="text-xs font-semibold text-moss">0123456789</p>
            </div>
          </div>

          {/* ================= WISHLIST (MOBILE & SMALL TABLET) ================= */}
          <Link
            to="/wishlist"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-soft-stone text-matcha relative md:hidden text-xs font-medium"
          >
            <FaHeart className="text-sm" />

            {wishlistCount > 0 && (
              <span className="bg-persimmon text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold leading-none">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Account / Profile Dropdown Pill */}
          {!user ? (
            <Link
              to="/login"
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-soft-stone hover:bg-pale-sage border border-warm-stone text-matcha transition-colors text-xs sm:text-sm font-medium"
            >
              <FaUser className="text-sm" />
              <span>Account</span>
            </Link>
          ) : (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-soft-stone hover:bg-pale-sage border border-warm-stone text-moss transition-colors text-xs sm:text-sm font-medium cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Profile"}
                    className="w-6 h-6 rounded-full object-cover border border-warm-stone bg-warm-white"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-pale-sage text-matcha flex items-center justify-center">
                    <FaUser className="text-[11px]" />
                  </span>
                )}
                <span className="max-w-24 truncate">
                  {user.displayName?.split(" ")[0] ||
                    (role === "admin" ? "Admin" : "Profile")}
                </span>
                {role === "admin" && newOrdersCount > 0 && (
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-persimmon px-1 text-[10px] font-bold text-white leading-none">
                    {newOrdersCount > 99 ? "99+" : newOrdersCount}
                  </span>
                )}
                <FaChevronDown
                  className={`text-[10px] text-olive transition-transform ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-warm-stone bg-warm-white shadow-matcha z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-soft-stone/70 border-b border-warm-stone">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-moss truncate">
                        {user.displayName || "Account"}
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-pale-sage text-matcha text-[10px] font-semibold uppercase">
                        {role || "customer"}
                      </span>
                    </div>
                    <p className="text-[11px] text-olive truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-1.5 space-y-0.5 text-sm">
                    {role === "admin" ? (
                      <>
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaThLarge className="text-xs text-matcha" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/admin/inventory"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaBoxes className="text-xs text-matcha" />
                          <span>Inventory</span>
                        </Link>
                        <Link
                          to="/admin/add-products"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaPlus className="text-xs text-matcha" />
                          <span>Add Products</span>
                        </Link>
                        <Link
                          to="/admin/campaigns"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaBullhorn className="text-xs text-matcha" />
                          <span>Promo Campaigns</span>
                        </Link>
                        <Link
                          to="/admin/manage-orders"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <MdManageAccounts className="text-sm text-matcha" />
                            <span>Manage Orders</span>
                          </span>
                          {newOrdersCount > 0 && (
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-persimmon px-1.5 text-[10px] font-semibold text-white">
                              {newOrdersCount > 99 ? "99+" : newOrdersCount}
                            </span>
                          )}
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/profile"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaUser className="text-xs text-matcha" />
                          <span>My Profile</span>
                        </Link>
                        <Link
                          to="/cart"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaShoppingCart className="text-xs text-matcha" />
                          <span>My Cart</span>
                        </Link>
                        <Link
                          to="/wishlist"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <FaHeart className="text-xs text-matcha" />
                          <span>Wishlist</span>
                        </Link>
                        <Link
                          to="/purchase-history"
                          onClick={() => setProfileMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                        >
                          <RiFileList3Line className="text-sm text-matcha" />
                          <span>My Orders</span>
                        </Link>
                      </>
                    )}

                    <Link
                      to="/change-password"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-moss hover:bg-pale-sage hover:text-matcha transition-colors"
                    >
                      <FaLock className="text-xs text-matcha" />
                      <span>Change Password</span>
                    </Link>

                    <div className="border-t border-warm-stone my-1" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-persimmon hover:bg-persimmon/10 transition-colors cursor-pointer text-left font-medium"
                    >
                      <FaSignOutAlt className="text-xs" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
