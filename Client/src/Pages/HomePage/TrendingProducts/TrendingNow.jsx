import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp } from "lucide-react";
import useAxiosPublic from "../../../Hooks/useAxiosPublic";
import Card from "../../../Components/Card/Card";

const TrendingNow = () => {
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
      <p className="text-center py-10 text-olive">
        Loading products...
      </p>
    );
  }

  /* ============ Error State ============ */
  if (isError) {
    return (
      <p className="text-center py-10 text-persimmon">
        Failed to load products
      </p>
    );
  }

  /* ============ FILTER: ONLY Trending Now ============ */
  const trendingProducts = products.filter(
    (product) => product.productType === "Trending Now"
  );

  /* ============ LIMIT LOGIC ============ */
  const visibleProducts = showAll
    ? trendingProducts
    : trendingProducts.slice(0, 6);

  return (
    <div className="px-2.5 sm:px-4 py-5 sm:py-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6">
        <div className="mb-2 sm:mb-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-moss">
            Trending Now
          </h2>
          <p className="text-olive text-xs sm:text-sm mt-1">
            What’s hot and trending right now.
          </p>
        </div>

        {/* View All / Show Less */}
        {trendingProducts.length > 6 && (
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
      {trendingProducts.length === 0 ? (
        <div className="rounded-xl border border-warm-stone bg-warm-white py-14 px-6 text-center shadow-matcha">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-pale-sage text-matcha">
            <TrendingUp className="h-6 w-6" />
          </div>
          <p className="text-lg font-semibold text-moss">
            No trending products available
          </p>
          <p className="text-sm text-olive mt-1">
            Trending items will appear here soon.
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

export default TrendingNow;
