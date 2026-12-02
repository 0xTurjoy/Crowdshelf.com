import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import ManageProductsTable from "../ManageProducts/ManageProductsTable";

const Inventory = () => {
  const axiosSecure = useAxiosSecure();

  /* ================= LOAD PRODUCTS ================= */
  const {
    data: products = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["manage-products"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/products");
      return data;
    },
  });

  /* ================= DELETE PRODUCT (SWEET ALERT) ================= */
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This product will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3B593F",
      cancelButtonColor: "#D95D39",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await axiosSecure.delete(`/products/${id}`);
      toast.success("Product deleted successfully");
      refetch();
    } catch {
      toast.error("Failed to delete product");
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 bg-oat">
      {/* ================= MAIN ================= */}
      <main className="w-full flex flex-col min-h-[80vh] bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-4 sm:p-6">

          {/* ===== LOADING ===== */}
          {isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-olive text-lg">
                Loading products...
              </p>
            </div>
          )}

          {/* ===== ERROR ===== */}
          {isError && !isLoading && (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-persimmon text-lg">
                Failed to load products
              </p>
            </div>
          )}

          {/* ===== CONTENT ===== */}
          {!isLoading && !isError && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-warm-stone">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-moss">
                    Inventory & Products
                  </h2>
                  <p className="text-xs text-olive mt-0.5">
                    {products.length} total items · Low stock (&le; 5) highlighted in Persimmon
                  </p>
                </div>
              </div>

              {products.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-olive text-lg">
                    No products found
                  </p>
                </div>
              ) : (
                <ManageProductsTable
                  products={products}
                  onDelete={handleDelete}
                />
              )}
            </>
          )}
      </main>
    </div>
  );
};

export default Inventory;
