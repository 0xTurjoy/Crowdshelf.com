import { useEffect, useState } from "react";
import { FaShoppingCart, FaHeart } from "react-icons/fa";
import { CiHeart } from "react-icons/ci";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import useAuth from "../../Hooks/useAuth";
import useAxiosPublic from "../../Hooks/useAxiosPublic";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import useRole from "../../Hooks/useRole";
import LazyLoader from "../../LazyLoader/LazyLoader";

const Card = ({ product }) => {
  const { user } = useAuth();
  const axiosPublic = useAxiosPublic();
  const axiosSecure = useAxiosSecure();
  const [role, roleLoading] = useRole();
  const navigate = useNavigate();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [addingCart, setAddingCart] = useState(false);

  const discount = product.discount || 0;
  const finalAmount = product.finalAmount || product.price;
  const isOutOfStock = Number(product.quantity) <= 0;
  const needsVariant =
    (Array.isArray(product.colors) && product.colors.length > 0) ||
    (Array.isArray(product.sizes) && product.sizes.length > 0);

  // CHECK WISHLIST
  useEffect(() => {
    if (!user) return;

    const loadWishlist = async () => {
      try {
        const res = await axiosPublic.get(
          `/wishlists?email=${user.email}`
        );

        const found = res.data?.some(
          (item) => item.productId === product._id
        );

        setIsWishlisted(found);
      } catch {
        console.log("Wishlist check failed");
      }
    };

    loadWishlist();
  }, [user, product._id, axiosPublic]);

  // TOGGLE WISHLIST
  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      if (isWishlisted) {
        await axiosPublic.delete(
          `/wishlists?productId=${product._id}&email=${user.email}`
        );

        toast.info("Removed from wishlist");
        setIsWishlisted(false);
        window.dispatchEvent(new Event("wishlist-updated"));
      } else {
        const wishlistItem = {
          productId: product._id,
          name: product.name,
          image: product.images?.[0],
          price: finalAmount,
          quantity: product.quantity,
          userEmail: user.email,
        };

        await axiosPublic.post("/wishlists", wishlistItem);

        toast.success("Added to wishlist");
        setIsWishlisted(true);
        window.dispatchEvent(new Event("wishlist-updated"));
      }
    } catch {
      toast.error("Wishlist action failed");
    } finally {
      setLoading(false);
    }
  };

  // QUICK ADD TO CART
  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return;
    }

    if (!user) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    if (roleLoading) {
      toast.info("Please wait...");
      return;
    }

    if (role === "admin") {
      toast.error("Admin users can't buy or add to cart");
      return;
    }

    if (needsVariant) {
      toast.info("Please select product options");
      navigate(`/product-details/${product._id}`);
      return;
    }

    const cartItem = {
      productId: product._id,
      name: product.name,
      price: finalAmount,
      productStock: product.quantity,
      cartImage: product.images?.[0] || product.categoryImage || "",
      selectedColor: "",
      selectedSize: "",
      cartQuantity: 1,
      userEmail: user.email,
    };

    try {
      setAddingCart(true);
      await axiosSecure.post("/carts", cartItem);
      toast.success("Added to cart");
      window.dispatchEvent(new Event("cart-updated"));
    } catch (err) {
      toast.error(err.response?.data?.message || "Add to cart failed");
    } finally {
      setAddingCart(false);
    }
  };

  // QUICK BUY NOW
  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return;
    }

    if (!user) {
      toast.warning("Please login first");
      navigate("/login");
      return;
    }

    if (roleLoading) {
      toast.info("Please wait...");
      return;
    }

    if (role === "admin") {
      toast.error("Admin users can't buy or add to cart");
      return;
    }

    if (needsVariant) {
      toast.info("Please select product options");
      navigate(`/product-details/${product._id}`);
      return;
    }

    navigate("/single-checkout", {
      state: {
        product: {
          productId: product._id,
          name: product.name,
          price: finalAmount,
          quantity: 1,
          productStock: product.quantity,
          image: product.images?.[0] || product.categoryImage || "",
          selectedColor: "",
          selectedSize: "",
        },
      },
    });
  };

  return (
    <Link to={`/product-details/${product._id}`} className="block h-full">
      <div className="bg-warm-white border border-warm-stone hover:border-matcha shadow-matcha transition p-2.5 sm:p-3 flex flex-col w-full relative rounded-xl h-full">
        {/* IMAGE */}
        <div className="relative mb-2.5 sm:mb-3 rounded-lg bg-oat/40 p-1.5 sm:p-2">
          <LazyLoader
            src={
              product.images?.[0] ||
              product.categoryImage ||
              "https://via.placeholder.com/150"
            }
            alt={product.name}
            className="h-28 sm:h-36 md:h-40 object-contain mx-auto"
          />

          {/* WISHLIST */}
          <button
            type="button"
            onClick={handleWishlist}
            disabled={loading}
            aria-label="Toggle wishlist"
            className={`absolute top-1.5 left-1.5 p-1.5 rounded-full bg-warm-white/90 border border-warm-stone text-base transition cursor-pointer ${
              isWishlisted
                ? "text-persimmon"
                : "text-olive hover:text-persimmon"
            }`}
          >
            {isWishlisted ? <FaHeart /> : <CiHeart />}
          </button>

          {/* DISCOUNT */}
          {discount > 0 && (
            <div className="absolute top-1.5 right-1.5 bg-persimmon text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
              -{discount}%
            </div>
          )}
        </div>

        {/* NAME */}
        <h3
          className="text-xs sm:text-sm font-medium text-moss mb-2 min-h-[36px]"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.name}
        </h3>

        {/* PRICE */}
        <div className="mb-3 mt-auto">
          {discount > 0 ? (
            <div className="flex items-baseline gap-2 flex-wrap">
              <p className="text-sm sm:text-base font-bold text-matcha">
                ৳ {finalAmount}
              </p>
              <span className="text-olive line-through text-xs">
                ৳ {product.price}
              </span>
            </div>
          ) : (
            <p className="text-sm sm:text-base font-bold text-matcha">
              ৳ {product.price}
            </p>
          )}
        </div>

        {/* ACTIONS */}
        <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={addingCart || isOutOfStock || role === "admin"}
            className="inline-flex items-center justify-center gap-1 bg-matcha text-white px-1.5 sm:px-2 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-semibold hover:bg-matcha-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <FaShoppingCart className="text-[10px] shrink-0" />
            <span>{isOutOfStock ? "Sold Out" : addingCart ? "..." : "Cart"}</span>
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock || role === "admin"}
            className="inline-flex items-center justify-center border border-matcha text-matcha px-1.5 sm:px-2 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-semibold hover:bg-pale-sage transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            Buy Now
          </button>
        </div>
      </div>
    </Link>
  );
};

export default Card;
