import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star } from "lucide-react";
import useAxiosPublic from "../../../Hooks/useAxiosPublic";
import Card from "../../../Components/Card/Card";

const PopularProducts = () => {
  const axiosPublic = useAxiosPublic();
  const [showAll, setShowAll] = useState(false);

  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data } = await axiosPublic.get("/products");
      return data;
    },
  });

  /* ============ Loading State ============ */
  if (isLoading) {
    return (
      <div className="py-20 text-center text-olive">
        Loading products...
      </div>
    );
  }

  /* ============ Error State ============ */
  if (isError) {
    return (
      <div className="py-20 text-center text-persimmon">
        Failed to load products
      </div>
    );
  }

  /* ============ FILTER: ONLY Popular Products ============ */
  const popularProducts = products.filter(
    (product) => product.productType === "Popular Products"
  );

  /* ============ LIMIT LOGIC (same as New Arrivals) ============ */
  const visibleProducts = showAll
    ? popularProducts
    : popularProducts.slice(0, 6);

  return (
    <div className="px-2.5 sm:px-4 py-5 sm:py-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6">
        <div className="mb-2 sm:mb-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-moss">
            Popular Products
          </h2>
          <p className="text-olive text-xs sm:text-sm mt-1">
            Most loved products by our customers.
          </p>
        </div>

        {/* View All / Show Less */}
        {popularProducts.length > 6 && (
          <div className="flex justify-end w-full sm:w-auto">
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-matcha text-xs sm:text-sm font-medium hover:underline cursor-pointer"
            >
              {showAll ? "Show Less" : "View All"}
            </button>
          </div>
        )}
      </div>

      {/* ============ Empty State ============ */}
      {popularProducts.length === 0 ? (
        <div className="rounded-xl border border-warm-stone bg-warm-white py-14 px-6 text-center shadow-matcha">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-pale-sage text-matcha">
            <Star className="h-6 w-6" />
          </div>
          <p className="text-lg font-semibold text-moss">
            No popular products available
          </p>
          <p className="text-sm text-olive mt-1">
            Popular items will appear here soon.
          </p>
        </div>
      ) : (
        /* ============ Products Grid ============ */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-4">
          {visibleProducts.map((product) => (
            <Card key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PopularProducts;
