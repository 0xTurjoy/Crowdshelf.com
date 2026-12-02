import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "../../Hooks/useAxiosPublic";
import Card from "../../Components/Card/Card";

const CategoryProducts = () => {
  const { category } = useParams();
  const axiosPublic = useAxiosPublic();
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["category-products", category],
    enabled: !!category,
    queryFn: async () => {
      const { data } = await axiosPublic.get(
        `/products?category=${encodeURIComponent(category)}`
      );
      return data;
    },
  });

  const filteredProducts = useMemo(() => {
    const list = inStockOnly
      ? products.filter((p) => Number(p.quantity) > 0)
      : products;

    if (sortBy === "price-low") {
      return [...list].sort(
        (a, b) => Number(a.finalAmount ?? a.price ?? 0) - Number(b.finalAmount ?? b.price ?? 0)
      );
    }
    if (sortBy === "price-high") {
      return [...list].sort(
        (a, b) => Number(b.finalAmount ?? b.price ?? 0) - Number(a.finalAmount ?? a.price ?? 0)
      );
    }
    return list;
  }, [products, sortBy, inStockOnly]);

  /* ================= LOADING ================= */
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-olive text-sm sm:text-base">
          Loading products...
        </p>
      </div>
    );
  }

  /* ================= ERROR ================= */
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-persimmon text-sm sm:text-base">
          Failed to load products
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-3 sm:px-4 md:px-6 py-6 sm:py-8 space-y-6">
      {/* ================= FILTER / HEADER ================= */}
      <div className="rounded-xl border border-warm-stone bg-warm-white p-4 shadow-matcha flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-moss capitalize">
            {decodeURIComponent(category)} Products
          </h2>
          <p className="text-xs text-olive mt-0.5">
            {filteredProducts.length} item{filteredProducts.length === 1 ? "" : "s"} available
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-warm-stone bg-warm-white px-3 py-1.5 text-sm text-moss focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>

          <label className="inline-flex items-center gap-2 rounded-lg border border-warm-stone bg-soft-stone px-3 py-1.5 text-xs font-medium text-moss cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-matcha"
            />
            In stock only
          </label>
        </div>
      </div>

      {/* ================= EMPTY ================= */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-warm-stone bg-warm-white flex items-center justify-center h-[45vh] shadow-matcha">
          <p className="text-olive text-sm sm:text-base">
            No products found in this category
          </p>
        </div>
      ) : (
        /* ================= GRID ================= */
        <div
          className="
            grid
            grid-cols-2
            sm:grid-cols-3
            md:grid-cols-4
            lg:grid-cols-5
            xl:grid-cols-6
            gap-3 sm:gap-4
          "
        >
          {filteredProducts.map((product) => (
            <Card key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryProducts;
