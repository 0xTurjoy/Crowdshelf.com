import {
  FaHeart,
  FaShoppingCart,
  FaAngleDown,
  FaThLarge,
  FaBars,
  FaSearch,
} from "react-icons/fa";
import { useState, useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import useAxiosPublic from "../Hooks/useAxiosPublic";
import useAuth from "../Hooks/useAuth";
import useRole from "../Hooks/useRole";
import MobileSidebar from "./MobileSidebar ";

const MainNavbar = () => {
  const { user } = useAuth();
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();
  const [role, roleLoading] = useRole();

  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  const [mobileSearch, setMobileSearch] = useState("");
  const [mobileSuggestions, setMobileSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const categoryRef = useRef();
  const mobileSearchRef = useRef();

  const activeClass = "text-matcha font-semibold bg-warm-white px-3 py-1 rounded-full border border-warm-stone text-sm";
  const normalClass = "text-moss hover:text-matcha px-3 py-1 rounded-full hover:bg-pale-sage/70 transition-colors text-sm font-medium";

  /* ================= Fetch Categories ================= */
  useEffect(() => {
    axiosPublic
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, [axiosPublic]);

  /* ================= Wishlist & Cart Count (AUTO-UPDATE) ================= */
  useEffect(() => {
    if (!user?.email || roleLoading || role === "admin") {
      setWishlistCount(0);
      setCartCount(0);
      return;
    }

    const loadCounts = async () => {
      try {
        const [wishlistRes, cartRes] = await Promise.all([
          axiosPublic.get(`/wishlists?email=${user.email}`),
          axiosPublic.get(`/carts?email=${user.email}`),
        ]);

        setWishlistCount(wishlistRes.data?.length || 0);
        setCartCount(cartRes.data?.length || 0);
      } catch {
        console.log("Count load failed");
      }
    };

    // first load
    loadCounts();

    // ⭐ realtime listeners
    const handler = () => loadCounts();

    window.addEventListener("wishlist-updated", handler);
    window.addEventListener("cart-updated", handler);

    return () => {
      window.removeEventListener("wishlist-updated", handler);
      window.removeEventListener("cart-updated", handler);
    };
  }, [user, axiosPublic, role, roleLoading]);

  /* ================= MOBILE LIVE SEARCH ================= */
  useEffect(() => {
    if (!mobileSearch.trim()) {
      setMobileSuggestions([]);
      return;
    }

    const delay = setTimeout(async () => {
      try {
        setLoading(true);
        const res = await axiosPublic.get(
          `/products/search?q=${mobileSearch}`
        );
        setMobileSuggestions(res.data.slice(0, 6));
      } catch {
        setMobileSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delay);
  }, [mobileSearch, axiosPublic]);

  const handleMobileSearch = () => {
    if (!mobileSearch.trim()) return;

    navigate(`/search?q=${encodeURIComponent(mobileSearch)}`);
    setMobileSuggestions([]);
    setMobileSearch("");
    setMenuOpen(false);
  };

  const handleMobileKeyDown = (e) => {
    if (e.key === "Enter") handleMobileSearch();
  };

  /* ================= Outside Click ================= */
  useEffect(() => {
    const close = (e) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoriesOpen(false);
      }
      if (
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(e.target)
      ) {
        setMobileSuggestions([]);
      }
    };

    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="relative z-20 w-full border-b border-warm-stone bg-soft-stone/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-2.5">

        {/* ================= LEFT ================= */}
        <div className="flex items-center gap-4">

          {/* Categories Dropdown */}
          <div ref={categoryRef} className="relative hidden md:block">
            <button
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              className="flex items-center gap-2 font-semibold text-sm bg-warm-white border border-warm-stone px-3.5 py-1.5 rounded-full text-matcha hover:bg-pale-sage transition-colors cursor-pointer"
            >
              <FaThLarge />
              <span>All Categories</span>
              <FaAngleDown />
            </button>

            {categoriesOpen && (
              <div className="absolute bg-warm-white border border-warm-stone shadow-matcha rounded-xl mt-2 w-64 z-50 max-h-80 overflow-y-auto py-1">
                <ul className="flex flex-col text-sm">
                  {categories.map((cat, index) => (
                    <li key={index}>
                      <Link
                        to={`/category/${encodeURIComponent(cat.name)}`}
                        onClick={() => setCategoriesOpen(false)}
                        className="block px-4 py-2 hover:bg-pale-sage text-moss hover:text-matcha transition-colors"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2 ml-4">
            <NavLink to="/" className={({isActive}) => isActive ? activeClass : normalClass}>Home</NavLink>
            <NavLink to="/all-products" className={({isActive}) => isActive ? activeClass : normalClass}>All Products</NavLink>
            <NavLink to="/contact-Us" className={({isActive}) => isActive ? activeClass : normalClass}>Contact Us</NavLink>
            <NavLink to="/about" className={({isActive}) => isActive ? activeClass : normalClass}>About</NavLink>
            <NavLink to="/outlets" className={({isActive}) => isActive ? activeClass : normalClass}>Outlets</NavLink>
          </div>
        </div>

        {/* ================= RIGHT (DESKTOP) ================= */}
        <div className="hidden md:flex items-center gap-3">

          {/* Wishlist Pill */}
          <NavLink
            to="/wishlist"
            className={({isActive}) => `relative flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-colors text-sm font-medium ${
              isActive
                ? "bg-matcha text-white border-matcha"
                : "bg-warm-white border-warm-stone text-moss hover:bg-pale-sage hover:text-matcha"
            }`}
          >
            <FaHeart className="text-sm" />
            <span>Wishlist</span>

            {wishlistCount > 0 && (
              <span className="bg-persimmon text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                {wishlistCount}
              </span>
            )}
          </NavLink>

          {/* Cart Pill (hide for admin) */}
          {!roleLoading && role !== "admin" && (
            <NavLink
              to="/cart"
              className={({isActive}) => `relative flex items-center gap-2 px-3.5 py-1.5 rounded-full border transition-colors text-sm font-medium ${
                isActive
                  ? "bg-matcha text-white border-matcha"
                  : "bg-warm-white border-warm-stone text-moss hover:bg-pale-sage hover:text-matcha"
              }`}
            >
              <FaShoppingCart className="text-sm" />
              <span>Cart</span>

              {cartCount > 0 && (
                <span className="bg-persimmon text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                  {cartCount}
                </span>
              )}
            </NavLink>
          )}
        </div>

        {/* ================= MOBILE ================= */}
        <div
          className="md:hidden flex items-center gap-2.5 w-full"
          ref={mobileSearchRef}
        >
          <button
            className="text-xl p-2 rounded-full bg-warm-white border border-warm-stone text-matcha cursor-pointer"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <FaBars />
          </button>

          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={mobileSearch}
              onChange={(e) => setMobileSearch(e.target.value)}
              onKeyDown={handleMobileKeyDown}
              className="w-full pl-4 pr-11 py-1.5 text-sm bg-warm-white text-moss border border-warm-stone rounded-full focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
            />

            <button
              type="button"
              onClick={handleMobileSearch}
              aria-label="Search"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center rounded-full bg-matcha text-white cursor-pointer"
            >
              <FaSearch className="text-xs" />
            </button>

            {/* ===== MOBILE SUGGESTIONS ===== */}
            {mobileSuggestions.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-warm-white border border-warm-stone shadow-matcha rounded-xl mt-1.5 z-50">
                {loading && (
                  <p className="px-3 py-2 text-sm text-olive">
                    Searching...
                  </p>
                )}

                {mobileSuggestions.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => {
                      navigate(`/product-details/${item._id}`);
                      setMobileSearch("");
                      setMobileSuggestions([]);
                      setMenuOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-pale-sage cursor-pointer"
                  >
                    <img
                      src={
                        item.images?.[0] ||
                        item.categoryImage ||
                        "https://via.placeholder.com/40"
                      }
                      alt={item.name}
                      className="w-8 h-8 object-contain border border-warm-stone rounded"
                    />
                    <span className="text-sm text-moss line-clamp-1">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <MobileSidebar menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
    </div>
  );
};

export default MainNavbar;
