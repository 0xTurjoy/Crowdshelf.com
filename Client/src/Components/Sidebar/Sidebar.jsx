import { NavLink, useNavigate } from "react-router-dom";
import {
  FaShoppingCart,
  FaHeart,
  FaUserCircle,
  FaLock,
  FaSignOutAlt,
  FaPlus,
  FaBoxes,
  FaThLarge,
  FaBullhorn,
} from "react-icons/fa";
import { RiFileList3Line } from "react-icons/ri";
import { MdManageAccounts } from "react-icons/md";
import { toast } from "react-toastify";
import { useQuery } from "@tanstack/react-query";
import useAuth from "../../Hooks/useAuth";
import useRole from "../../Hooks/useRole";
import useAxiosSecure from "../../Hooks/useAxiosSecure";

const Sidebar = () => {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const [role, isLoading] = useRole();
  const axiosSecure = useAxiosSecure();

  const { data: orders = [] } = useQuery({
    queryKey: ["admin-orders-badge"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/orders");
      return data;
    },
    enabled: role === "admin",
    refetchInterval: 3000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0,
  });

  const newOrdersCount = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  /* =====================
     LOGOUT HANDLER
  ===================== */
  const handleLogout = async () => {
    try {
      await logOut();
      toast.success("Logged out successfully");
      navigate("/login");
    } catch {
      toast.error("Logout failed");
    }
  };

  /* =====================
     ACTIVE / HOVER CLASS
  ===================== */
  const menuClass = ({ isActive }) =>
    `flex items-center gap-3 text-sm font-medium px-3.5 py-2.5 rounded-xl transition-colors duration-200
     ${isActive ? "bg-matcha text-white font-semibold shadow-xs" : "text-moss hover:bg-pale-sage hover:text-matcha"}`;

  /* =====================
     LOADING
  ===================== */
  if (isLoading) {
    return (
      <div className="w-full md:w-60 h-screen flex items-center justify-center bg-oat">
        <span className="loading loading-bars loading-lg text-matcha"></span>
      </div>
    );
  }

  return (
    <div
      className="
        w-full
        bg-warm-white
        border border-warm-stone
        shadow-xs
        p-4 md:p-6
        md:h-[calc(100vh-64px)]
        md:sticky md:top-16
        overflow-y-auto
        rounded-xl
      "
    >
      {/* ================= PROFILE ================= */}
      <div className="flex flex-col items-center text-center mb-6 pb-5 border-b border-warm-stone">
        {user?.photoURL ? (
          <div className="w-24 h-24 rounded-full border border-warm-stone bg-pale-sage flex items-center justify-center">
            <img
              src={user.photoURL}
              alt="Profile"
              className="w-full h-full object-contain rounded-full p-2"
            />
          </div>
        ) : (
          <FaUserCircle className="text-olive text-7xl" />
        )}

        <h2 className="mt-3 font-semibold text-moss text-sm md:text-base">
          {user?.displayName || "User"}
        </h2>

        <p className="text-olive text-xs md:text-sm break-all">
          {user?.email}
        </p>
      </div>

      {/* ================= MENU ================= */}
      <ul className="space-y-1.5 md:space-y-2">
        {/* ===== ADMIN MENU ===== */}
        {role === "admin" && (
          <>
            <li>
              <NavLink to="/admin/dashboard" className={menuClass}>
                <FaThLarge className="text-lg" />
                Dashboard
              </NavLink>
            </li>

            <li>
              <NavLink to="/admin/inventory" className={menuClass}>
                <FaBoxes className="text-lg" />
                Inventory
              </NavLink>
            </li>

            <li>
              <NavLink to="/admin/add-products" className={menuClass}>
                <FaPlus className="text-lg" />
                Add Products
              </NavLink>
            </li>

            <li>
              <NavLink to="/admin/campaigns" className={menuClass}>
                <FaBullhorn className="text-lg" />
                Promo Campaigns
              </NavLink>
            </li>

            <li>
              <NavLink to="/admin/manage-orders" className={menuClass}>
                <MdManageAccounts className="text-lg" />
                Manage Orders
                {newOrdersCount > 0 && (
                  <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-persimmon px-1 text-[11px] font-semibold text-white">
                    {newOrdersCount > 99 ? "99+" : newOrdersCount}
                  </span>
                )}
              </NavLink>
            </li>
          </>
        )}

        {/* ===== CUSTOMER MENU ===== */}
        {role === "customer" && (
          <>
            <li>
              <NavLink to="/cart" className={menuClass}>
                <FaShoppingCart className="text-lg" />
                Cart History
              </NavLink>
            </li>

            <li>
              <NavLink to="/wishlist" className={menuClass}>
                <FaHeart className="text-lg" />
                Wishlist
              </NavLink>
            </li>

            <li>
              <NavLink to="/purchase-history" className={menuClass}>
                <RiFileList3Line className="text-lg" />
                Purchase History
              </NavLink>
            </li>
          </>
        )}

        {/* ===== COMMON ===== */}
        <li>
          <NavLink to="/change-password" className={menuClass}>
            <FaLock className="text-lg" />
            Change Password
          </NavLink>
        </li>

        <li>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-sm font-medium px-3 py-2 rounded-lg text-persimmon hover:bg-persimmon/10 transition-colors w-full text-left cursor-pointer"
          >
            <FaSignOutAlt className="text-lg" />
            Logout
          </button>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
