import { CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const SuccessPage = () => {
  return (
    <div className="min-h-screen bg-oat px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        <section className="rounded-xl border border-warm-stone bg-warm-white shadow-matcha p-6 sm:p-9 text-center">
          <div className="mx-auto w-14 h-14 rounded-xl bg-pale-sage text-matcha flex items-center justify-center mb-4">
            <CheckCircle className="h-7 w-7" />
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-warm-stone bg-pale-sage px-3 py-1 text-xs font-semibold uppercase tracking-wider text-matcha">
            Payment Confirmed
          </div>

          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-moss leading-tight">
            Order Placed Successfully
          </h1>
          <p className="mt-3 text-sm sm:text-base text-olive leading-relaxed">
            Thank you for shopping with CrowdShelf. Your order has been verified
            and moved to processing. You can track every update from your order
            history.
          </p>

          <div className="mt-6 rounded-xl border border-warm-stone bg-pale-sage/60 p-4 sm:p-5 text-left">
            <p className="text-sm sm:text-base font-semibold text-matcha">
              What happens next
            </p>
            <p className="mt-1.5 text-sm text-moss">
              Our CrowdShelf team will confirm your order, prepare your package,
              and notify you before dispatch.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link to="/purchase-history" className="w-full">
              <button className="w-full rounded-xl bg-matcha py-3 font-semibold text-white transition hover:bg-matcha-hover active:scale-[.99] cursor-pointer">
                View My Orders
              </button>
            </Link>

            <Link to="/all-products" className="w-full">
              <button className="w-full rounded-xl border border-matcha py-3 font-semibold text-matcha transition hover:bg-pale-sage active:scale-[.99] cursor-pointer">
                Continue Shopping
              </button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SuccessPage;
