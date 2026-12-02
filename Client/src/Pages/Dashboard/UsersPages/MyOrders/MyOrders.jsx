import { Package } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../../Hooks/useAuth";
import useAxiosPublic from "../../../../Hooks/useAxiosPublic";
import MyOrdersTable from "./MyOrdersTable";

const MyOrders = () => {
  const { user } = useAuth();
  const axiosPublic = useAxiosPublic();

  const {
    data: orders = [],
    isLoading,
    isError,
  } = useQuery({
    enabled: !!user?.email,
    queryKey: ["orders", user?.email],
    queryFn: async () => {
      const { data } = await axiosPublic.get(
        `/customer-orders/${user.email}`
      );
      return data;
    },
  });

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 bg-oat">
      {/* ================= MAIN ================= */}
      <main className="w-full flex flex-col min-h-[80vh] bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-4 sm:p-6">

          {/* ===== LOADING STATE ===== */}
          {isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-olive text-lg">Loading orders...</p>
            </div>
          )}

          {/* ===== ERROR STATE ===== */}
          {isError && !isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-persimmon text-lg">Failed to load orders</p>
            </div>
          )}

          {/* ===== SUCCESS CONTENT ===== */}
          {!isLoading && !isError && (
            <>
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-warm-stone">
                <div className="w-10 h-10 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
                  <Package size={20} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-moss">
                    Purchase History
                  </h2>
                  <p className="text-xs text-olive">
                    {orders.length} {orders.length === 1 ? "order" : "orders"} placed on CrowdShelf
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="w-14 h-14 rounded-xl bg-pale-sage text-matcha flex items-center justify-center mb-4">
                    <Package size={26} />
                  </div>
                  <p className="text-moss font-semibold text-lg mb-1">
                    You have no orders yet
                  </p>
                  <p className="text-olive text-sm mb-5">
                    Once you complete a CrowdShelf checkout, your orders will appear here.
                  </p>
                  <Link
                    to="/all-products"
                    className="px-5 py-2.5 rounded-xl bg-matcha text-white text-sm font-semibold hover:bg-matcha-hover transition-colors"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <MyOrdersTable orders={orders} />
              )}
            </>
          )}
      </main>
    </div>
  );
};

export default MyOrders;
