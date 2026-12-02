import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";

import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import useRole from "../../../Hooks/useRole";

const Cart = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [role, roleLoading] = useRole();
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  /* =====================
     LOAD CART
  ===================== */
  useEffect(() => {
    if (!user || roleLoading) return;

    if (role === "admin") {
      setLoading(false);
      return;
    }

    const loadCart = async () => {
      try {
        const res = await axiosSecure.get(`/carts?email=${user.email}`);
        setCart(res.data);
      } catch {
        toast.error("Failed to load cart");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, [user, axiosSecure, role, roleLoading]);

  /* =====================
     REMOVE ITEM
  ===================== */
  const handleRemove = async (id) => {
    try {
      await axiosSecure.delete(`/carts/${id}`);

      setCart((prev) => prev.filter((item) => item._id !== id));

      // Instantly update cart badge everywhere
      window.dispatchEvent(new Event("cart-updated"));

      toast.success("Removed from cart");
    } catch {
      toast.error("Failed to remove item");
    }
  };

  /* =====================
     UPDATE QUANTITY
  ===================== */
  const updateQuantity = async (item, newQty) => {
    if (newQty < 1) return;

    if (newQty > item.quantity) {
      toast.error(`Only ${item.quantity} items available`);
      return;
    }

    try {
      await axiosSecure.patch(`/carts/${item._id}`, {
        cartQuantity: newQty,
      });

      setCart((prev) =>
        prev.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, cartQuantity: newQty }
            : cartItem
        )
      );
    } catch {
      toast.error("Stock limit exceeded");
    }
  };

  /* =====================
     TOTAL PRICE
  ===================== */
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.cartQuantity,
    0
  );

  /* =====================
     CHECKOUT
  ===================== */
  const handleCheckout = () => {
    if (cart.length === 0) return;

    setCheckoutLoading(true);

    setTimeout(() => {
      navigate("/checkout", {
        state: {
          cartItems: cart.map((item) => ({
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.cartQuantity,
            image: item.cartImage,
            selectedColor: item.selectedColor,
            selectedSize: item.selectedSize,
            stock: item.quantity,
          })),
        },
      });
    }, 1000);
  };

  if (loading || roleLoading) {
    return (
      <div className="max-w-7xl mx-auto p-4 bg-oat">
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-olive text-lg">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (role === "admin") {
    return (
      <div className="max-w-7xl mx-auto p-4 bg-oat">
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-olive">Admin users cannot access cart.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 bg-oat">
      {/* ================= MAIN ================= */}
      <main className="w-full flex flex-col min-h-[80vh] bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-warm-stone">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-moss">
                  Shopping Cart
                </h2>
                <p className="text-xs text-olive">
                  {cart.length} {cart.length === 1 ? "item" : "items"} in your bag
                </p>
              </div>
            </div>
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-xl bg-pale-sage text-matcha flex items-center justify-center mb-4">
                <ShoppingBag size={26} />
              </div>
              <p className="text-moss font-semibold text-lg mb-1">
                Your cart is empty
              </p>
              <p className="text-olive text-sm mb-5">
                Explore CrowdShelf products and add your favorites here.
              </p>
              <Link
                to="/all-products"
                className="px-5 py-2.5 rounded-xl bg-matcha text-white text-sm font-semibold hover:bg-matcha-hover transition-colors"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* ================= ITEMS COLUMN ================= */}
              <div className="lg:col-span-2 space-y-4">
                {/* DESKTOP LIST */}
                <div className="hidden sm:block border border-warm-stone rounded-xl overflow-hidden bg-warm-white">
                  <div className="grid grid-cols-12 bg-soft-stone border-b border-warm-stone px-4 py-3 text-xs font-semibold uppercase tracking-wide text-moss">
                    <div className="col-span-5">Product</div>
                    <div className="col-span-2 text-center">Price</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-2 text-center">Total</div>
                    <div className="col-span-1 text-center"></div>
                  </div>

                  {cart.map((item) => (
                    <div
                      key={item._id}
                      className="grid grid-cols-12 items-center border-b last:border-b-0 border-warm-stone px-4 py-4 text-sm gap-2"
                    >
                      <div className="col-span-5 flex items-center gap-3 min-w-0">
                        <Link to={`/product-details/${item.productId}`} className="shrink-0">
                          <img
                            src={item.cartImage}
                            alt={item.name}
                            className="w-16 h-16 object-cover rounded-lg border border-warm-stone bg-oat"
                          />
                        </Link>
                        <div className="min-w-0">
                          <Link
                            to={`/product-details/${item.productId}`}
                            className="font-medium text-moss hover:text-matcha line-clamp-2 transition-colors"
                          >
                            {item.name}
                          </Link>
                          <div className="flex flex-wrap gap-1.5 mt-1 text-[11px] text-olive">
                            {item.selectedColor && item.selectedColor !== "None" && (
                              <span className="px-2 py-0.5 rounded-full bg-soft-stone">
                                {item.selectedColor}
                              </span>
                            )}
                            {item.selectedSize && item.selectedSize !== "None" && (
                              <span className="px-2 py-0.5 rounded-full bg-soft-stone">
                                {item.selectedSize}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="col-span-2 text-center font-semibold text-matcha">
                        ৳ {item.price}
                      </div>

                      <div className="col-span-2 flex justify-center">
                        <div className="inline-flex items-center border border-warm-stone rounded-full bg-oat px-1.5 py-1 gap-2">
                          <button
                            type="button"
                            disabled={item.cartQuantity <= 1}
                            onClick={() =>
                              updateQuantity(item, item.cartQuantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-full flex items-center justify-center text-matcha hover:bg-pale-sage disabled:opacity-40 cursor-pointer transition-colors"
                          >
                            <Minus size={13} />
                          </button>

                          <span className="font-semibold text-moss text-xs min-w-4 text-center">
                            {item.cartQuantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (item.cartQuantity >= item.quantity) {
                                toast.error("Stock limit reached");
                                return;
                              }
                              updateQuantity(item, item.cartQuantity + 1);
                            }}
                            aria-label="Increase quantity"
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-matcha hover:bg-pale-sage transition-colors ${
                              item.cartQuantity >= item.quantity
                                ? "opacity-40 cursor-not-allowed"
                                : "cursor-pointer"
                            }`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>

                      <div className="col-span-2 text-center font-bold text-moss">
                        ৳ {item.price * item.cartQuantity}
                      </div>

                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemove(item._id)}
                          aria-label="Remove item"
                          className="p-1.5 rounded-full text-olive hover:text-persimmon hover:bg-persimmon/10 cursor-pointer transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* MOBILE CARDS */}
                <div className="sm:hidden space-y-3">
                  {cart.map((item) => (
                    <div
                      key={item._id}
                      className="border border-warm-stone bg-warm-white rounded-xl p-4"
                    >
                      <div className="flex gap-3 mb-3">
                        <img
                          src={item.cartImage}
                          alt={item.name}
                          className="w-20 h-20 object-cover rounded-lg border border-warm-stone bg-oat shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <p className="font-semibold text-moss line-clamp-2 text-sm">
                              {item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleRemove(item._id)}
                              className="text-olive hover:text-persimmon cursor-pointer p-1"
                            >
                              <X size={16} />
                            </button>
                          </div>
                          <p className="text-xs text-olive mt-1">
                            Color: {item.selectedColor || "None"} · Size:{" "}
                            {item.selectedSize || "None"}
                          </p>
                          <p className="text-sm font-semibold text-matcha mt-1">
                            ৳ {item.price}
                          </p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-warm-stone">
                        <div className="inline-flex items-center border border-warm-stone rounded-full bg-oat px-1.5 py-0.5 gap-2">
                          <button
                            type="button"
                            disabled={item.cartQuantity <= 1}
                            onClick={() =>
                              updateQuantity(item, item.cartQuantity - 1)
                            }
                            className="w-6 h-6 rounded-full flex items-center justify-center text-matcha disabled:opacity-40"
                          >
                            <Minus size={13} />
                          </button>
                          <span className="text-xs font-semibold text-moss">
                            {item.cartQuantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (item.cartQuantity >= item.quantity) {
                                toast.error("Stock limit reached");
                                return;
                              }
                              updateQuantity(item, item.cartQuantity + 1);
                            }}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-matcha ${
                              item.cartQuantity >= item.quantity
                                ? "opacity-40 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>

                        <span className="font-bold text-moss text-sm">
                          Total: ৳ {item.price * item.cartQuantity}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ================= STICKY SUMMARY CARD ================= */}
              <div className="lg:col-span-1 lg:sticky lg:top-28 border border-warm-stone bg-soft-stone/70 rounded-xl p-5 space-y-4">
                <h3 className="text-base font-bold text-moss border-b border-warm-stone pb-3">
                  Order Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-olive">
                    <span>Items ({cart.length})</span>
                    <span className="font-medium text-moss">৳ {totalPrice}</span>
                  </div>
                  <div className="flex justify-between text-olive">
                    <span>Delivery Fee</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>

                <div className="border-t border-warm-stone pt-3 flex justify-between items-center text-moss">
                  <span className="font-semibold">Subtotal</span>
                  <span className="font-bold text-xl text-matcha">
                    ৳ {totalPrice}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="w-full bg-matcha text-white py-2.5 rounded-xl font-semibold hover:bg-matcha-hover disabled:opacity-70 transition-colors cursor-pointer"
                >
                  {checkoutLoading ? "Processing..." : "PROCEED TO CHECKOUT"}
                </button>

                <Link to="/all-products" className="block">
                  <button
                    type="button"
                    className="w-full border border-matcha py-2 rounded-xl text-matcha font-semibold text-sm hover:bg-pale-sage transition-colors cursor-pointer"
                  >
                    CONTINUE SHOPPING
                  </button>
                </Link>
              </div>
            </div>
          )}
      </main>
    </div>
  );
};

export default Cart;
