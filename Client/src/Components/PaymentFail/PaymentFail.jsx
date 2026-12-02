import { XCircle } from "lucide-react";
import { Link } from "react-router-dom";

const PaymentFail = () => {
  return (
    <div className="min-h-screen bg-oat px-4 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-xl border border-warm-stone bg-warm-white shadow-matcha p-6 sm:p-9 text-center">
        <div className="mx-auto w-14 h-14 rounded-xl bg-persimmon/15 text-persimmon flex items-center justify-center mb-4">
          <XCircle className="w-7 h-7" />
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-persimmon/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-persimmon">
          Transaction Unsuccessful
        </div>

        <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-moss">
          Payment Failed
        </h2>

        <p className="mt-3 text-olive text-sm sm:text-base leading-relaxed">
          Your CrowdShelf payment could not be completed. Please try again or
          choose a different payment method.
        </p>

        <div className="mt-6 rounded-xl border border-warm-stone bg-soft-stone p-4 sm:p-5 text-sm text-moss text-left">
          If any amount was deducted, it will be reversed automatically by your
          bank or payment provider.
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Link to="/checkout">
            <button className="w-full rounded-xl bg-persimmon text-white py-3 font-semibold transition hover:bg-persimmon-hover active:scale-[.99] cursor-pointer">
              Try Again
            </button>
          </Link>

          <Link to="/all-products">
            <button className="w-full rounded-xl border border-matcha py-3 font-semibold text-matcha transition hover:bg-pale-sage active:scale-[.99] cursor-pointer">
              Continue Shopping
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentFail;
