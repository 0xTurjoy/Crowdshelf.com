import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { toast } from "react-toastify";
import useAuth from "../../../../Hooks/useAuth";
import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import { imageUpload } from "../../../../Api/utils";
import {
  ChipInputGroup,
  ColorChipsGroup,
  ImageDropzone,
} from "../Shared/ProductFormHelpers";
import AiProductAssistant from "./AiProductAssistant";

const INITIAL_STEPS = {
  clean: "idle",
  analyze: "idle",
};

const AddProducts = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  // Core editable product draft state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [productType, setProductType] = useState("");
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [quantity, setQuantity] = useState("");

  const [features, setFeatures] = useState([""]);
  const [colorVariants, setColorVariants] = useState([]);
  const [sizes, setSizes] = useState([""]);

  // Media slots (supports either AI auto-filled URLs or manual File replacements)
  const [galleryUrls, setGalleryUrls] = useState(["", "", ""]);
  const [galleryFiles, setGalleryFiles] = useState([null, null, null]);
  const [galleryFilePreviews, setGalleryFilePreviews] = useState(["", "", ""]);
  const [extraGalleryUrls, setExtraGalleryUrls] = useState([]);
  const [categoryImageUrl, setCategoryImageUrl] = useState("");
  const [categoryImageFile, setCategoryImageFile] = useState(null);

  const [isLoading, setIsLoading] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [mediaSyncKey, setMediaSyncKey] = useState(0);

  // AI Product Assistant state
  const [assistantMode, setAssistantMode] = useState("url");
  const [aiSourceFile, setAiSourceFile] = useState(null);
  const [aiSourcePreviewUrl, setAiSourcePreviewUrl] = useState("");
  const [aiProductName, setAiProductName] = useState("");
  const [autoClean, setAutoClean] = useState(true);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [stepsStatus, setStepsStatus] = useState(INITIAL_STEPS);
  const [beforeAfter, setBeforeAfter] = useState({
    originalUrl: "",
    cleanedUrl: "",
  });
  const [usingOriginal, setUsingOriginal] = useState(false);

  // URL Import state
  const [productUrl, setProductUrl] = useState("");
  const [urlAutoClean, setUrlAutoClean] = useState(false);
  const [isExtractingUrl, setIsExtractingUrl] = useState(false);
  const [urlStatus, setUrlStatus] = useState(null);
  const [extractedImages, setExtractedImages] = useState([]);

  const inputClass =
    "w-full mt-1 px-3.5 py-2.5 bg-warm-white text-moss border border-warm-stone rounded-xl focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16 text-sm";
  const labelClass = "block text-sm font-medium text-moss";

  useEffect(() => {
    return () => {
      if (aiSourcePreviewUrl) URL.revokeObjectURL(aiSourcePreviewUrl);
    };
  }, [aiSourcePreviewUrl]);

  /* ================= FINAL PRICE ================= */
  const calculateFinalAmount = (p, d) => {
    const priceNum = Number(p) || 0;
    const discountNum = Number(d) || 0;
    setFinalAmount(
      Math.max(0, Math.round(priceNum - (priceNum * discountNum) / 100))
    );
  };

  /* ================= AI SOURCE FILE SELECT ================= */
  const handleSelectAiSource = (file) => {
    if (aiSourcePreviewUrl) URL.revokeObjectURL(aiSourcePreviewUrl);
    setAiSourceFile(file);
    setAiSourcePreviewUrl(file ? URL.createObjectURL(file) : "");
  };

  /* ================= UPLOAD ORIGINAL SOURCE HELPER ================= */
  const uploadOriginalSource = async (file) => {
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await axiosSecure.post(
        "/api/admin/ai-product/upload-source",
        fd,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return data.imageUrl;
    } catch {
      return await imageUpload(file);
    }
  };

  /* ================= AI GENERATION PIPELINE ================= */
  const handleGenerateWithAi = async () => {
    if (!aiSourceFile || !aiProductName.trim()) {
      toast.error("Please add 1 product image and enter a product name");
      return;
    }

    setIsGeneratingAi(true);
    setUsingOriginal(false);
    setBeforeAfter({ originalUrl: aiSourcePreviewUrl, cleanedUrl: "" });
    setStepsStatus({
      clean: autoClean ? "running" : "skipped",
      analyze: "running",
    });

    try {
      const analyzeFd = new FormData();
      analyzeFd.append("image", aiSourceFile);
      analyzeFd.append("productName", aiProductName.trim());

      const analyzePromise = axiosSecure
        .post("/api/admin/ai-product/analyze", analyzeFd, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        .then((res) => {
          const info = res.data;
          setName(info.name || aiProductName.trim());
          setDescription(info.description || "");
          setCategory(info.category || "");
          setProductType(info.productType || "");
          const nextPrice = Number(info.suggestedPriceBDT) || 0;
          setPrice(nextPrice);
          calculateFinalAmount(nextPrice, discount);
          setFeatures(
            Array.isArray(info.keyFeatures) && info.keyFeatures.length > 0
              ? info.keyFeatures.slice(0, 5)
              : [""]
          );
          if (info.detectedColor?.name) {
            setColorVariants((prev) => {
              const alreadyHas = prev.some(
                (c) => c.name.toLowerCase() === info.detectedColor.name.toLowerCase()
              );
              if (alreadyHas) return prev;
              return [
                ...prev,
                {
                  name: info.detectedColor.name,
                  hex: info.detectedColor.hex || "#3B593F",
                  imageUrl: "",
                  gallerySlotIndex: 0,
                },
              ];
            });
          }
          setStepsStatus((prev) => ({ ...prev, analyze: "done" }));
          return info;
        })
        .catch((err) => {
          setStepsStatus((prev) => ({ ...prev, analyze: "error" }));
          throw err;
        });

      const cleanOrUploadPromise = (async () => {
        if (!autoClean) {
          const originalUrl = await uploadOriginalSource(aiSourceFile);
          setBeforeAfter({ originalUrl, cleanedUrl: "" });
          return { baseUrl: originalUrl };
        }

        try {
          const cleanFd = new FormData();
          cleanFd.append("image", aiSourceFile);
          const cleanRes = await axiosSecure.post(
            "/api/admin/ai-product/clean-image",
            cleanFd,
            {
              headers: { "Content-Type": "multipart/form-data" },
              timeout: 120000,
            }
          );
          const cleanedUrl = cleanRes.data?.cleanedImageUrl;
          if (!cleanedUrl) throw new Error("Empty cleaned image URL");

          const originalUrl = await uploadOriginalSource(aiSourceFile);
          setBeforeAfter({ originalUrl, cleanedUrl });
          setStepsStatus((prev) => ({ ...prev, clean: "done" }));
          return { baseUrl: cleanedUrl };
        } catch (err) {
          console.warn("Background clean fallback:", err.message);
          toast.warning(
            "Studio background cleanup failed; falling back to original image."
          );
          setStepsStatus((prev) => ({ ...prev, clean: "warning" }));
          const originalUrl = await uploadOriginalSource(aiSourceFile);
          setBeforeAfter({ originalUrl, cleanedUrl: "" });
          setUsingOriginal(true);
          return { baseUrl: originalUrl };
        }
      })();

      const [, imageResult] = await Promise.all([
        analyzePromise,
        cleanOrUploadPromise,
      ]);

      const baseUrl = imageResult.baseUrl;
      setGalleryUrls([baseUrl, "", ""]);
      setGalleryFiles([null, null, null]);
      setGalleryFilePreviews(["", "", ""]);
      setCategoryImageUrl(baseUrl);
      setCategoryImageFile(null);
      setMediaSyncKey((k) => k + 1);
      setColorVariants((prev) =>
        prev.map((c, idx) => (idx === 0 ? { ...c, imageUrl: baseUrl, gallerySlotIndex: 0 } : c))
      );

      toast.success("AI draft ready — add remaining images & review before publishing");
    } catch (error) {
      console.error("AI generation error:", error);
      toast.error(
        error.response?.data?.message || "Failed to generate product draft with AI"
      );
    } finally {
      setIsGeneratingAi(false);
    }
  };

  /* ================= USE ORIGINAL INSTEAD ================= */
  const handleUseOriginalInstead = () => {
    if (!beforeAfter.originalUrl) return;
    setUsingOriginal(true);
    setGalleryUrls((prev) => [beforeAfter.originalUrl, prev[1], prev[2]]);
    setGalleryFiles((prev) => [null, prev[1], prev[2]]);
    setCategoryImageUrl(beforeAfter.originalUrl);
    setCategoryImageFile(null);
    setMediaSyncKey((k) => k + 1);
    toast.info("Switched Primary & Category images back to original photo");
  };

  /* ================= EXTRACT FROM WEBSITE URL ================= */
  const handleExtractFromUrl = async () => {
    const trimmed = productUrl.trim();
    if (!trimmed) {
      toast.error("Please paste a valid product page URL");
      return;
    }

    setIsExtractingUrl(true);
    setExtractedImages([]);
    setUrlStatus({
      type: "running",
      message: "Fetching page & extracting images, description, colors, and price...",
    });

    try {
      const { data } = await axiosSecure.post(
        "/api/admin/ai-product/extract-url",
        { productUrl: trimmed, autoClean: urlAutoClean },
        { timeout: 120000 }
      );

      setName(data.name || "");
      setDescription(data.description || "");
      setCategory(data.category || "");
      setProductType(data.productType || "");

      const nextPrice = Number(data.priceBDT) || 0;
      setPrice(nextPrice);
      calculateFinalAmount(nextPrice, discount);

      setFeatures(
        Array.isArray(data.keyFeatures) && data.keyFeatures.length > 0
          ? data.keyFeatures.slice(0, 5)
          : [""]
      );
      if (Array.isArray(data.colorVariants) && data.colorVariants.length > 0) {
        setColorVariants(data.colorVariants);
      } else if (Array.isArray(data.colors) && data.colors.length > 0) {
        setColorVariants(
          data.colors.map((c) => ({ name: c, hex: "#3B593F", imageUrl: "" }))
        );
      } else {
        setColorVariants([]);
      }
      setSizes(
        Array.isArray(data.sizes) && data.sizes.length > 0
          ? data.sizes
          : [""]
      );

      const imgs = Array.isArray(data.images) ? data.images.filter(Boolean) : [];
      setExtractedImages(imgs);

      if (imgs.length > 0) {
        const main3 = [
          imgs[0] || "",
          imgs[1] || imgs[0] || "",
          imgs[2] || imgs[1] || imgs[0] || "",
        ];
        setGalleryUrls(main3);
        setGalleryFiles([null, null, null]);
        setGalleryFilePreviews(["", "", ""]);
        const extras = imgs.slice(3);
        setExtraGalleryUrls(extras);
        setCategoryImageUrl(imgs[0]);
        setCategoryImageFile(null);
        setMediaSyncKey((k) => k + 1);

        const fullList = [...main3, ...extras];
        setColorVariants((prev) =>
          prev.map((c) => {
            const slotIdx = fullList.indexOf(c.imageUrl);
            return {
              ...c,
              gallerySlotIndex: slotIdx !== -1 ? slotIdx : null,
            };
          })
        );
      } else {
        setExtraGalleryUrls([]);
      }

      const currencyNote =
        data.currencyDetected && data.currencyDetected !== "BDT"
          ? ` (converted from ${data.currencyDetected})`
          : "";

      setUrlStatus({
        type: "done",
        message: `Extracted ${imgs.length} image(s), description, ${
          data.colorVariants?.length || data.colors?.length || 0
        } color(s) & BDT price${currencyNote}.`,
      });
      toast.success("Product extracted — review & edit before publishing");
    } catch (error) {
      const errMsg =
        error.response?.data?.message ||
        "Could not extract product details from this URL.";
      setUrlStatus({ type: "error", message: errMsg });
      toast.error(errMsg);
    } finally {
      setIsExtractingUrl(false);
    }
  };

  const handleAssignExtractedImage = (imgUrl, slot) => {
    if (slot === "cat") {
      setCategoryImageUrl(imgUrl);
      setCategoryImageFile(null);
      toast.info("Assigned image to Category Thumbnail");
    } else if (slot === "extra") {
      setExtraGalleryUrls((prev) =>
        prev.includes(imgUrl) ? prev : [...prev, imgUrl]
      );
      toast.info("Added to additional product gallery photos");
    } else {
      setGalleryUrls((prev) => {
        const next = [...prev];
        next[slot] = imgUrl;
        return next;
      });
      setGalleryFiles((prev) => {
        const next = [...prev];
        next[slot] = null;
        return next;
      });
      toast.info(`Assigned image to Gallery Slot ${slot + 1}`);
    }
    setMediaSyncKey((k) => k + 1);
  };

  const handleLinkImageToColor = (colorIdx, imgUrl) => {
    setColorVariants((prev) =>
      prev.map((c, idx) => (idx === colorIdx ? { ...c, imageUrl: imgUrl } : c))
    );
    const targetName = colorVariants[colorIdx]?.name || "color";
    toast.success(`Linked photo to "${targetName}"`);
  };

  /* ================= SUBMIT PRODUCT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (features.filter(Boolean).length === 0) {
      toast.error("Please add at least one key feature");
      setIsLoading(false);
      return;
    }

    try {
      const missingGallery = galleryFiles.some(
        (file, idx) => !file && !galleryUrls[idx]
      );
      if (missingGallery || (!categoryImageFile && !categoryImageUrl)) {
        toast.error(
          "Please provide all 3 product gallery images and a category thumbnail"
        );
        setIsLoading(false);
        return;
      }

      const productImageUrls = await Promise.all(
        [0, 1, 2].map((idx) =>
          galleryFiles[idx]
            ? imageUpload(galleryFiles[idx])
            : Promise.resolve(galleryUrls[idx])
        )
      );

      const finalCategoryImageUrl = categoryImageFile
        ? await imageUpload(categoryImageFile)
        : categoryImageUrl;

      const allGalleryImages = [
        ...new Set([...productImageUrls, ...extraGalleryUrls.filter(Boolean)]),
      ];

      const cleanColorVariants = colorVariants
        .filter((c) => c?.name?.trim())
        .map((c) => {
          const slotUrl =
            c.gallerySlotIndex !== null && c.gallerySlotIndex !== undefined
              ? allGalleryImages[c.gallerySlotIndex]
              : "";
          return {
            name: c.name.trim(),
            hex: c.hex || "",
            imageUrl: slotUrl || c.imageUrl || "",
          };
        });

      const product = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        discount: Number(discount),
        finalAmount: Number(finalAmount),
        quantity: Number(quantity),
        category,
        productType,
        colors: cleanColorVariants.map((c) => c.name),
        colorVariants: cleanColorVariants,
        sizes: sizes.filter(Boolean),
        keyFeatures: features.filter(Boolean),
        images: allGalleryImages,
        categoryImage: finalCategoryImageUrl,
        admin: {
          name: user?.displayName,
          email: user?.email,
        },
      };

      const res = await axiosSecure.post("/products", product);

      if (res.data.insertedId) {
        toast.success("Product added successfully");
        setName("");
        setDescription("");
        setCategory("");
        setProductType("");
        setPrice("");
        setDiscount(0);
        setFinalAmount(0);
        setQuantity("");
        setFeatures([""]);
        setColorVariants([]);
        setSizes([""]);
        setGalleryUrls(["", "", ""]);
        setGalleryFiles([null, null, null]);
        setGalleryFilePreviews(["", "", ""]);
        setExtraGalleryUrls([]);
        setCategoryImageUrl("");
        setCategoryImageFile(null);
        setStepsStatus(INITIAL_STEPS);
        setBeforeAfter({ originalUrl: "", cleanedUrl: "" });
        setAiProductName("");
        setProductUrl("");
        setUrlStatus(null);
        setExtractedImages([]);
        handleSelectAiSource(null);
        setResetKey((k) => k + 1);
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to add product");
    } finally {
      setIsLoading(false);
    }
  };

  const imageOptions = [
    ...[0, 1, 2].map((idx) => ({
      key: `slot-${idx}`,
      slotIndex: idx,
      label: idx === 0 ? "Primary Image" : idx === 1 ? "Secondary Image" : "Detail Image",
      previewUrl: galleryFilePreviews[idx] || galleryUrls[idx] || "",
      imageUrl: galleryUrls[idx] || "",
    })),
    ...extraGalleryUrls.map((url, idx) => ({
      key: `extra-${idx}`,
      slotIndex: 3 + idx,
      label: `Extra Photo ${idx + 4}`,
      previewUrl: url,
      imageUrl: url,
    })),
  ].filter((opt) => opt.previewUrl);

  return (
    <div className="max-w-7xl mx-auto p-2 sm:p-4 bg-oat">
      {/* Main */}
      <main className="w-full">
          <form
            onSubmit={handleSubmit}
            className="bg-warm-white shadow-matcha rounded-xl border border-warm-stone p-5 sm:p-6 space-y-6"
          >
            <div className="border-b border-warm-stone pb-4">
              <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-xs font-semibold text-matcha mb-1.5">
                CrowdShelf Catalog
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-moss">
                Add New Product
              </h2>
            </div>

            {/* AI PRODUCT ASSISTANT */}
            <AiProductAssistant
              mode={assistantMode}
              onChangeMode={setAssistantMode}
              sourceFile={aiSourceFile}
              sourcePreviewUrl={aiSourcePreviewUrl}
              onSelectSourceFile={handleSelectAiSource}
              productName={aiProductName}
              onChangeProductName={setAiProductName}
              autoClean={autoClean}
              onToggleAutoClean={setAutoClean}
              onGenerate={handleGenerateWithAi}
              isGenerating={isGeneratingAi}
              stepsStatus={stepsStatus}
              beforeAfter={beforeAfter}
              usingOriginal={usingOriginal}
              onUseOriginalInstead={handleUseOriginalInstead}
              productUrl={productUrl}
              onChangeProductUrl={setProductUrl}
              urlAutoClean={urlAutoClean}
              onToggleUrlAutoClean={setUrlAutoClean}
              onExtractUrl={handleExtractFromUrl}
              isExtractingUrl={isExtractingUrl}
              urlStatus={urlStatus}
              extractedImages={extractedImages}
              colorVariants={colorVariants}
              onAssignExtractedImage={handleAssignExtractedImage}
              onLinkImageToColor={handleLinkImageToColor}
            />

            {/* 1. BASIC INFO */}
            <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                Basic Info
              </h3>

              <div>
                <label className={labelClass}>Product Name</label>
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Apple AirPods Pro (3rd Gen)"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  name="description"
                  rows="4"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write a detailed product description"
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    name="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={inputClass}
                    required
                  >
                    <option value="">Select product category</option>
                    <option>Electronics</option>
                    <option>Fashion & Clothing</option>
                    <option>Home & Kitchen</option>
                    <option>Grocery & Daily Needs</option>
                    <option>Beauty & Personal Care</option>
                    <option>Health & Pharmacy</option>
                    <option>Sports & Fitness</option>
                    <option>Toys & Baby Products</option>
                    <option>Books & Stationery</option>
                    <option>Automobile Accessories</option>
                    <option>Furniture & Home Decor</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Product Type</label>
                  <select
                    name="productType"
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                    className={inputClass}
                    required
                  >
                    <option value="">Select product type</option>
                    <option>New Arrivals</option>
                    <option>Trending Now</option>
                    <option>Popular Products</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 2. PRICING & STOCK */}
            <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                Pricing &amp; Stock
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className={labelClass}>Price (৳)</label>
                  <input
                    type="number"
                    value={price}
                    placeholder="e.g. 5000"
                    className={inputClass}
                    onChange={(e) => {
                      setPrice(e.target.value);
                      calculateFinalAmount(e.target.value, discount);
                    }}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Discount (%)</label>
                  <input
                    type="number"
                    value={discount}
                    placeholder="e.g. 10"
                    className={inputClass}
                    onChange={(e) => {
                      setDiscount(e.target.value);
                      calculateFinalAmount(price, e.target.value);
                    }}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Final Price</label>
                  <input
                    type="number"
                    value={finalAmount}
                    placeholder="Auto calculated"
                    readOnly
                    className={`${inputClass} bg-soft-stone font-semibold text-matcha`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Available Stock</label>
                  <input
                    name="quantity"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 25"
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            </section>

            {/* 3. VARIANTS & FEATURES */}
            <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
              <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                Variants &amp; Key Features
              </h3>

              <ChipInputGroup
                label="Key Features"
                hint="(max 5)"
                placeholder="Type a feature (e.g. Fast Charging) and press Add"
                items={features}
                setItems={setFeatures}
                maxItems={5}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ColorChipsGroup
                  label="Colors"
                  placeholder="e.g. Black, White, Navy"
                  colorVariants={colorVariants}
                  setColorVariants={setColorVariants}
                  imageOptions={imageOptions}
                />

                <ChipInputGroup
                  label="Sizes"
                  placeholder="e.g. M / XL"
                  items={sizes}
                  setItems={setSizes}
                />
              </div>
            </section>

            {/* 4. MEDIA */}
            <section
              key={`${resetKey}-${mediaSyncKey}`}
              className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5"
            >
              <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                Media Uploads
              </h3>

              <div>
                <label className={`${labelClass} mb-2`}>
                  Product Gallery Images (3)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <ImageDropzone
                    name="productImage1"
                    label="Primary Image"
                    existingUrl={galleryUrls[0]}
                    onFileSelect={(file, preview) => {
                      setGalleryFiles((prev) => [file, prev[1], prev[2]]);
                      setGalleryFilePreviews((prev) => [preview, prev[1], prev[2]]);
                    }}
                    required
                  />
                  <ImageDropzone
                    name="productImage2"
                    label="Secondary Image"
                    existingUrl={galleryUrls[1]}
                    onFileSelect={(file, preview) => {
                      setGalleryFiles((prev) => [prev[0], file, prev[2]]);
                      setGalleryFilePreviews((prev) => [prev[0], preview, prev[2]]);
                    }}
                    required
                  />
                  <ImageDropzone
                    name="productImage3"
                    label="Detail Image"
                    existingUrl={galleryUrls[2]}
                    onFileSelect={(file, preview) => {
                      setGalleryFiles((prev) => [prev[0], prev[1], file]);
                      setGalleryFilePreviews((prev) => [prev[0], prev[1], preview]);
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`${labelClass} mb-2`}>Category Thumbnail</label>
                <ImageDropzone
                  name="categoryImage"
                  label="Category Image"
                  existingUrl={categoryImageUrl}
                  onFileSelect={(file) => setCategoryImageFile(file)}
                  required
                />
              </div>

              {extraGalleryUrls.length > 0 && (
                <div className="rounded-xl border border-warm-stone bg-warm-white p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-moss">
                      Additional Gallery Photos ({extraGalleryUrls.length})
                    </p>
                    <button
                      type="button"
                      onClick={() => setExtraGalleryUrls([])}
                      className="text-[11px] font-medium text-persimmon hover:underline cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {extraGalleryUrls.map((url, idx) => (
                      <div
                        key={`${url}-${idx}`}
                        className="relative w-16 h-16 rounded-lg border border-warm-stone bg-oat/40 p-1"
                      >
                        <img
                          src={url}
                          alt={`Extra ${idx + 4}`}
                          className="w-full h-full object-contain rounded"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setExtraGalleryUrls((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          aria-label="Remove extra photo"
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-persimmon text-white flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-matcha text-white py-3 rounded-xl hover:bg-matcha-hover disabled:opacity-60 font-semibold transition-colors cursor-pointer"
            >
              {isLoading ? "Adding Product..." : "Publish Product"}
            </button>
          </form>
      </main>
    </div>
  );
};

export default AddProducts;
