import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  FaBoxes,
  FaBullhorn,
  FaClipboardList,
  FaExclamationTriangle,
  FaPlus,
} from "react-icons/fa";
import useAxiosSecure from "../../../../Hooks/useAxiosSecure";

const StatCard = ({ title, value, icon, accent = false }) => (
  <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-sm text-olive">{title}</p>
        <h3
          className={`mt-1 text-2xl font-bold ${
            accent ? "text-persimmon" : "text-matcha"
          }`}
        >
          {value}
        </h3>
      </div>
      <div
        className={`rounded-xl bg-pale-sage p-3 ${
          accent ? "text-persimmon" : "text-matcha"
        }`}
      >
        {icon}
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const axiosSecure = useAxiosSecure();
  const salesChartRef = useRef(null);
  const productsChartRef = useRef(null);
  const usersChartRef = useRef(null);
  const [animateBars, setAnimateBars] = useState({
    sales: false,
    products: false,
    users: false,
  });

  const {
    data: products = [],
    isLoading: productsLoading,
  } = useQuery({
    queryKey: ["dashboard-products"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/products");
      return data;
    },
  });

  const {
    data: orders = [],
    isLoading: ordersLoading,
  } = useQuery({
    queryKey: ["dashboard-orders"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/orders");
      return data;
    },
  });

  const {
    data: users = [],
    isLoading: usersLoading,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ["dashboard-users"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/users");
      return data;
    },
  });

  const stats = useMemo(() => {
    const lowStockCount = products.filter((p) => Number(p.quantity) <= 5).length;
    const pendingOrders = orders.filter(
      (o) => o.status?.toLowerCase() === "pending" || o.status?.toLowerCase() === "processing"
    ).length;

    return {
      totalProducts: products.length,
      totalOrders: orders.length,
      lowStockCount,
      pendingOrders,
    };
  }, [orders, products]);

  const statusChartData = useMemo(() => {
    const map = {
      Pending: 0,
      Processing: 0,
      Delivered: 0,
      Cancelled: 0,
      Returned: 0,
    };

    orders.forEach((order) => {
      const status = order.status?.toLowerCase();
      if (status === "pending") map.Pending += 1;
      else if (status === "processing") map.Processing += 1;
      else if (status === "delivered") map.Delivered += 1;
      else if (status === "cancelled") map.Cancelled += 1;
      else if (status === "returned") map.Returned += 1;
    });

    return [
      { label: "Pending", value: map.Pending, color: "bg-persimmon" },
      { label: "Processing", value: map.Processing, color: "bg-matcha" },
      { label: "Delivered", value: map.Delivered, color: "bg-forest" },
      { label: "Cancelled", value: map.Cancelled, color: "bg-persimmon/70" },
      { label: "Returned", value: map.Returned, color: "bg-olive" },
    ];
  }, [orders]);

  const monthlySalesData = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString("en-US", { month: "short" }),
        value: 0,
      });
    }

    const monthMap = new Map(months.map((m) => [m.key, m]));
    orders.forEach((order) => {
      const status = order.status?.toLowerCase();
      if (status !== "delivered") return;

      const date = new Date(order.orderTime);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      const amount = Number(order.subTotal ?? 0);
      if (monthMap.has(key)) monthMap.get(key).value += amount;
    });

    return months;
  }, [orders]);

  const monthlyProductSoldData = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString("en-US", { month: "short" }),
        value: 0,
      });
    }

    const monthMap = new Map(months.map((m) => [m.key, m]));

    orders.forEach((order) => {
      const status = order.status?.toLowerCase();
      if (status !== "delivered") return;

      const date = new Date(order.orderTime);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!monthMap.has(key)) return;

      const soldUnits = Array.isArray(order.items)
        ? order.items.reduce(
            (sum, item) => sum + Number(item?.quantity ?? 0),
            0
          )
        : 0;

      monthMap.get(key).value += soldUnits;
    });

    return months;
  }, [orders]);

  const monthlyUsersData = useMemo(() => {
    const months = [];
    const now = new Date();

    for (let i = 11; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleString("en-US", { month: "short" }),
        value: 0,
      });
    }

    const monthMap = new Map(months.map((m) => [m.key, m]));
    users.forEach((user) => {
      const date = new Date(user.createdAt);
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${date.getMonth()}`;
      if (!monthMap.has(key)) return;
      monthMap.get(key).value += 1;
    });

    return months;
  }, [users]);

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.orderTime) - new Date(a.orderTime))
    .slice(0, 5);
  const nonAdminUsers = users.filter(
    (user) => user.role?.toLowerCase() !== "admin"
  );
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const loading = productsLoading || ordersLoading || usersLoading;

  const handleUserBlockToggle = async (user) => {
    if (!user?._id) return;
    try {
      setUpdatingUserId(user._id);
      await axiosSecure.patch(`/users/${user._id}/block`, {
        isBlocked: !user.isBlocked,
      });
      await refetchUsers();
    } catch (error) {
      console.error("Failed to update user block status:", error);
    } finally {
      setUpdatingUserId(null);
    }
  };

  useEffect(() => {
    const observers = [];
    const setupObserver = (ref, key) => {
      if (!ref.current) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          setAnimateBars((prev) => ({
            ...prev,
            [key]: entry.isIntersecting,
          }));
        },
        { threshold: 0.35 }
      );
      observer.observe(ref.current);
      observers.push(observer);
    };

    setupObserver(salesChartRef, "sales");
    setupObserver(productsChartRef, "products");
    setupObserver(usersChartRef, "users");

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 rounded-2xl ">
      <style>
        {`
          @keyframes dashboardBarGrow {
            from { height: 0%; }
            to { height: var(--target-height); }
          }
        `}
      </style>
      <main className="w-full space-y-6">
          <section className="rounded-xl border border-warm-stone bg-warm-white p-6 shadow-matcha">
            <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-xs font-semibold text-matcha mb-2">
              CrowdShelf Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-moss">
              Admin Dashboard
            </h1>
            <p className="mt-2 text-olive">
              Welcome back. Here is a quick overview of your CrowdShelf store.
            </p>
          </section>

          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              title="Total Products"
              value={loading ? "..." : stats.totalProducts}
              icon={<FaBoxes className="text-xl" />}
            />
            <StatCard
              title="Total Orders"
              value={loading ? "..." : stats.totalOrders}
              icon={<FaClipboardList className="text-xl" />}
            />
            <StatCard
              title="Low Stock Items"
              value={loading ? "..." : stats.lowStockCount}
              icon={<FaExclamationTriangle className="text-xl" />}
              accent
            />
            <StatCard
              title="Pending/Processing Orders"
              value={loading ? "..." : stats.pendingOrders}
              icon={<FaClipboardList className="text-xl" />}
              accent
            />
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
              <h2 className="text-lg font-semibold text-moss">Orders by Status</h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading chart...</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {statusChartData.map((item) => {
                    const percent = stats.totalOrders
                      ? Math.round((item.value / stats.totalOrders) * 100)
                      : 0;
                    return (
                      <div key={item.label}>
                        <div className="mb-1 flex items-center justify-between text-xs text-moss">
                          <span>{item.label}</span>
                          <span className="font-medium text-olive">{item.value}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-soft-stone">
                          <div
                            className={`h-2 rounded-full ${item.color}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              ref={salesChartRef}
              className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha"
            >
              <h2 className="text-lg font-semibold text-moss">Monthly Sales (Last 12 Months)</h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading chart...</p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3">
                  {monthlySalesData.map((item, index) => {
                    const maxValue = Math.max(...monthlySalesData.map((m) => m.value), 1);
                    const height = Math.max((item.value / maxValue) * 100, 8);
                    return (
                      <div key={item.label} className="flex flex-1 flex-col items-center">
                        <div className="flex h-32 w-full items-end">
                          <div className="group relative flex h-full w-full items-end">
                            <div
                              className="w-full rounded-t-md bg-matcha hover:bg-matcha-hover transition-colors cursor-pointer"
                              style={{
                                "--target-height": `${height}%`,
                                height: "var(--target-height)",
                                animation: animateBars.sales
                                  ? "dashboardBarGrow 700ms ease-out both"
                                  : "none",
                                animationDelay: `${index * 45}ms`,
                              }}
                            />
                            <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest px-2 py-1 text-[10px] text-forest-ink opacity-0 transition-opacity group-hover:opacity-100">
                              Tk {Math.round(item.value)}
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 text-xs text-olive">{item.label}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div
              ref={productsChartRef}
              className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha"
            >
              <h2 className="text-lg font-semibold text-moss">
                Monthly Products Sold (Last 12 Months)
              </h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading chart...</p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3">
                  {monthlyProductSoldData.map((item, index) => {
                    const maxValue = Math.max(
                      ...monthlyProductSoldData.map((m) => m.value),
                      1
                    );
                    const height = Math.max((item.value / maxValue) * 100, 8);

                    return (
                      <div key={item.label} className="flex flex-1 flex-col items-center">
                        <div className="flex h-32 w-full items-end">
                          <div className="group relative flex h-full w-full items-end">
                            <div
                              className="w-full rounded-t-md bg-persimmon hover:bg-persimmon-hover transition-colors cursor-pointer"
                              style={{
                                "--target-height": `${height}%`,
                                height: "var(--target-height)",
                                animation: animateBars.products
                                  ? "dashboardBarGrow 700ms ease-out both"
                                  : "none",
                                animationDelay: `${index * 45}ms`,
                              }}
                            />
                            <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest px-2 py-1 text-[10px] text-forest-ink opacity-0 transition-opacity group-hover:opacity-100">
                              {Math.round(item.value)} pcs
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 text-xs text-olive">{item.label}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              ref={usersChartRef}
              className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha"
            >
              <h2 className="text-lg font-semibold text-moss">
                Monthly Users (Last 12 Months)
              </h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading chart...</p>
              ) : (
                <div className="mt-5 flex h-44 items-end gap-3">
                  {monthlyUsersData.map((item, index) => {
                    const maxValue = Math.max(...monthlyUsersData.map((m) => m.value), 1);
                    const height = Math.max((item.value / maxValue) * 100, 8);

                    return (
                      <div key={item.label} className="flex flex-1 flex-col items-center">
                        <div className="flex h-32 w-full items-end">
                          <div className="group relative flex h-full w-full items-end">
                            <div
                              className="w-full rounded-t-md bg-matcha/75 hover:bg-matcha transition-colors cursor-pointer"
                              style={{
                                "--target-height": `${height}%`,
                                height: "var(--target-height)",
                                animation: animateBars.users
                                  ? "dashboardBarGrow 700ms ease-out both"
                                  : "none",
                                animationDelay: `${index * 45}ms`,
                              }}
                            />
                            <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-forest px-2 py-1 text-[10px] text-forest-ink opacity-0 transition-opacity group-hover:opacity-100">
                              {Math.round(item.value)} users
                            </div>
                          </div>
                        </div>
                        <div className="mt-1 text-xs text-olive">{item.label}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
            <h2 className="text-lg font-semibold text-moss">Quick Actions</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/admin/add-products"
                className="inline-flex items-center gap-2 rounded-md bg-matcha px-4 py-2 text-sm font-medium text-white hover:bg-matcha-hover transition-colors"
              >
                <FaPlus />
                Add New Product
              </Link>
              <Link
                to="/admin/inventory"
                className="inline-flex items-center gap-2 rounded-md border border-matcha bg-warm-white px-4 py-2 text-sm font-medium text-matcha hover:bg-pale-sage transition-colors"
              >
                <FaBoxes />
                Open Inventory
              </Link>
              <Link
                to="/admin/manage-orders"
                className="inline-flex items-center gap-2 rounded-md border border-matcha bg-warm-white px-4 py-2 text-sm font-medium text-matcha hover:bg-pale-sage transition-colors"
              >
                <FaClipboardList />
                Manage Orders
              </Link>
              <Link
                to="/admin/campaigns"
                className="inline-flex items-center gap-2 rounded-md border border-matcha bg-warm-white px-4 py-2 text-sm font-medium text-matcha hover:bg-pale-sage transition-colors"
              >
                <FaBullhorn />
                Promo Campaigns
              </Link>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
              <h2 className="text-lg font-semibold text-moss">Recent Orders</h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading recent orders...</p>
              ) : recentOrders.length === 0 ? (
                <p className="mt-3 text-sm text-olive">No orders yet.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {recentOrders.map((order) => (
                    <div
                      key={order._id}
                      className="flex items-center justify-between rounded-xl border border-warm-stone bg-oat/50 px-3 py-2"
                    >
                      <div>
                        <p className="text-sm font-medium text-moss">
                          {order.userName || "Unknown User"}
                        </p>
                        <p className="text-xs text-olive">{order.userEmail || "No email"}</p>
                      </div>
                      <span className="rounded-full bg-pale-sage px-3 py-1 text-xs font-medium text-matcha capitalize">
                        {order.status || "N/A"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
              <h2 className="text-lg font-semibold text-moss">All Users</h2>
              {loading ? (
                <p className="mt-3 text-sm text-olive">Loading users...</p>
              ) : nonAdminUsers.length === 0 ? (
                <p className="mt-3 text-sm text-olive">No users found.</p>
              ) : (
                <div className="mt-4 max-h-[320px] space-y-2 overflow-y-auto pr-1">
                  {nonAdminUsers.map((user, index) => (
                    <div
                      key={user._id || user.email || index}
                      className="rounded-lg border border-warm-stone bg-oat/50 px-3 py-2"
                    >
                      <p className="text-sm font-medium text-moss">
                        {user.name || user.displayName || "Unnamed User"}
                      </p>
                      <p className="text-xs text-olive">{user.email || "No email"}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="inline-flex rounded-full bg-pale-sage px-2 py-0.5 text-[10px] font-semibold uppercase text-matcha">
                            {user.role || "customer"}
                          </p>
                          {user.isBlocked && (
                            <p className="inline-flex rounded-full bg-persimmon px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                              Blocked
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => handleUserBlockToggle(user)}
                          disabled={updatingUserId === user._id}
                          className={`rounded-md px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer transition-colors ${
                            user.isBlocked
                              ? "bg-matcha hover:bg-matcha-hover"
                              : "bg-persimmon hover:bg-persimmon-hover"
                          } disabled:cursor-not-allowed disabled:opacity-60`}
                        >
                          {updatingUserId === user._id
                            ? "Updating..."
                            : user.isBlocked
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
    </div>
  );
};

export default Dashboard;
