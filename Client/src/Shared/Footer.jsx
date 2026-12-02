import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import logo from "../../src/assets/Logo/logo-footer.png";

const Footer = () => {
  return (
    <footer className="bg-forest text-forest-ink pt-10 pb-24 md:pb-12 px-4 sm:px-6 md:px-12 lg:px-20 border-t border-warm-stone/20">
      <div className="max-w-7xl mx-auto">
        {/* Top Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 border-b border-forest-ink/15 pb-8">
          {/* Logo + Social */}
          <div className="text-center md:text-left">
            <img
              src={logo}
              alt="CrowdShelf Logo"
              className="mx-auto md:mx-0 w-24 mb-3 object-contain"
            />
            <p className="text-forest-ink/75 text-sm mb-4 max-w-xs mx-auto md:mx-0">
              Curated everyday essentials delivered to your doorstep with care.
            </p>
            <div className="flex justify-center md:justify-start space-x-4">
              <a href="#" className="p-2 rounded-full bg-forest-ink/10 text-forest-ink/85 hover:bg-matcha hover:text-white transition-colors">
                <FaTwitter size={16} />
              </a>
              <a href="#" className="p-2 rounded-full bg-forest-ink/10 text-forest-ink/85 hover:bg-matcha hover:text-white transition-colors">
                <FaFacebook size={16} />
              </a>
              <a href="#" className="p-2 rounded-full bg-forest-ink/10 text-forest-ink/85 hover:bg-matcha hover:text-white transition-colors">
                <FaInstagram size={16} />
              </a>
              <a href="#" className="p-2 rounded-full bg-forest-ink/10 text-forest-ink/85 hover:bg-matcha hover:text-white transition-colors">
                <FaLinkedin size={16} />
              </a>
            </div>
          </div>

          {/* Location */}
          <div className="text-center md:text-left">
            <h3 className="text-white font-semibold mb-3">Location</h3>
            <p className="text-forest-ink/75 text-sm leading-6">
              10/25 (9th Commercial Floor), Eastern Plaza, <br />
              70 Bir Uttam C.R Datta Road, <br />
              Hatirpool, Dhaka-1205
            </p>
          </div>

          {/* Contacts */}
          <div className="text-center md:text-left">
            <h3 className="text-white font-semibold mb-3">Contacts</h3>
            <p className="text-forest-ink/75 text-sm">Mobile: 01234-567890</p>
            <p className="text-forest-ink/75 text-sm">Whatsapp: 01234-567890</p>
            <p className="text-forest-ink/75 text-sm">Email: support@crowdshelf.com</p>
          </div>
        </div>

        {/* Bottom Links */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm text-forest-ink/75 mt-6 text-center">
          <Link to="/all-products" className="hover:text-white transition-colors">
            Shop All
          </Link>
          <Link to="/about" className="hover:text-white transition-colors">
            About CrowdShelf
          </Link>
          <Link to="/contact-Us" className="hover:text-white transition-colors">
            Support Center
          </Link>
          <Link to="/outlets" className="hover:text-white transition-colors">
            Outlets
          </Link>
          <a href="#" className="hover:text-white transition-colors">
            Delivery Policy
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Return & Refund Policy
          </a>
          <a href="#" className="hover:text-white transition-colors">
            Terms & Conditions
          </a>
        </div>

        {/* Copyright */}
        <div className="text-center text-forest-ink/60 text-sm mt-6">
          © 2025 CrowdShelf. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
