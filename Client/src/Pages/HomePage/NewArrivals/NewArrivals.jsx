import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import useAxiosPublic from "../../../Hooks/useAxiosPublic";
import Card from "../../../Components/Card/Card";

const NewArrivals = () => {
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

  /* ============ FILTER: ONLY New Arrivals ============ */
  const newArrivalProducts = products.filter(
    (product) => product.productType === "New Arrivals"
  );

  /* ============ LIMIT LOGIC ============ */
  const visibleProducts = showAll
    ? newArrivalProducts
    : newArrivalProducts.slice(0, 6);

  return (
    <div className="px-2.5 sm:px-4 py-5 sm:py-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6">
        <div className="mb-2 sm:mb-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-moss">
            New Arrivals
          </h2>
          <p className="text-olive text-xs sm:text-sm mt-1">
            Fresh picks — just landed in our store.
          </p>
        </div>

        {/* View All / Show Less */}
        {newArrivalProducts.length > 6 && (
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
      {newArrivalProducts.length === 0 ? (
        <div className="rounded-xl border border-warm-stone bg-warm-white py-14 px-6 text-center shadow-matcha">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-pale-sage text-matcha">
            <Sparkles className="h-6 w-6" />
          </div>
          <p className="text-lg font-semibold text-moss">
            No new arrivals available
          </p>
          <p className="text-sm text-olive mt-1">
            New products will appear here soon.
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

export default NewArrivals;
