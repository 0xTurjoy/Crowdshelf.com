import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  FaArrowLeft,
  FaBoxOpen,
  FaCheckCircle,
  FaClock,
  FaCog,
  FaMapMarkerAlt,
  FaMoneyBillWave,
  FaPhoneAlt,
  FaReceipt,
  FaTimesCircle,
  FaUndoAlt,
  FaUser,
} from "react-icons/fa";
import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import { toast } from "react-toastify";

const OrderDetails = () => {
  const { state: order } = useLocation();
  const navigate = useNavigate();
  const axiosSecure = useAxiosSecure();

  const [status, setStatus] = useState(order?.status);
  const [updating, setUpdating] = useState(false);

  if (!order) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-persimmon text-lg">
        Order data not found
      </div>
    );
  }

  const items = Array.isArray(order.items) ? order.items : [];

  const formatCurrency = (value) => `Tk ${Number(value || 0).toLocaleString("en-BD")}`;

  const formatDateTime = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "N/A";
    return date.toLocaleString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusStyle = (statusValue) => {
    switch (statusValue?.toLowerCase()) {
      case "pending":
        return "bg-persimmon/15 text-persimmon";
      case "processing":
        return "bg-pale-sage text-matcha";
      case "delivered":
        return "bg-matcha text-white";
      case "returned":
        return "bg-soft-stone text-moss";
      case "cancelled":
        return "bg-persimmon text-white";
      default:
        return "bg-soft-stone text-olive";
    }
  };

  const getStatusIcon = (statusValue) => {
    switch (statusValue?.toLowerCase()) {
      case "pending":
        return <FaClock className="text-xs" />;
      case "processing":
        return <FaCog className="text-xs" />;
      case "delivered":
        return <FaCheckCircle className="text-xs" />;
      case "returned":
        return <FaUndoAlt className="text-xs" />;
      case "cancelled":
        return <FaTimesCircle className="text-xs" />;
      default:
        return <FaBoxOpen className="text-xs" />;
    }
  };

  const handleStatusUpdate = async () => {
    if (status === order.status) return;

    try {
      setUpdating(true);
      await axiosSecure.patch(`/orders/${order._id}`, { status });
      toast.success("Order status updated");
      order.status = status;
    } catch {
      toast.error("Failed to update status");
      setStatus(order.status);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4">
      <main className="w-full space-y-6">
          <section className="rounded-xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-xs font-semibold text-matcha mb-1.5">
                  CrowdShelf Fulfillment
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-moss">
                  Order Details
                </h1>
                <p className="mt-1 text-olive text-xs sm:text-sm">
                  Order ID: {order._id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-xl border border-matcha bg-warm-white text-matcha px-4 py-2 text-sm font-semibold hover:bg-pale-sage transition-colors cursor-pointer"
              >
                <FaArrowLeft />
                Back
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* LEFT COLUMN: CUSTOMER & ORDERED ITEMS */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
                <h2 className="flex items-center gap-2 text-lg font-bold text-matcha pb-3 border-b border-warm-stone">
                  <FaUser />
                  Customer Information
                </h2>

                <div className="mt-4 space-y-2 text-sm text-moss">
                  <p className="text-lg font-bold text-moss">{order.userName || "Unknown Customer"}</p>
                  <p><strong>Email:</strong> {order.userEmail || "N/A"}</p>
                  <p className="flex items-center gap-2">
                    <FaPhoneAlt className="text-xs text-matcha" />
                    <span>{order.phone || "N/A"}</span>
                  </p>
                  <p><strong>District:</strong> {order.district || "N/A"}</p>
                  <p><strong>Area Type:</strong> {order.areaType || "N/A"}</p>
                  <p className="flex items-start gap-2">
                    <FaMapMarkerAlt className="mt-1 text-xs text-matcha shrink-0" />
                    <span>{order.address || "N/A"}</span>
                  </p>
                  {order.notes && <p><strong>Notes:</strong> {order.notes}</p>}
                </div>
              </div>

              <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
                <h2 className="flex items-center gap-2 text-lg font-bold text-matcha pb-3 border-b border-warm-stone">
                  <FaBoxOpen />
                  Ordered Items ({items.length})
                </h2>

                {items.length === 0 ? (
                  <p className="mt-4 text-sm text-olive">No items found in this order.</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {items.map((item, index) => {
                      const imageSrc =
                        item.image ||
                        item.imageUrl ||
                        (Array.isArray(item.images) ? item.images[0] : null);

                      return (
                        <div
                          key={`${item?.productId || item?.name || "item"}-${index}`}
                          className="rounded-xl border border-warm-stone bg-oat/50 p-4"
                        >
                          <div className="flex gap-4">
                            <div className="h-20 w-20 overflow-hidden rounded-lg border border-warm-stone bg-warm-white shrink-0">
                              {imageSrc ? (
                                <img src={imageSrc} alt={item?.name || "Product"} className="h-full w-full object-cover" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-olive">
                                  No Image
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-moss">{item?.name || "Unnamed Product"}</p>
                              <div className="mt-2 grid gap-2 text-sm text-olive sm:grid-cols-2">
                                <p><strong>Price:</strong> {formatCurrency(item?.price)}</p>
                                <p><strong>Qty:</strong> {item?.quantity ?? 0}</p>
                                <p><strong>Color:</strong> {item?.color || "N/A"}</p>
                                <p><strong>Size:</strong> {item?.size || "N/A"}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: ORDER INFO, STATUS & SUMMARY */}
            <div className="lg:col-span-1 space-y-6">
              <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
                <h2 className="flex items-center gap-2 text-lg font-bold text-matcha pb-3 border-b border-warm-stone">
                  <FaReceipt />
                  Order Information
                </h2>

                <div className="mt-4 space-y-3 text-sm text-moss">
                  <p><strong>Payment:</strong> {order.paymentMethod || "N/A"}</p>
                  <p className="break-all"><strong>Transaction ID:</strong> {order.transactionId || order.trxId || "N/A"}</p>
                  <p><strong>Order Time:</strong> {formatDateTime(order.orderTime)}</p>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <strong>Status:</strong>
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(status)}`}>
                      {getStatusIcon(status)}
                      {status || "N/A"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-warm-stone bg-oat/70 p-3">
                    <label className="text-xs font-semibold text-olive">Update Order Status</label>
                    <div className="mt-2 flex flex-col gap-2">
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full rounded-xl border border-warm-stone bg-warm-white text-moss px-3 py-2 text-sm outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="delivered">Delivered</option>
                        <option value="returned">Returned</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <button
                        type="button"
                        onClick={handleStatusUpdate}
                        disabled={updating}
                        className="w-full rounded-xl bg-matcha px-4 py-2 text-sm font-semibold text-white hover:bg-matcha-hover disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {updating ? "Updating..." : "Update Status"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-warm-stone bg-warm-white p-5 shadow-matcha">
                <h2 className="flex items-center gap-2 text-lg font-bold text-matcha pb-3 border-b border-warm-stone">
                  <FaMoneyBillWave />
                  Price Summary
                </h2>

                <div className="mt-4 space-y-2 text-sm text-moss">
                  <div className="flex items-center justify-between rounded-lg bg-soft-stone px-3 py-2">
                    <span>Sub Total</span>
                    <strong>{formatCurrency(order.subTotal)}</strong>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-soft-stone px-3 py-2">
                    <span>Delivery Fee</span>
                    <strong>{formatCurrency(order.deliveryFee)}</strong>
                  </div>
                  <div className="flex items-center justify-between rounded-lg bg-soft-stone px-3 py-2">
                    <span>Total Quantity</span>
                    <strong>{order.totalQuantity || 0}</strong>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-warm-stone bg-pale-sage px-4 py-3">
                  <span className="font-semibold text-moss">Total Price</span>
                  <span className="text-xl font-bold text-matcha">{formatCurrency(order.totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
      </main>
    </div>
  );
};

export default OrderDetails;
