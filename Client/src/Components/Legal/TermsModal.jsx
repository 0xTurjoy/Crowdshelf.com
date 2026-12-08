import { X, Shield } from "lucide-react";

const TermsModal = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-moss/45 backdrop-blur-xs px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-warm-stone bg-warm-white shadow-matcha overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-warm-stone bg-soft-stone/70">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-pale-sage text-matcha">
              <Shield className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-moss">
              CrowdShelf Terms & Conditions
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terms"
            className="p-1.5 rounded-lg text-olive hover:text-moss hover:bg-warm-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 max-h-[65vh] overflow-y-auto space-y-3 text-xs sm:text-sm text-olive leading-relaxed">
          <p>
            Welcome to <span className="font-semibold text-moss">CrowdShelf</span>. By creating an account or signing in, you agree to the following terms:
          </p>
          <div>
            <p className="font-semibold text-moss">1. Account Accuracy</p>
            <p>
              You agree to provide accurate name, email, phone, and delivery address details so orders and notifications reach you reliably.
            </p>
          </div>
          <div>
            <p className="font-semibold text-moss">2. Orders, Delivery & Returns</p>
            <p>
              Orders are confirmed subject to stock availability. Standard delivery takes up to 48 hours inside service zones, with a 7-day return policy on eligible unused items.
            </p>
          </div>
          <div>
            <p className="font-semibold text-moss">3. Privacy & Security</p>
            <p>
              Your credentials and order details are protected and used solely to fulfill orders, verify accounts, and provide customer support.
            </p>
          </div>
          <div>
            <p className="font-semibold text-moss">4. Fair Use</p>
            <p>
              Automated abuse, fraudulent orders, or spam are prohibited and may result in account suspension.
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-warm-stone bg-oat/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-matcha text-white text-xs sm:text-sm font-semibold hover:bg-matcha-hover transition-colors cursor-pointer"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
