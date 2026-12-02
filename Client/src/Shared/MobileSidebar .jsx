import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaTimes, FaAngleDown } from "react-icons/fa";
import { toast } from "react-toastify";

import logo from "../../src/assets/Logo/logo-mark.png";
import useAxiosPublic from "../Hooks/useAxiosPublic";
import useAuth from "../Hooks/useAuth";

const MobileSidebar = ({ menuOpen, setMenuOpen }) => {
  const { user, logOut } = useAuth();
  const location = useLocation();

  const [tabOverride, setTabOverride] = useState({
    pathname: null,
    tab: null,
    catOpen: null,
  });
  const [mobilePagesOpen, setMobilePagesOpen] = useState(false);

  const isCategoryRoute = location.pathname.includes("/category");
  const activeTab =
    tabOverride.pathname === location.pathname && tabOverride.tab
      ? tabOverride.tab
      : isCategoryRoute
        ? "filter"
        : "profile";
  const mobileCategoriesOpen =
    tabOverride.pathname === location.pathname && tabOverride.catOpen !== null
      ? tabOverride.catOpen
      : isCategoryRoute;

  const setActiveTab = (tab) =>
    setTabOverride((prev) => ({
      ...prev,
      pathname: location.pathname,
      tab,
    }));

  const setMobileCategoriesOpen = (catOpen) =>
    setTabOverride((prev) => ({
      ...prev,
      pathname: location.pathname,
      catOpen,
    }));

  const [categories, setCategories] = useState([]);
  const axiosPublic = useAxiosPublic();

  // Fetch Categories
  useEffect(() => {
    axiosPublic
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setCategories([]));
  }, [axiosPublic]);

  // Static pages
  const pages = [
    { name: "All Products", path: "/all-products" },
    { name: "About Us", path: "/about" },
    { name: "Contact Us", path: "/contact-Us" },
    { name: "Outlets", path: "/outlets" },
  ];

  const isActivePage = (path) => location.pathname === path;

  const isActiveCategory = (catName) =>
    location.pathname === `/category/${encodeURIComponent(catName)}`;

  const handleLogout = async () => {
    try {
      await logOut();
      toast.success("Logged out successfully");
      setMenuOpen(false);
    } catch {
      toast.error("Logout failed");
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full 
        w-64 sm:w-72 md:w-80 
        bg-warm-white border-r border-warm-stone shadow-lg transform transition-transform duration-300 z-60
        ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-warm-stone bg-warm-white">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex-1 flex items-center justify-center gap-2"
          >
            <img src={logo} alt="CrowdShelf Logo" className="h-8 w-auto object-contain" />
            <span className="text-sm font-bold tracking-[0.12em] text-matcha">
              CROWDSHELF
            </span>
          </Link>

          <button
            onClick={() => setMenuOpen(false)}
            className="text-2xl ml-2 text-matcha active:scale-95 cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-warm-stone bg-soft-stone text-sm font-semibold">
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex-1 py-2 cursor-pointer ${
              activeTab === "profile"
                ? "text-matcha border-b-2 border-matcha bg-warm-white"
                : "text-olive"
            }`}
          >
            PROFILE
          </button>

          <button
            onClick={() => setActiveTab("filter")}
            className={`flex-1 py-2 cursor-pointer ${
              activeTab === "filter"
                ? "text-matcha border-b-2 border-matcha bg-warm-white"
                : "text-olive"
            }`}
          >
            FILTER DATA
          </button>
        </div>

        {/* PROFILE TAB */}
        {activeTab === "profile" && (
          <div className="px-4 py-5 space-y-4 overflow-y-auto h-[calc(100%-110px)]">
            {!user && (
              <div className="space-y-3">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center py-2 rounded-lg border border-matcha text-matcha font-semibold hover:bg-pale-sage transition-colors"
                >
                  Login
                </Link>

                <Link
                  to="/sign-up"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center py-2 rounded-lg bg-matcha text-white font-semibold hover:bg-matcha-hover transition-colors"
                >
                  Create Account
                </Link>
              </div>
            )}

            {user && (
              <>
                <div className="border border-warm-stone bg-oat rounded-xl p-4 text-center shadow-xs">
                  <div className="flex justify-center mb-3">
                    <img
                      src={
                        user?.photoURL || "https://i.ibb.co/2kRZkJX/user.png"
                      }
                      className="w-16 h-16 rounded-full border-2 border-matcha shadow object-cover"
                    />
                  </div>

                  <h3 className="text-sm font-semibold text-moss">
                    {user?.displayName || "User"}
                  </h3>

                  <p className="text-xs text-olive break-all">
                    {user?.email}
                  </p>
                </div>

                <Link
                  to="/change-password"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full py-2 text-sm text-matcha border border-matcha rounded-lg hover:bg-pale-sage text-center transition-colors"
                >
                  Change Password
                </Link>

                <button
                  onClick={handleLogout}
                  className="block w-full py-2 text-sm text-persimmon border border-persimmon rounded-lg hover:bg-persimmon/10 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        )}

        {/* FILTER TAB */}
        {activeTab === "filter" && (
          <div className="flex flex-col px-4 py-4 space-y-2 text-sm overflow-y-auto h-[calc(100%-110px)]">
            {/* Categories */}
            <button
              onClick={() =>
                setMobileCategoriesOpen(!mobileCategoriesOpen)
              }
              className="flex items-center justify-between w-full px-4 py-2 rounded text-moss hover:bg-pale-sage transition-colors"
            >
              <span>Categories</span>
              <FaAngleDown
                className={`transition-transform ${
                  mobileCategoriesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {mobileCategoriesOpen && (
              <ul className="ml-4 border-l border-warm-stone pl-3 space-y-1 max-h-64 overflow-y-auto">

                {categories.length === 0 && (
                  <p className="text-sm text-olive px-1 py-1">
                    No categories available
                  </p>
                )}

                {categories.length > 0 &&
                  categories.map((cat, idx) => (
                    <li key={idx}>
                      <Link
                        to={`/category/${encodeURIComponent(cat.name)}`}
                        onClick={() => setMenuOpen(false)}
                        className={`block py-1 ${
                          isActiveCategory(cat.name)
                            ? "text-matcha font-semibold"
                            : "text-moss"
                        } hover:text-matcha`}
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            )}

            {/* Pages */}
            <button
              onClick={() => setMobilePagesOpen(!mobilePagesOpen)}
              className="flex items-center justify-between w-full px-4 py-2 rounded text-moss hover:bg-pale-sage transition-colors"
            >
              <span>Pages</span>
              <FaAngleDown
                className={`transition-transform ${
                  mobilePagesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {mobilePagesOpen && (
              <ul className="ml-4 border-l border-warm-stone pl-3 space-y-1">
                {pages.map((page, idx) => (
                  <li key={idx}>
                    <Link
                      to={page.path}
                      onClick={() => setMenuOpen(false)}
                      className={`block py-1 ${
                        isActivePage(page.path)
                          ? "text-matcha font-semibold"
                          : "text-moss"
                      } hover:text-matcha`}
                    >
                      {page.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[1px] z-50"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </>
  );
};

export default MobileSidebar;
