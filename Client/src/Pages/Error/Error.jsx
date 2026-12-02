import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, ShoppingBag } from "lucide-react";

const Error = () => {
  return (
    <div className="min-h-[75vh] bg-oat px-4 flex items-center justify-center">
      <div className="w-full max-w-lg rounded-xl border border-warm-stone bg-warm-white p-8 text-center shadow-matcha">
        <div className="inline-flex items-center gap-2 rounded-full bg-persimmon/15 px-3 py-1 text-xs font-semibold text-persimmon">
          <AlertCircle className="h-4 w-4" />
          Page Not Found
        </div>

        <h1 className="mt-4 text-6xl font-extrabold text-persimmon">404</h1>
        <h2 className="mt-2 text-2xl font-bold text-moss">
          We couldn&apos;t find that page
        </h2>
        <p className="mt-2 text-sm text-olive">
          The page you are looking for may have moved or no longer exists on CrowdShelf.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-matcha px-5 py-2.5 text-sm font-semibold text-white hover:bg-matcha-hover transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            to="/all-products"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-matcha px-5 py-2.5 text-sm font-semibold text-matcha hover:bg-pale-sage transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Error;
