import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

const PaymentCancel = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-oat px-4">
      <div className="bg-warm-white w-full max-w-lg rounded-xl shadow-matcha p-6 sm:p-9 text-center border border-warm-stone">
        <div className="mx-auto w-14 h-14 rounded-xl bg-soft-stone text-moss flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="inline-flex items-center rounded-full bg-soft-stone px-3 py-1 text-xs font-semibold uppercase tracking-wider text-moss">
          Payment Cancelled
        </div>

        <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-moss mb-2">
          Checkout Paused
        </h2>

        <p className="text-olive text-sm sm:text-base leading-relaxed mb-5">
          You cancelled the CrowdShelf payment before completion. No charge was
          finalized.
        </p>

        <div className="bg-soft-stone/70 border border-warm-stone rounded-xl p-4 mb-6 text-sm text-moss">
          You can return to checkout anytime to complete your order.
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/checkout">
            <button className="w-full bg-matcha text-white py-3 rounded-xl font-semibold hover:bg-matcha-hover active:scale-[.98] transition cursor-pointer">
              Go To Checkout
            </button>
          </Link>

          <Link to="/all-products">
            <button className="w-full border border-matcha py-3 rounded-xl font-semibold text-matcha hover:bg-pale-sage active:scale-[.98] transition cursor-pointer">
              Continue Shopping
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
