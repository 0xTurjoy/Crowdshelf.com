import { FaEdit, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";

const ManageProductsTable = ({ products, onDelete }) => {
  return (
    <>
      {/* ================= DESKTOP / LAPTOP ================= */}
      <div className="hidden lg:block border border-warm-stone rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 bg-soft-stone border-b border-warm-stone px-4 py-3 text-xs font-semibold uppercase tracking-wide text-moss">
          <div className="col-span-4">Product</div>
          <div className="col-span-2 text-center">Category</div>
          <div className="col-span-2 text-center">Price</div>
          <div className="col-span-2 text-center">Stock</div>
          <div className="col-span-2 text-center">Action</div>
        </div>

        {products.map((product) => (
          <div
            key={product._id}
            className="grid grid-cols-12 items-center border-b last:border-b-0 border-warm-stone px-4 py-4 text-sm hover:bg-oat/60 transition-colors"
          >
            <div className="col-span-4 flex items-center gap-3">
              <img
                src={
                  product.images?.[0] ||
                  product.categoryImage ||
                  "https://via.placeholder.com/80"
                }
                alt={product.name}
                className="w-16 h-16 object-contain rounded border border-warm-stone bg-oat"
              />
              <p className="font-medium text-moss line-clamp-2">
                {product.name}
              </p>
            </div>

            <div className="col-span-2 text-center text-olive">
              {product.category}
            </div>

            <div className="col-span-2 text-center font-semibold text-matcha">
              ৳ {product.finalAmount || product.price}
            </div>

            <div className="col-span-2 text-center">
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold ${product.quantity <= 5
                    ? "bg-persimmon text-white"
                    : "bg-pale-sage text-matcha"
                  }`}
              >
                {product.quantity} pcs
              </span>
            </div>

            <div className="col-span-2 flex justify-center gap-4">
              <Link to={`/admin/edit-products/${product._id}`}>
                <button className="text-matcha hover:text-matcha-hover cursor-pointer">
                  <FaEdit size={18} />
                </button>
              </Link>

              <button
                onClick={() => onDelete(product._id)}
                className="text-persimmon hover:text-persimmon-hover cursor-pointer"
              >
                <FaTrash size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ================= MOBILE + TABLET ================= */}
      <div className="lg:hidden space-y-4">
        {products.map((product) => (
          <div
            key={product._id}
            className="border border-warm-stone rounded-xl p-4 bg-warm-white shadow-matcha"
          >
            <div className="flex gap-4">
              <img
                src={
                  product.images?.[0] ||
                  product.categoryImage ||
                  "https://via.placeholder.com/80"
                }
                alt={product.name}
                className="w-24 h-24 sm:w-20 sm:h-20 object-contain rounded border border-warm-stone bg-oat"
              />


              <div className="flex-1">
                <h3 className="font-semibold text-moss line-clamp-2">
                  {product.name}
                </h3>

                <p className="text-sm text-olive">
                  Category: {product.category}
                </p>

                <p className="text-matcha font-semibold mt-1">
                  ৳ {product.finalAmount || product.price}
                </p>

                <span
                  className={`inline-block mt-2 px-2.5 py-1 rounded-full text-xs font-semibold ${product.quantity <= 5
                      ? "bg-persimmon text-white"
                      : "bg-pale-sage text-matcha"
                    }`}
                >
                  Stock: {product.quantity}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <Link to={`/admin/edit-products/${product._id}`}>
                <button className="px-4 py-1.5 text-sm border border-matcha text-matcha rounded hover:bg-pale-sage cursor-pointer">
                  Edit
                </button>
              </Link>

              <button
                onClick={() => onDelete(product._id)}
                className="px-4 py-1.5 text-sm border border-persimmon text-persimmon rounded hover:bg-persimmon/10 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default ManageProductsTable;
