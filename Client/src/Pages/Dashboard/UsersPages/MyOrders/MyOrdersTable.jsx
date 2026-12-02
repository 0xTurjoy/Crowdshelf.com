import { Link } from "react-router-dom";

const MyOrdersTable = ({ orders }) => {
  const sortedOrders = [...orders].sort(
    (a, b) => b.orderTimestamp - a.orderTimestamp
  );

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-persimmon/15 text-persimmon";
      case "processing":
        return "bg-pale-sage text-matcha";
      case "delivered":
        return "bg-pale-sage text-matcha font-semibold";
      case "returned":
        return "bg-soft-stone text-moss";
      case "cancelled":
        return "bg-persimmon text-white";
      default:
        return "bg-soft-stone text-olive";
    }
  };

  const formatDateTime = (time) =>
    new Date(time).toLocaleString("en-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  return (
    <div className="flex flex-col min-h-[80vh]">
      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block overflow-x-auto border border-warm-stone rounded-xl">
        <div className="grid grid-cols-12 bg-soft-stone border-b border-warm-stone px-4 py-3 text-xs font-semibold uppercase tracking-wide text-moss">
          <div className="col-span-5">Products</div>
          <div className="col-span-2 text-center">Date & Time</div>
          <div className="col-span-1 text-center">Payment</div>
          <div className="col-span-2 text-center">Status</div>
          <div className="col-span-2 text-center">Total</div>
        </div>

        {sortedOrders.map((order) => (
          <div
            key={order._id}
            className="grid grid-cols-12 items-start border-b last:border-b-0 border-warm-stone px-4 py-4 text-sm bg-warm-white"
          >
            <div className="col-span-5 space-y-2">
              {order.items.map((item, index) => (
                <div key={index}>
                  <p className="font-medium text-moss truncate" title={item.name}>
                    {item.name}
                  </p>
                  <p className="text-xs text-olive">
                    Qty: {item.quantity} | Color: {item.color || "N/A"} | Size:{" "}
                    {item.size || "N/A"}
                  </p>
                </div>
              ))}
            </div>

            <div className="col-span-2 text-center text-xs text-olive">
              {formatDateTime(order.orderTime)}
            </div>

            <div className="col-span-1 text-center uppercase text-olive">
              {order.paymentMethod}
            </div>

            <div className="col-span-2 text-center">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                  order.status
                )}`}
              >
                {order.status}
              </span>
            </div>

            <div className="col-span-2 text-center font-semibold text-matcha">
              ৳ {order.totalPrice}
            </div>
          </div>
        ))}
      </div>

      {/* ================= MOBILE VIEW ================= */}
<div className="md:hidden space-y-4">
  {sortedOrders.map((order) => (
    <div
      key={order._id}
      className="border border-warm-stone bg-warm-white rounded-xl p-4 space-y-4"
    >
      {/* PRODUCTS */}
      <div>
        <p className="text-xs text-olive mb-2">Products</p>

        {order.items.map((item, index) => (
          <div
            key={index}
            className="flex items-start gap-3 mb-3"
          >
            {/* LEFT TEXT */}
            <div className="flex-1">
              <p
                className="text-sm font-medium text-moss max-w-[160px]"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {item.name}
              </p>

              <p className="text-xs text-olive mt-1">
                Qty: {item.quantity} | Color: {item.color || "N/A"} | Size:{" "}
                {item.size || "N/A"}
              </p>
            </div>

            {/* RIGHT IMAGE */}
            <div className="w-14 h-14 shrink-0 border border-warm-stone rounded bg-oat">
              <img
                src={item.image || "https://via.placeholder.com/80"}
                alt={item.name}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        ))}
      </div>

      {/* DATE */}
      <div className="flex justify-between text-xs text-olive">
        <span>Date</span>
        <span>{formatDateTime(order.orderTime)}</span>
      </div>

      {/* PAYMENT */}
      <div className="flex justify-between text-xs text-olive">
        <span>Payment</span>
        <span className="uppercase">{order.paymentMethod}</span>
      </div>

      {/* STATUS */}
      <div className="flex justify-between text-xs">
        <span className="text-olive">Status</span>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
            order.status
          )}`}
        >
          {order.status}
        </span>
      </div>

      {/* TOTAL */}
      <div className="flex justify-between font-semibold pt-2 border-t border-warm-stone text-moss">
        <span>Total</span>
        <span className="text-matcha">
          ৳ {order.totalPrice}
        </span>
      </div>
    </div>
  ))}
</div>


      {/* ================= CONTINUE SHOPPING ================= */}
      <div className="mt-auto pt-6">
        <Link to="/all-products">
          <button
            type="button"
            className="w-full border border-matcha py-2.5 rounded-xl text-matcha font-semibold hover:bg-pale-sage transition-colors cursor-pointer"
          >
            CONTINUE SHOPPING
          </button>
        </Link>
      </div>
    </div>
  );
};

export default MyOrdersTable;
