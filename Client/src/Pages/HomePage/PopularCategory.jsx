import { Link } from "react-router-dom";
import { useState } from "react";
import { Grid } from "lucide-react";
import useAxiosPublic from "../../Hooks/useAxiosPublic";
import { useQuery } from "@tanstack/react-query";
import LazyLoader from "../../LazyLoader/LazyLoader";


const PopularCategory = () => {
  const axiosPublic = useAxiosPublic();
  const [showAll, setShowAll] = useState(false);

  const {
    data: categories = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["popular-categories"],
    queryFn: async () => {
      const { data } = await axiosPublic.get("/popular-categories");
      return data;
    },
  });

  /* ================= LOADING ================= */
  if (isLoading) {
    return (
      <p className="text-center py-10 text-olive">
        Loading categories...
      </p>
    );
  }

  /* ================= ERROR ================= */
  if (isError) {
    return (
      <p className="text-center py-10 text-persimmon">
        Failed to load categories
      </p>
    );
  }

  /* ================= EMPTY ================= */
  if (categories.length === 0) {
    return (
      <div className="px-4 py-8">
        <div className="rounded-xl border border-warm-stone bg-warm-white py-12 px-6 text-center shadow-matcha">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-pale-sage text-matcha">
            <Grid className="h-6 w-6" />
          </div>
          <p className="text-moss font-semibold text-lg">
            No categories available right now
          </p>
          <p className="text-olive text-sm mt-1">
            Please check back later as new CrowdShelf collections arrive.
          </p>
        </div>
      </div>
    );
  }

  /* ================= VIEW LIMIT ================= */
  const visibleCategories = showAll
    ? categories
    : categories.slice(0, 6);

  return (
    <div className="px-2.5 sm:px-4 py-5 sm:py-6">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold text-moss">
            Popular Categories
          </h2>
          <p className="text-olive mt-1 sm:mt-2 text-xs sm:text-sm">
            Find your perfect product in just one click.
          </p>
        </div>

        {/* View All / Show Less */}
        {categories.length > 6 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-matcha text-xs sm:text-sm font-medium hover:underline cursor-pointer shrink-0"
          >
            {showAll ? "Show Less" : "View All"}
          </button>
        )}
      </div>

      {/* ================= GRID ================= */}
      <div
        className="
          grid
          grid-cols-2
          sm:grid-cols-3
          md:grid-cols-4
          lg:grid-cols-6
          gap-2.5 sm:gap-4
        "
      >
        {visibleCategories.map((category, index) => (
          <Link
            to={`/category/${category.category}`}
            key={index}
            className="
              border border-warm-stone hover:border-matcha rounded-lg bg-warm-white
              h-36 sm:h-44 flex flex-col items-center justify-between
              p-3 sm:p-4 hover:shadow-sm transition
            "
          >
            {/* Image (Lazy Loaded) */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 flex items-center justify-center">
              <LazyLoader
                src={category.categoryImage}
                alt={category.category || "Category image"}
                className="w-full h-full object-contain"
              />
            </div>

            {/* Text */}
            <div className="text-center w-full">
              <h4 className="font-medium text-xs sm:text-sm text-moss truncate w-full px-1">
                {category.category || "Unnamed Category"}
              </h4>
              <p className="text-matcha text-xs mt-1 font-medium">
                {category.count || 0}{" "}
                {category.count === 1 ? "Item" : "Items"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default PopularCategory;
