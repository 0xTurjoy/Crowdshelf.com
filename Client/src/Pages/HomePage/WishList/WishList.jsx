import { Eye, Heart, X } from "lucide-react";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import useAxiosPublic from "../../../Hooks/useAxiosPublic";
import useAuth from "../../../Hooks/useAuth";

const WishList = () => {
  const { user } = useAuth();
  const axiosPublic = useAxiosPublic();
  const queryClient = useQueryClient();

  /* =====================
        LOAD WISHLIST
  ===================== */
  const {
    data: wishlist = [],
    isLoading,
    isError,
  } = useQuery({
    enabled: !!user?.email,
    queryKey: ["wishlist", user?.email],
    queryFn: async () => {
      const { data } = await axiosPublic.get(
        `/wishlists?email=${user.email}`
      );
      return data;
    },
  });

  /* =====================
        REMOVE ITEM
  ===================== */
const handleRemove = async (productId) => {
  try {
    await axiosPublic.delete(
      `/wishlists?productId=${productId}&email=${user.email}`
    );

    toast.success("Removed from wishlist");

    // ⭐ instantly update navbar / badges
    window.dispatchEvent(new Event("wishlist-updated"));

    // 🔄 react-query refetch
    queryClient.invalidateQueries(["wishlist", user?.email]);

  } catch {
    toast.error("Failed to remove item");
  }
};


  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 bg-oat">
      {/* ================= MAIN ================= */}
      <main className="w-full flex flex-col min-h-[80vh] bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-4 sm:p-6">

          {isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-olive text-lg">Loading wishlist...</p>
            </div>
          )}

          {isError && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-persimmon text-lg">
                Failed to load wishlist
              </p>
            </div>
          )}

          {!isLoading && !isError && (
            <>
              <div className="flex items-center gap-3 pb-4 mb-6 border-b border-warm-stone">
                <div className="w-10 h-10 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
                  <Heart size={20} />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-moss">
                    Saved Wishlist
                  </h2>
                  <p className="text-xs text-olive">
                    {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
                  </p>
                </div>
              </div>

              {wishlist.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                  <div className="w-14 h-14 rounded-xl bg-pale-sage text-matcha flex items-center justify-center mb-4">
                    <Heart size={26} />
                  </div>
                  <p className="text-moss font-semibold text-lg mb-1">
                    Your wishlist is empty
                  </p>
                  <p className="text-olive text-sm mb-5">
                    Save items you love so you can revisit them anytime.
                  </p>
                  <Link
                    to="/all-products"
                    className="px-5 py-2.5 rounded-xl bg-matcha text-white text-sm font-semibold hover:bg-matcha-hover transition-colors"
                  >
                    Explore Products
                  </Link>
                </div>
              ) : (
                <>
                  {/* ================= DESKTOP ================= */}
                  <div className="hidden md:block border border-warm-stone rounded-xl overflow-hidden">
                    <div className="grid grid-cols-12 bg-soft-stone border-b border-warm-stone px-4 py-3 text-xs font-semibold uppercase tracking-wide text-moss">
                      <div className="col-span-5">Product</div>
                      <div className="col-span-2 text-center">Price</div>
                      <div className="col-span-3 text-center">Stock</div>
                      <div className="col-span-2 text-center">Action</div>
                    </div>

                    {wishlist.map((item) => (
                      <div
                        key={item._id}
                        className="grid grid-cols-12 items-center border-b last:border-b-0 border-warm-stone px-4 py-4 text-sm"
                      >
                        <Link
                          to={`/product-details/${item.productId}`}
                          className="col-span-5 flex items-center gap-3 min-w-0"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg border border-warm-stone bg-oat shrink-0"
                          />
                          <p className="font-medium text-moss hover:text-matcha line-clamp-2 transition-colors">
                            {item.name}
                          </p>
                        </Link>

                        <div className="col-span-2 text-center font-semibold text-matcha">
                          ৳ {item.price}
                        </div>

                        <div className="col-span-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              item.quantity > 0
                                ? "bg-pale-sage text-matcha"
                                : "bg-persimmon text-white"
                            }`}
                          >
                            {item.quantity > 0
                              ? `In stock (${item.quantity})`
                              : "Out of stock"}
                          </span>
                        </div>

                        <div className="col-span-2 flex items-center justify-center gap-2">
                          <Link
                            to={`/product-details/${item.productId}`}
                            title="View Product"
                            className="p-1.5 rounded-full bg-pale-sage text-matcha hover:bg-matcha hover:text-white transition-colors"
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemove(item.productId)}
                            title="Remove"
                            className="p-1.5 rounded-full text-olive hover:text-persimmon hover:bg-persimmon/10 cursor-pointer transition-colors"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* ================= MOBILE ================= */}
                  <div className="md:hidden space-y-3">
                    {wishlist.map((item) => (
                      <div
                        key={item._id}
                        className="border border-warm-stone bg-warm-white rounded-xl p-4 relative"
                      >
                        <button
                          type="button"
                          onClick={() => handleRemove(item.productId)}
                          className="absolute top-3 right-3 text-olive hover:text-persimmon p-1"
                        >
                          <X size={16} />
                        </button>

                        <Link
                          to={`/product-details/${item.productId}`}
                          className="flex gap-3 pr-6"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg border border-warm-stone bg-oat shrink-0"
                          />

                          <div>
                            <p className="font-medium text-moss line-clamp-2 text-sm">
                              {item.name}
                            </p>

                            <p className="font-semibold text-matcha mt-1">
                              ৳ {item.price}
                            </p>

                            <p
                              className={`text-xs font-medium mt-1 ${
                                item.quantity > 0
                                  ? "text-matcha"
                                  : "text-persimmon"
                              }`}
                            >
                              {item.quantity > 0
                                ? `In stock (${item.quantity})`
                                : "Out of stock"}
                            </p>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {wishlist.length > 0 && (
                <div className="mt-auto pt-6">
                  <Link to="/all-products">
                    <button
                      type="button"
                      className="w-full border border-matcha py-2.5 rounded-xl text-matcha font-semibold hover:bg-pale-sage transition-colors cursor-pointer"
                    >
                      CONTINUE SHOPPING
                    </button>
                  </Link>
                </div>
              )}
            </>
          )}
      </main>
    </div>
  );
};

export default WishList;
