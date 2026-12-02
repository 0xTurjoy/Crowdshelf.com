// AllProducts.jsx
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import useAxiosPublic from "../../Hooks/useAxiosPublic";
import Card from "../../Components/Card/Card";

const AllProducts = () => {
  const axiosPublic = useAxiosPublic();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const {
    data: products = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["all-products"],
    queryFn: async () => {
      const res = await axiosPublic.get("/all-products");
      return res.data;
    },
    staleTime: 1000 * 60, // 1 minute cache
    refetchOnWindowFocus: false,
  });

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category !== selectedCategory) return false;
      if (inStockOnly && Number(p.quantity) <= 0) return false;
      return true;
    });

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
  }, [products, selectedCategory, sortBy, inStockOnly]);

  /* ================= LOADING STATE ================= */
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-olive text-lg">Loading products...</p>
      </div>
    );
  }

  /* ================= ERROR STATE ================= */
  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-persimmon text-lg">Failed to load products</p>
      </div>
    );
  }

  /* ================= EMPTY STATE ================= */
  if (!isLoading && !isError && products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="rounded-xl border border-warm-stone bg-warm-white p-10 text-center shadow-matcha">
          <p className="text-moss font-semibold text-lg">No products found</p>
          <p className="text-olive text-sm mt-1">Check back soon for new CrowdShelf items.</p>
        </div>
      </div>
    );
  }

  /* ================= DATA RENDER ================= */
  return (
    <div className="py-6 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Filter / Sort Bar */}
        <div className="rounded-xl border border-warm-stone bg-warm-white p-4 shadow-matcha flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-moss">All Products</h1>
            <p className="text-xs text-olive mt-0.5">
              Showing {filteredProducts.length} of {products.length} products
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-warm-stone bg-warm-white px-3 py-1.5 text-sm text-moss focus:border-matcha focus:ring-4 focus:ring-matcha/16 outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>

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

        {filteredProducts.length === 0 ? (
          <div className="rounded-xl border border-warm-stone bg-warm-white py-14 text-center shadow-matcha">
            <p className="text-moss font-medium">No products match your selected filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {filteredProducts.map((product) => (
              <Card key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AllProducts;
