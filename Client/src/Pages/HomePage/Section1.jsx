import { FaShieldAlt, FaTruck, FaUndo, FaLock } from "react-icons/fa";

const Section1 = () => {
  const features = [
    {
      icon: <FaShieldAlt />,
      title: "Official Warranty",
      desc: "1 Year Brand Warranty",
    },
    {
      icon: <FaTruck />,
      title: "Fast Delivery",
      desc: "Get your order in 48 hours",
    },
    {
      icon: <FaUndo />,
      title: "Easy Return",
      desc: "7 Days Return Policy",
    },
    {
      icon: <FaLock />,
      title: "Secure Payment",
      desc: "SSL Secured Checkout",
    },
  ];

  return (
    <section className="mt-2 sm:mt-3 px-2.5 sm:px-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {features.map((item, index) => (
          <div
            key={index}
            className="flex items-center gap-2.5 sm:gap-4 p-2.5 sm:p-4 bg-warm-white border border-warm-stone rounded-xl shadow-matcha"
          >
            {/* ICON */}
            <div className="bg-pale-sage p-2 sm:p-3 rounded-xl shrink-0">
              <span className="text-matcha text-base sm:text-xl lg:text-2xl">
                {item.icon}
              </span>
            </div>

            {/* TEXT */}
            <div>
              <h4 className="font-semibold text-moss text-xs sm:text-sm lg:text-base">
                {item.title}
              </h4>
              <p className="text-olive text-[11px] sm:text-xs lg:text-sm">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Section1;
