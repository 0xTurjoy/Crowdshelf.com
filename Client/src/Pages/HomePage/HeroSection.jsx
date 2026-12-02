import {
  FaShoppingCart,
  FaMoneyBillWave,
  FaTruck,
  FaLock,
  FaPhoneAlt,
  FaUndoAlt,
  FaStar,
} from "react-icons/fa";
import { Link } from "react-router-dom";

import Image1 from "../../assets/Images/image (1).jfif";
import Image2 from "../../assets/Images/image (2).jfif";
import Image3 from "../../assets/Images/image (3).jfif";
import CampaignBannerSlot from "./CampaignBannerSlot";

const DEFAULT_HERO_SLIDES = [
  { _id: "default-1", imageUrl: Image1, title: "CrowdShelf Campaign 1", link: "" },
  { _id: "default-2", imageUrl: Image2, title: "CrowdShelf Campaign 2", link: "" },
  { _id: "default-3", imageUrl: Image3, title: "CrowdShelf Campaign 3", link: "" },
];

const HeroSection = () => {
  return (
    <div className="w-full p-2.5 sm:p-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-5 gap-3 sm:gap-4 items-stretch">
        {/* SPOT 1: HERO CAMPAIGN SLIDER (Responsive 1476x522 ratio across all devices) */}
        <div className="lg:col-span-9 xl:col-span-4">
          <CampaignBannerSlot
            spot="hero"
            fallbackSlides={DEFAULT_HERO_SLIDES}
            wrapperClassName=""
            boxClassName="aspect-[1476/522]"
            imageClassName="w-full h-full object-contain"
          />
        </div>

        {/* INFO BOX (Desktop Only - matches hero height cleanly) */}
        <div className="hidden lg:flex lg:col-span-3 xl:col-span-1 lg:h-full bg-warm-white border border-warm-stone rounded-xl p-2.5 xl:p-3.5 shadow-matcha flex-col justify-between gap-1.5 xl:gap-2">
          {/* Title */}
          <div className="border border-warm-stone bg-soft-stone rounded-lg px-2.5 py-1.5 xl:px-3 xl:py-2">
            <h3 className="text-xs xl:text-sm font-semibold text-moss flex items-center gap-2">
              <span className="p-1 xl:p-1.5 rounded-lg bg-pale-sage text-matcha">
                <FaShoppingCart className="text-[11px] xl:text-xs" />
              </span>
              Online Shopping
            </h3>
          </div>

          {/* Features */}
          <div className="space-y-1 xl:space-y-1.5 text-[11px] xl:text-xs text-moss">
            <Feature icon={<FaMoneyBillWave className="text-matcha" />} text="Cash on Delivery" />
            <Feature icon={<FaTruck className="text-matcha" />} text="Fast Delivery" />
            <Feature icon={<FaLock className="text-matcha" />} text="100% Secure Payment" />
            <Feature icon={<FaPhoneAlt className="text-matcha" />} text="24/7 Customer Support" />
            <Feature icon={<FaUndoAlt className="text-matcha" />} text="Easy Return Policy" />
            <Feature icon={<FaStar className="text-persimmon" />} text="Trusted Quality Products" />
          </div>

          {/* Button */}
          <Link to="/all-products">
            <button className="w-full bg-matcha text-white text-xs py-2 xl:py-2.5 rounded-xl hover:bg-matcha-hover transition font-semibold cursor-pointer">
              Shop Now
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

/* Reusable Feature Component */
const Feature = ({ icon, text }) => (
  <div className="flex items-center gap-2 border border-warm-stone bg-warm-white rounded-lg p-1 xl:p-1.5">
    <span className="p-1 xl:p-1.5 rounded-lg bg-pale-sage shrink-0">{icon}</span>
    <span className="font-medium text-moss truncate">{text}</span>
  </div>
);

export default HeroSection;
