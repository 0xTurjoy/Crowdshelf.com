import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FaBoxOpen,
  FaClock,
  FaCog,
  FaCheckCircle,
  FaUndoAlt,
  FaTimesCircle,
} from "react-icons/fa";
import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import ManageOrdersTable from "./ManageOrdersTable";

const ManageOrders = () => {
  const axiosSecure = useAxiosSecure();
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: orders = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/orders");
      return data;
    },
    refetchInterval: 3000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0,
  });

  const newOrdersCount = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const orderStats = orders.reduce(
    (acc, order) => {
      const status = order.status?.toLowerCase();
      if (status === "pending") acc.pending += 1;
      else if (status === "processing") acc.processing += 1;
      else if (status === "delivered") acc.delivered += 1;
      else if (status === "returned") acc.returned += 1;
      else if (status === "cancelled") acc.cancelled += 1;
      return acc;
    },
    { pending: 0, processing: 0, delivered: 0, returned: 0, cancelled: 0 }
  );

  const statusPills = [
    { key: "all", label: "All Orders", count: orders.length, icon: <FaBoxOpen /> },
    { key: "pending", label: "Pending", count: orderStats.pending, icon: <FaClock />, accent: true },
    { key: "processing", label: "Processing", count: orderStats.processing, icon: <FaCog /> },
    { key: "delivered", label: "Delivered", count: orderStats.delivered, icon: <FaCheckCircle /> },
    { key: "returned", label: "Returned", count: orderStats.returned, icon: <FaUndoAlt /> },
    { key: "cancelled", label: "Cancelled", count: orderStats.cancelled, icon: <FaTimesCircle />, accent: true },
  ];

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4">
      <main className="w-full flex flex-col min-h-[80vh] space-y-5">
          {isLoading && (
            <section className="flex flex-1 items-center justify-center rounded-xl border border-warm-stone bg-warm-white p-8 shadow-matcha">
              <p className="text-olive text-lg">Loading orders...</p>
            </section>
          )}

          {isError && !isLoading && (
            <section className="flex flex-1 items-center justify-center rounded-xl border border-warm-stone bg-warm-white p-8 shadow-matcha">
              <p className="text-persimmon text-lg">Failed to load orders</p>
            </section>
          )}

          {!isLoading && !isError && (
            <>
              <section className="rounded-xl border border-warm-stone bg-warm-white p-6 shadow-matcha">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl sm:text-3xl font-bold text-moss">
                        Manage Orders
                      </h1>
                      {newOrdersCount > 0 && (
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-persimmon px-2.5 text-xs font-semibold text-white">
                          {newOrdersCount > 99 ? "99+" : newOrdersCount} pending
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm text-olive">
                      Click any status pill below to filter CrowdShelf orders and take actions.
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {statusPills.map((pill) => {
                    const active = statusFilter === pill.key;
                    return (
                      <button
                        key={pill.key}
                        type="button"
                        onClick={() => setStatusFilter(pill.key)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                          active
                            ? pill.accent
                              ? "bg-persimmon text-white border-persimmon"
                              : "bg-matcha text-white border-matcha"
                            : "bg-oat/60 text-moss border-warm-stone hover:bg-pale-sage"
                        }`}
                      >
                        <span className={active ? "text-white" : pill.accent ? "text-persimmon" : "text-matcha"}>
                          {pill.icon}
                        </span>
                        <span>{pill.label}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            active
                              ? "bg-white/20 text-white"
                              : "bg-soft-stone text-moss"
                          }`}
                        >
                          {pill.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {orders.length === 0 ? (
                <section className="rounded-xl border border-warm-stone bg-warm-white p-8 shadow-matcha">
                  <div className="flex flex-1 items-center justify-center">
                    <p className="text-olive text-lg">No orders found</p>
                  </div>
                </section>
              ) : (
                <section className="rounded-xl border border-warm-stone bg-warm-white p-4 shadow-matcha">
                  <div className="-mx-1 sm:mx-0">
                    <ManageOrdersTable
                      orders={orders}
                      refetch={refetch}
                      statusFilter={statusFilter}
                      onStatusFilterChange={setStatusFilter}
                    />
                  </div>
                </section>
              )}
            </>
          )}
      </main>
    </div>
  );
};

export default ManageOrders;
