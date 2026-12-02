import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaArrowRight, FaCheck, FaMinus, FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";

import useAxiosPublic from "../../Hooks/useAxiosPublic";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import useAuth from "../../Hooks/useAuth";
import useRole from "../../Hooks/useRole";
import QuestionForm from "../QuestionFrom/QuestionFrom";
import Card from "../Card/Card";
import LazyLoader from "../../LazyLoader/LazyLoader";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const axiosPublic = useAxiosPublic();
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();
  const [role, roleLoading] = useRole();

  const [product, setProduct] = useState(null);
  const [activeTab, setActiveTab] = useState("Description");

  const [selectedImage, setSelectedImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [loadingCart, setLoadingCart] = useState(false);

  const [relatedProducts, setRelatedProducts] = useState([]);

  // ⭐ Scroll to top on product change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // ---------- LOAD MAIN PRODUCT ----------
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await axiosPublic.get(`/products/${id}`);
        setProduct(res.data);
        setSelectedImage(res.data?.images?.[0] || "");
      } catch {
        toast.error("Failed to load product ❌");
      }
    };
    loadProduct();
  }, [id, axiosPublic]);

  // ---------- LOAD RELATED PRODUCTS ----------
  useEffect(() => {
    if (!product?.category) return;

    const loadRelated = async () => {
      try {
        const res = await axiosPublic.get(`/products`);
        const filtered = res.data.filter(
          (p) => p.category === product.category && p._id !== product._id
        );
        setRelatedProducts(filtered);
      } catch {
        console.log("related products failed");
      }
    };

    loadRelated();
  }, [product, axiosPublic]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-olive">Loading product...</p>
      </div>
    );
  }

  const {
    _id,
    name,
    description,
    price,
    finalAmount,
    discount,
    quantity,
    images,
    colors,
    colorVariants = [],
    sizes,
    keyFeatures = [],
  } = product;

  const isOutOfStock = quantity <= 0;

  const galleryImages = [
    ...new Set([
      ...(Array.isArray(images) ? images : []),
      ...(Array.isArray(colorVariants)
        ? colorVariants.map((v) => v?.imageUrl).filter(Boolean)
        : []),
    ]),
  ];

  const handleSelectColor = (colorName) => {
    setSelectedColor(colorName);
    const matchedVariant = colorVariants?.find(
      (v) => v?.name?.toLowerCase() === colorName?.toLowerCase()
    );
    if (matchedVariant?.imageUrl) {
      setSelectedImage(matchedVariant.imageUrl);
    }
  };

  const handleSelectThumbnail = (imgUrl) => {
    setSelectedImage(imgUrl);
    const matchedVariant = colorVariants?.find(
      (v) => v?.imageUrl && v.imageUrl === imgUrl
    );
    if (matchedVariant?.name) {
      setSelectedColor(matchedVariant.name);
    }
  };

  // ---------- VALIDATION ----------
  const validateAction = () => {
    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return false;
    }

    if (!user) {
      toast.warning("Please login first");
      navigate("/login");
      return false;
    }
    if (roleLoading) {
      toast.info("Please wait...");
      return false;
    }

    if (role === "admin") {
      toast.error("Admin users can't buy or add to cart");
      return false;
    }

    if (colors?.length > 0 && !selectedColor) {
      toast.warning("Please select a color");
      return false;
    }

    if (sizes?.length > 0 && !selectedSize) {
      toast.warning("Please select a size");
      return false;
    }

    return true;
  };

  // ---------- ADD TO CART ----------
  const handleAddToCart = async () => {
    if (!validateAction()) return;

    const cartItem = {
      productId: _id,
      name,
      price: finalAmount,
      productStock: quantity,
      cartImage: selectedImage,
      selectedColor,
      selectedSize,
      cartQuantity: qty,
      userEmail: user.email,
    };

    try {
      setLoadingCart(true);
      await axiosSecure.post("/carts", cartItem);
      toast.success("Added to cart");
      window.dispatchEvent(new Event("cart-updated"));
    } catch (err) {
      toast.error(err.response?.data?.message || "Add to cart failed");
    } finally {
      setLoadingCart(false);
    }
  };

  // ---------- BUY NOW ----------
  const handleBuyNow = () => {
    if (!validateAction()) return;

    navigate("/single-checkout", {
      state: {
        product: {
          productId: _id,
          name,
          price: finalAmount,
          quantity: qty,
          productStock: quantity,
          image: selectedImage,
          selectedColor,
          selectedSize,
        },
      },
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-3 py-6">
      {/* ---------- PRODUCT TOP GRID ---------- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 bg-warm-white border border-warm-stone rounded-xl p-5 sm:p-7 shadow-matcha">
        {/* IMAGE SECTION */}
        <div>
          <img
            src={selectedImage}
            alt={name}
            className="w-full h-[300px] md:h-[420px] object-contain border border-warm-stone bg-oat/50 rounded-xl p-4 transition-all duration-200"
          />

          <div className="flex gap-2.5 mt-3 overflow-x-auto pb-1">
            {galleryImages.map((img, i) => (
              <LazyLoader
                key={`${img}-${i}`}
                src={img}
                alt={`${name}-${i}`}
                onClick={() => handleSelectThumbnail(img)}
                className={`w-16 h-16 border rounded-lg cursor-pointer bg-warm-white p-1 shrink-0 object-contain ${
                  selectedImage === img
                    ? "border-matcha ring-4 ring-matcha/16"
                    : "border-warm-stone hover:border-matcha"
                }`}
              />
            ))}
          </div>
        </div>

        {/* TEXT SECTION */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            {isOutOfStock ? (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-persimmon text-white">
                Out of Stock
              </span>
            ) : (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-pale-sage text-matcha">
                In Stock ({quantity} available)
              </span>
            )}
            {discount > 0 && (
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-persimmon text-white">
                Save {discount}%
              </span>
            )}
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-moss">{name}</h2>

          <div className="mt-4 flex items-baseline gap-3">
            <p className="text-3xl font-bold text-matcha">৳ {finalAmount}</p>
            {discount > 0 && (
              <p className="line-through text-olive text-base">৳ {price}</p>
            )}
          </div>

          {keyFeatures.length > 0 && (
            <div className="mt-5 rounded-xl border border-warm-stone bg-oat/40 p-4">
              <h4 className="font-semibold text-moss text-sm mb-2.5">Key Features</h4>
              <ul className="space-y-2 text-sm text-moss">
                {keyFeatures.slice(0, 5).map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-pale-sage text-matcha text-[10px]">
                      <FaCheck />
                    </span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {colors?.length > 0 && (
            <div className="mt-5">
              <h4 className="font-semibold text-moss text-sm mb-2">Color</h4>
              <div className="flex gap-2 flex-wrap">
                {colors.map((c) => {
                  const variantMeta = colorVariants?.find(
                    (v) => v?.name?.toLowerCase() === c?.toLowerCase()
                  );
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleSelectColor(c)}
                      className={`inline-flex items-center gap-2 px-4 py-1.5 border rounded-full text-sm cursor-pointer transition-colors ${
                        selectedColor === c
                          ? "border-matcha bg-matcha text-white font-medium"
                          : "border-warm-stone bg-warm-white text-moss hover:border-matcha"
                      }`}
                    >
                      {variantMeta?.hex && (
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-warm-stone/80 shrink-0"
                          style={{ backgroundColor: variantMeta.hex }}
                        />
                      )}
                      <span>{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes?.length > 0 && (
            <div className="mt-4">
              <h4 className="font-semibold text-moss text-sm mb-2">Size</h4>
              <div className="flex gap-2 flex-wrap">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-1.5 border rounded-full text-sm cursor-pointer transition-colors ${
                      selectedSize === s
                        ? "border-matcha bg-matcha text-white font-medium"
                        : "border-warm-stone bg-warm-white text-moss hover:border-matcha"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* QUANTITY STEPPER */}
          {!isOutOfStock && (
            <div className="mt-5">
              <h4 className="font-semibold text-moss text-sm mb-2">Quantity</h4>
              <div className="inline-flex items-center rounded-full border border-warm-stone bg-soft-stone p-1 gap-3">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  disabled={qty <= 1}
                  className="h-8 w-8 rounded-full bg-warm-white border border-warm-stone flex items-center justify-center text-matcha hover:bg-pale-sage disabled:opacity-40 cursor-pointer"
                >
                  <FaMinus className="text-xs" />
                </button>
                <span className="min-w-6 text-center text-sm font-semibold text-moss">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(Number(quantity) || 1, prev + 1))}
                  disabled={qty >= Number(quantity)}
                  className="h-8 w-8 rounded-full bg-warm-white border border-warm-stone flex items-center justify-center text-matcha hover:bg-pale-sage disabled:opacity-40 cursor-pointer"
                >
                  <FaPlus className="text-xs" />
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3 flex-wrap">
            <button
              onClick={handleAddToCart}
              disabled={loadingCart || roleLoading || role === "admin" || isOutOfStock}
              className={`px-6 py-2.5 rounded-full flex items-center gap-2 font-semibold transition-colors ${
                roleLoading || role === "admin" || isOutOfStock
                  ? "bg-soft-stone text-olive cursor-not-allowed"
                  : "bg-matcha text-white hover:bg-matcha-hover cursor-pointer"
              }`}
            >
              <FaShoppingCart /> Add to Cart
            </button>

            <button
              onClick={handleBuyNow}
              disabled={loadingCart || roleLoading || role === "admin" || isOutOfStock}
              className={`px-6 py-2.5 rounded-full flex items-center gap-2 font-semibold transition-colors ${
                roleLoading || role === "admin" || isOutOfStock
                  ? "bg-soft-stone text-olive cursor-not-allowed"
                  : "bg-persimmon text-white hover:bg-persimmon-hover cursor-pointer"
              }`}
            >
              Buy Now <FaArrowRight />
            </button>
          </div>
        </div>
      </div>

      {/* ---------- TABS ---------- */}
      <div className="mt-10 bg-warm-white border border-warm-stone rounded-2xl p-4 sm:p-6">
        <div className="flex gap-6 border-b border-warm-stone">
          {["Description", "Questions"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-2 cursor-pointer transition-colors ${
                activeTab === tab
                  ? "border-b-2 border-matcha text-matcha font-semibold"
                  : "text-olive hover:text-moss"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="mt-4 text-moss whitespace-pre-line">
          {activeTab === "Description" && description}
          {activeTab === "Questions" && (
            <QuestionForm productId={_id} productName={name} />
          )}
        </div>
      </div>

      {/* ---------- RELATED PRODUCTS ---------- */}
      {relatedProducts.length > 0 && (
        <div className="mt-14">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-4">
            {relatedProducts.map((item) => (
              <Card key={item._id} product={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
