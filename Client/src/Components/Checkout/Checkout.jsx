import { useEffect, useState } from "react";
import useAuth from "../../Hooks/useAuth";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import useRole from "../../Hooks/useRole";
import { toast } from "react-toastify";

const Checkout = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [role, roleLoading] = useRole();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderLoading, setOrderLoading] = useState(false);

  // User info
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [areaType, setAreaType] = useState("inside");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Payment
  const [paymentMethod] = useState("sslcommerz");

  const [errors, setErrors] = useState({});

  const DELIVERY_FEE = areaType === "inside" ? 100 : 150;

  /* =====================
     LOAD CART
  ===================== */
  useEffect(() => {
    if (!user) return;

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
  }, [user, axiosSecure]);

  /* =====================
     PRICE
  ===================== */
  const subTotal = cart.reduce(
    (sum, item) => sum + item.price * item.cartQuantity,
    0
  );

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.cartQuantity,
    0
  );

  const totalPrice = subTotal;

  /* =====================
     VALIDATION
  ===================== */
  const validate = () => {
    const newErrors = {};

    if (!phone) newErrors.phone = "Phone number is required";
    else if (!/^01\d{9}$/.test(phone))
      newErrors.phone = "Enter valid Bangladeshi number";

    if (!district) newErrors.district = "District is required";
    if (!address) newErrors.address = "Address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* =====================
     PLACE ORDER
  ===================== */
  const handlePlaceOrder = async () => {
    if (!validate()) return;

    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setOrderLoading(true);

    const orderData = {
      userEmail: user.email,
      userName: user.displayName,
      phone,
      district,
      areaType,
      address,
      notes,

      items: cart.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.cartQuantity,
        image: item.cartImage,
        color: item.selectedColor || null,
        size: item.selectedSize || null,
      })),

      totalQuantity,
      subTotal,
      deliveryFee: DELIVERY_FEE,
      totalAmount: totalPrice + DELIVERY_FEE,
      paymentMethod,
      customer: {
        name: user.displayName || "Customer",
        phone,
        address,
        city: district,
        postcode: "0000",
        country: "Bangladesh",
      },
      shipping: {
        name: user.displayName || "Customer",
        phone,
        address,
        city: district,
        postcode: "0000",
        country: "Bangladesh",
      },
    };

    try {
      const res = await axiosSecure.post("/payment/init", orderData);
      const gatewayUrl = res.data?.gatewayUrl;

      if (!gatewayUrl) {
        throw new Error("Gateway URL missing");
      }

      window.location.replace(gatewayUrl);
    } catch (error) {
      setOrderLoading(false);
      toast.error(
        error.response?.data?.message || "Failed to place order"
      );
    }
  };

  if (loading || roleLoading) {
    return (
      <p className="text-center mt-20 text-olive">
        Loading checkout...
      </p>
    );
  }
  if (role === "admin") {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-olive">
        Admin users can’t place orders. Please use a customer account.
      </div>
    );
  }

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 rounded-xl border bg-warm-white text-moss text-sm ${
      errors[field] ? "border-persimmon" : "border-warm-stone"
    } focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <span className="inline-block px-3 py-1 rounded-full bg-pale-sage text-matcha text-xs font-semibold mb-2">
          CrowdShelf Secure Checkout
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-moss">
          Checkout
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {/* LEFT */}
        <div className="md:col-span-2 bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-6 space-y-4">
          <h3 className="text-lg font-bold text-moss border-b border-warm-stone pb-3">
            Shipping Details
          </h3>

          <div>
            <label className="block text-xs font-medium text-olive mb-1">
              Account Email
            </label>
            <input
              value={user?.email || ""}
              disabled
              className="w-full border border-warm-stone px-3.5 py-2.5 rounded-xl bg-soft-stone text-olive text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-olive mb-1">
                Phone Number
              </label>
              <input
                className={inputClass("phone")}
                placeholder="e.g. 01XXXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-olive mb-1">
                District
              </label>
              <input
                className={inputClass("district")}
                placeholder="Enter district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-olive mb-1">
              Delivery Zone
            </label>
            <select
              className="w-full bg-warm-white text-moss text-sm border border-warm-stone px-3.5 py-2.5 rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 focus:outline-none"
              value={areaType}
              onChange={(e) => setAreaType(e.target.value)}
            >
              <option value="inside">Dhaka (Inside) – ৳100</option>
              <option value="outside">Outside Dhaka – ৳150</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-olive mb-1">
              Full Address
            </label>
            <textarea
              rows="3"
              className={inputClass("address")}
              placeholder="House, road, area details"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-olive mb-1">
              Order Notes (Optional)
            </label>
            <textarea
              rows="2"
              className="w-full bg-warm-white text-moss text-sm border border-warm-stone px-3.5 py-2.5 rounded-xl focus:border-matcha focus:ring-4 focus:ring-matcha/16 focus:outline-none"
              placeholder="Delivery instructions or preferences"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <p className="text-sm text-matcha bg-pale-sage border border-warm-stone rounded-xl px-4 py-2.5">
            Delivery charge: ৳ {DELIVERY_FEE} will be added to your order total.
          </p>
        </div>

        {/* RIGHT */}
        <div className="bg-warm-white border border-warm-stone rounded-xl shadow-matcha p-6 h-fit md:sticky md:top-28">
          <h3 className="text-lg font-bold mb-1 text-moss">
            Order Summary
          </h3>

          <p className="text-xs text-olive mb-4 pb-3 border-b border-warm-stone">
            Total Quantity: {totalQuantity}
          </p>

          <div className="divide-y divide-warm-stone max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item._id}
                className="flex gap-3 items-center py-3"
              >
                <img
                  src={item.cartImage}
                  alt={item.name}
                  className="w-12 h-12 object-cover rounded-lg border border-warm-stone bg-oat shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-moss line-clamp-2">
                    {item.name} × {item.cartQuantity}
                  </p>
                  <p className="text-xs text-olive">
                    {item.selectedColor && `Color: ${item.selectedColor}`}{" "}
                    {item.selectedSize && `| Size: ${item.selectedSize}`}
                  </p>
                </div>

                <span className="text-sm font-semibold text-matcha shrink-0">
                  ৳ {item.price * item.cartQuantity}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-warm-stone mt-4 pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-olive">
              <span>Subtotal</span>
              <span className="font-medium text-moss">৳ {totalPrice}</span>
            </div>
            <div className="flex justify-between text-olive">
              <span>Delivery</span>
              <span className="font-medium text-moss">৳ {DELIVERY_FEE}</span>
            </div>
          </div>

          <div className="flex justify-between items-center font-bold text-lg mt-3 pt-3 border-t border-warm-stone text-moss">
            <span>Total</span>
            <span className="text-matcha">৳ {totalPrice + DELIVERY_FEE}</span>
          </div>

          <button
            type="button"
            onClick={handlePlaceOrder}
            disabled={orderLoading}
            className="w-full mt-5 bg-matcha text-white py-3 rounded-xl font-semibold text-sm hover:bg-matcha-hover disabled:opacity-70 transition-colors cursor-pointer"
          >
            {orderLoading
              ? "Redirecting to SSLCommerz..."
              : "Proceed to SSLCommerz Payment"}
          </button>
          <p className="text-[11px] text-center text-olive mt-2.5">
            Secured by SSLCommerz · CrowdShelf Verified Checkout
          </p>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
