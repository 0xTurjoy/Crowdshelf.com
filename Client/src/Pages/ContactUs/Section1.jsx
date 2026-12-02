import { FiPhoneCall, FiMail, FiMapPin } from "react-icons/fi";

const Section1 = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Call Us */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone p-6 rounded-xl shadow-matcha">
          <div
            className="
              bg-pale-sage text-matcha p-4 rounded-xl text-2xl 
              transition-all duration-300 
              hover:bg-matcha hover:text-white
              cursor-pointer shrink-0
            "
          >
            <FiPhoneCall />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-moss">Call Us</h3>
            <p className="text-olive text-sm mt-1">01234-567890</p>
            <p className="text-olive text-sm">01234-567891</p>
          </div>
        </div>

        {/* Email Us */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone p-6 rounded-xl shadow-matcha">
          <div
            className="
              bg-pale-sage text-matcha p-4 rounded-xl text-2xl 
              transition-all duration-300 
              hover:bg-matcha hover:text-white
              cursor-pointer shrink-0
            "
          >
            <FiMail />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-moss">Email Us</h3>
            <p className="text-olive text-sm mt-1">support@crowdshelf.com</p>
            <p className="text-olive text-sm">hello@crowdshelf.com</p>
          </div>
        </div>

        {/* Our Location */}
        <div className="flex items-center gap-4 bg-warm-white border border-warm-stone p-6 rounded-xl shadow-matcha">
          <div
            className="
              bg-pale-sage text-matcha p-4 rounded-xl text-2xl 
              transition-all duration-300 
              hover:bg-matcha hover:text-white
              cursor-pointer shrink-0
            "
          >
            <FiMapPin />
          </div>

          <div>
            <h3 className="text-lg font-semibold text-moss">Our Location</h3>
            <p className="text-olive text-sm mt-1">
              10/25 Eastern Plaza, Hatirpool
            </p>
            <p className="text-olive text-sm">Dhaka-1205, Bangladesh</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Section1;
