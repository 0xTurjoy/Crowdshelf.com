import { FiTruck, FiHeadphones, FiShield, FiTag } from "react-icons/fi";

const Section2 = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* 1. Return & Refund */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone rounded-2xl px-5 py-4 shadow-xs">

          <div className="bg-pale-sage w-14 h-14 rounded-2xl flex items-center justify-center text-matcha text-3xl shrink-0">
            <FiTruck />
          </div>

          <div>
            <h3 className="font-semibold text-lg text-moss">Return & refund</h3>
            <p className="text-olive text-sm">Money back guarantee</p>
          </div>
        </div>

        {/* 2. Quality Support */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone rounded-2xl px-5 py-4 shadow-xs">

          <div className="bg-pale-sage w-14 h-14 rounded-2xl flex items-center justify-center text-matcha text-3xl shrink-0">
            <FiHeadphones />
          </div>

          <div>
            <h3 className="font-semibold text-lg text-moss">Quality Support</h3>
            <p className="text-olive text-sm">Always online 24/7</p>
          </div>
        </div>

        {/* 3. Secure Payment */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone rounded-2xl px-5 py-4 shadow-xs">

          <div className="bg-pale-sage w-14 h-14 rounded-2xl flex items-center justify-center text-matcha text-3xl shrink-0">
            <FiShield />
          </div>

          <div>
            <h3 className="font-semibold text-lg text-moss">Secure Payment</h3>
            <p className="text-olive text-sm">30% off by subscribing</p>
          </div>
        </div>

        {/* 4. Daily Offers */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone rounded-2xl px-5 py-4 shadow-xs">

          <div className="bg-pale-sage w-14 h-14 rounded-2xl flex items-center justify-center text-persimmon text-3xl shrink-0">
            <FiTag />
          </div>

          <div>
            <h3 className="font-semibold text-lg text-moss">Daily Offers</h3>
            <p className="text-persimmon text-sm font-medium">20% off by subscribing</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Section2;
