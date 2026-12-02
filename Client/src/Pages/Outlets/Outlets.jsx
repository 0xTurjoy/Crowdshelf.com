import { MapPin, Clock, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";

const outlets = [
  {
    name: "CrowdShelf Flagship — Hatirpool",
    address: "10/25 (9th Commercial Floor), Eastern Plaza, 70 Bir Uttam C.R Datta Road, Dhaka-1205",
    hours: "Sat – Thu: 10:00 AM – 8:30 PM",
    phone: "01234-567890",
  },
  {
    name: "CrowdShelf Experience Hub — Banani",
    address: "House 42, Road 11, Block F, Banani, Dhaka-1213",
    hours: "Daily: 11:00 AM – 9:00 PM",
    phone: "01234-567891",
  },
  {
    name: "CrowdShelf Pickup Lounge — Dhanmondi",
    address: "Level 3, Satmasjid Road Plaza, Dhanmondi 27, Dhaka-1209",
    hours: "Sat – Thu: 10:30 AM – 8:00 PM",
    phone: "01234-567892",
  },
];

const Outlets = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="rounded-xl border border-warm-stone bg-warm-white p-6 sm:p-8 shadow-matcha">
        <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-xs font-semibold text-matcha">
          Store Locator
        </span>
        <h1 className="mt-3 text-2xl sm:text-3xl font-bold text-moss">
          CrowdShelf Outlets
        </h1>
        <p className="mt-2 text-sm sm:text-base text-olive max-w-2xl">
          Visit our physical showrooms and pickup lounges to inspect products in person or collect your online orders.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {outlets.map((outlet) => (
          <div
            key={outlet.name}
            className="rounded-xl border border-warm-stone bg-warm-white p-6 shadow-matcha flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-moss">{outlet.name}</h2>
              <p className="text-sm text-olive leading-relaxed">{outlet.address}</p>
            </div>

            <div className="pt-4 border-t border-warm-stone space-y-2 text-xs text-moss">
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-matcha shrink-0" />
                <span>{outlet.hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-matcha shrink-0" />
                <span>{outlet.phone}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link
          to="/all-products"
          className="inline-flex items-center justify-center rounded-full bg-matcha px-6 py-2.5 text-sm font-semibold text-white hover:bg-matcha-hover transition-colors"
        >
          Explore All Products
        </Link>
      </div>
    </div>
  );
};

export default Outlets;
