import image from "../../../src/assets/About/about_img.jpg";

const Section1 = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">

      {/* MAIN CONTAINER */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">

        {/* LEFT IMAGE SIDE */}
        <div className="relative flex justify-center lg:justify-start">

          {/* IMAGE */}
          <div
            className="
              border-[6px] sm:border-[8px] border-warm-white shadow-md overflow-hidden 
              rounded-tl-[90px] sm:rounded-tl-[120px] 
              rounded-tr-[20px] rounded-br-[20px] rounded-bl-[20px]
            "
          >
            <img
              src={image}
              alt="about"
              className="
                w-[310px] h-[360px]
                sm:w-[420px] sm:h-[480px]
                lg:w-[520px] lg:h-[580px]
                object-cover
                rounded-tl-[80px] sm:rounded-tl-[110px]
                rounded-tr-[15px] rounded-br-[15px] rounded-bl-[15px]
              "
            />
          </div>

          {/* 12+ YEARS BADGE */}
          <div
            className="
              absolute 
              top-[45%] sm:top-[48%]
              -right-6 sm:-right-10
              bg-matcha
              w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 
              rounded-full
              flex flex-col justify-center items-center 
              text-white shadow-lg border-[6px] sm:border-[8px] border-warm-white
            "
          >
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">12+</p>
            <p className="text-[10px] sm:text-xs text-center leading-tight">
              Years <br /> Experience
            </p>
          </div>

          {/* REVIEW CARD */}
          <div
            className="
              absolute 
              -bottom-4 sm:bottom-2 left-2 sm:left-8 
              bg-forest text-forest-ink 
              p-4 sm:p-6 
              rounded-[22px] sm:rounded-[28px] rounded-tr-[60px] sm:rounded-tr-[70px] 
              w-[240px] sm:w-[300px] lg:w-[360px] 
              shadow-lg border border-warm-stone/20
            "
          >
            <p className="text-xs sm:text-sm leading-relaxed">
              CrowdShelf makes discovering quality everyday essentials effortless, reliable, and fast.
            </p>

            <p className="mt-3 sm:mt-4 text-persimmon font-semibold tracking-wide text-xs sm:text-sm">
              —— CROWDSHELF TEAM
            </p>
          </div>
        </div>

        {/* RIGHT TEXT CONTENT */}
        <div className="text-left">

          <p className="text-matcha font-semibold text-base sm:text-lg">
            About CrowdShelf
          </p>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-moss mt-2 mb-3 leading-snug">
            Thoughtfully Curated Essentials Built Around Trust
          </h2>

          <p className="text-olive mb-6 text-sm sm:text-base">
            At CrowdShelf, we bring together verified products, transparent pricing, and dependable delivery across Bangladesh.
          </p>

          {/* FEATURES LIST */}
          <div className="space-y-4 sm:space-y-5">

            {[
              {
                title: "Trusted Partner",
                desc: "Every item is sourced from verified suppliers and checked before dispatch.",
              },
              {
                title: "Quality Products",
                desc: "Curated collections across electronics, fashion, home, and daily essentials.",
              },
              {
                title: "Fast Delivery",
                desc: "Swift doorstep delivery with live order tracking from checkout to arrival.",
              },
              {
                title: "Secure Payment",
                desc: "Protected SSLCommerz checkout and transparent order history.",
              },
            ].map((item, idx) => (
              <div className="flex gap-3 sm:gap-4 items-start justify-start" key={idx}>
                
                {/* icon circle */}
                <div className="bg-pale-sage border border-warm-stone w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-matcha font-bold text-base shrink-0">
                  ✓
                </div>

                <div>
                  <h3 className="font-bold text-base sm:text-lg text-moss">{item.title}</h3>
                  <p className="text-olive text-sm">
                    {item.desc}
                  </p>
                </div>

              </div>
            ))}

          </div>
        </div>

      </div>
    </div>
  );
};

export default Section1;
