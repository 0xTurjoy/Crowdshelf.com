import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import useAxiosPublic from "../../../../Hooks/useAxiosPublic";
import { imageUpload } from "../../../../Api/utils";
import {
    ChipInputGroup,
    ColorChipsGroup,
    ImageDropzone,
} from "../Shared/ProductFormHelpers";

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const axiosSecure = useAxiosSecure();
    const axiosPublic = useAxiosPublic();

    const [product, setProduct] = useState(null);
    const [colorVariants, setColorVariants] = useState([]);
    const [sizes, setSizes] = useState([""]);
    const [keyFeatures, setKeyFeatures] = useState([""]);
    const [galleryFilePreviews, setGalleryFilePreviews] = useState(["", "", ""]);

    const [price, setPrice] = useState(0);
    const [discount, setDiscount] = useState(0);
    const [finalAmount, setFinalAmount] = useState(0);
    const [isLoading, setIsLoading] = useState(false);

    const inputClass =
        "w-full mt-1 px-3.5 py-2.5 bg-warm-white text-moss border border-warm-stone rounded-xl text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16";
    const labelClass = "block text-sm font-medium text-moss";

    /* ================= LOAD PRODUCT ================= */
    useEffect(() => {
        axiosPublic.get(`/products/${id}`).then((res) => {
            const data = res.data;
            setProduct(data);

            const imgs = Array.isArray(data.images) ? data.images : [];
            if (Array.isArray(data.colorVariants) && data.colorVariants.length > 0) {
                setColorVariants(
                    data.colorVariants.map((cv) => {
                        const slotIdx = imgs.indexOf(cv.imageUrl);
                        return {
                            name: cv.name,
                            hex: cv.hex || "#3B593F",
                            imageUrl: cv.imageUrl || "",
                            gallerySlotIndex: slotIdx !== -1 ? slotIdx : null,
                        };
                    })
                );
            } else if (Array.isArray(data.colors) && data.colors.length > 0) {
                setColorVariants(
                    data.colors.map((cName) => ({
                        name: cName,
                        hex: "#3B593F",
                        imageUrl: "",
                        gallerySlotIndex: null,
                    }))
                );
            } else {
                setColorVariants([]);
            }

            setSizes(data.sizes?.length ? data.sizes : [""]);
            setKeyFeatures(data.keyFeatures?.length ? data.keyFeatures : [""]);
            setPrice(data.price);
            setDiscount(data.discount);
            setFinalAmount(data.finalAmount);
        });
    }, [id, axiosPublic]);

    /* ================= FINAL AMOUNT ================= */
    const calculateFinalAmount = (p, d) => {
        const priceNum = Number(p) || 0;
        const discountNum = Number(d) || 0;
        setFinalAmount(priceNum - (priceNum * discountNum) / 100);
    };

    /* ================= UPDATE ================= */
    const handleSubmit = async (e) => {
        e.preventDefault();
        const form = e.target;
        setIsLoading(true);

        try {
            let images = Array.isArray(product.images) ? [...product.images] : [];
            let categoryImage = product.categoryImage;

            const pickedFiles = [
                form.productImage1.files[0],
                form.productImage2.files[0],
                form.productImage3.files[0],
            ];

            if (pickedFiles.some(Boolean)) {
                const uploadedMain = await Promise.all(
                    [0, 1, 2].map((idx) =>
                        pickedFiles[idx]
                            ? imageUpload(pickedFiles[idx])
                            : Promise.resolve(images[idx] || "")
                    )
                );
                const extraExisting = images.slice(3);
                images = [...uploadedMain, ...extraExisting].filter(Boolean);
            }

            if (form.categoryImage.files[0]) {
                categoryImage = await imageUpload(form.categoryImage.files[0]);
            }

            const cleanColorVariants = colorVariants
                .filter((c) => c?.name?.trim())
                .map((c) => {
                    const slotUrl =
                        c.gallerySlotIndex !== null && c.gallerySlotIndex !== undefined
                            ? images[c.gallerySlotIndex]
                            : "";
                    return {
                        name: c.name.trim(),
                        hex: c.hex || "",
                        imageUrl: slotUrl || c.imageUrl || "",
                    };
                });

            const updatedProduct = {
                name: form.name.value,
                description: form.description.value,
                price,
                discount,
                finalAmount,
                quantity: Number(form.quantity.value),
                category: form.category.value,
                productType: form.productType.value,
                colors: cleanColorVariants.map((c) => c.name),
                colorVariants: cleanColorVariants,
                sizes: sizes.filter(Boolean),
                keyFeatures: keyFeatures.filter(Boolean).slice(0, 5),
                images,
                categoryImage,
            };

            await axiosSecure.put(`/products/${id}`, updatedProduct);

            toast.success("Product updated successfully");
            navigate("/admin/inventory");
        } catch (err) {
            console.error(err);
            toast.error("Failed to update product");
        } finally {
            setIsLoading(false);
        }
    };

    if (!product) {
        return <p className="text-center py-20 text-olive">Loading...</p>;
    }

    const existingImgs = Array.isArray(product.images) ? product.images : [];
    const imageOptions = [
        ...[0, 1, 2].map((idx) => ({
            key: `slot-${idx}`,
            slotIndex: idx,
            label:
                idx === 0
                    ? "Primary Image"
                    : idx === 1
                    ? "Secondary Image"
                    : "Detail Image",
            previewUrl: galleryFilePreviews[idx] || existingImgs[idx] || "",
            imageUrl: existingImgs[idx] || "",
        })),
        ...existingImgs.slice(3).map((url, idx) => ({
            key: `extra-${idx}`,
            slotIndex: 3 + idx,
            label: `Extra Photo ${idx + 4}`,
            previewUrl: url,
            imageUrl: url,
        })),
    ].filter((opt) => opt.previewUrl);

    return (
        <div className="max-w-7xl mx-auto p-3 sm:p-4 bg-oat">
            {/* MAIN */}
            <main className="w-full bg-warm-white border border-warm-stone shadow-matcha rounded-xl p-5 sm:p-6">
                    <div className="border-b border-warm-stone pb-4 mb-6">
                        <span className="inline-block rounded-full bg-pale-sage px-3 py-1 text-xs font-semibold text-matcha mb-1.5">
                            CrowdShelf Catalog
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold text-moss">
                            Edit Product
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* 1. BASIC INFO */}
                        <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
                            <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                                Basic Info
                            </h3>

                            <div>
                                <label className={labelClass}>Product Name</label>
                                <input
                                    name="name"
                                    defaultValue={product.name}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={labelClass}>Description</label>
                                <textarea
                                    name="description"
                                    rows="4"
                                    defaultValue={product.description}
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Category</label>
                                    <select
                                        name="category"
                                        defaultValue={product.category}
                                        className={inputClass}
                                        required
                                    >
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
                                        defaultValue={product.productType}
                                        className={inputClass}
                                        required
                                    >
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
                                        className={inputClass}
                                        onChange={(e) => {
                                            setDiscount(e.target.value);
                                            calculateFinalAmount(price, e.target.value);
                                        }}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Final Amount</label>
                                    <input
                                        value={finalAmount}
                                        readOnly
                                        className={`${inputClass} bg-soft-stone font-semibold text-matcha`}
                                    />
                                </div>

                                <div>
                                    <label className={labelClass}>Quantity</label>
                                    <input
                                        name="quantity"
                                        type="number"
                                        defaultValue={product.quantity}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                            </div>
                        </section>

                        {/* 3. VARIANTS & KEY FEATURES */}
                        <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
                            <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                                Variants &amp; Key Features
                            </h3>

                            <ChipInputGroup
                                label="Key Features"
                                hint="(max 5)"
                                placeholder="Type a feature and press Add"
                                items={keyFeatures}
                                setItems={setKeyFeatures}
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
                        <section className="space-y-4 rounded-xl border border-warm-stone bg-oat/35 p-4 sm:p-5">
                            <h3 className="text-sm font-bold uppercase tracking-wide text-matcha">
                                Media Uploads
                            </h3>

                            <div>
                                <label className={`${labelClass} mb-2`}>
                                    Product Images (replace any slot individually)
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <ImageDropzone
                                        name="productImage1"
                                        label="Primary Image"
                                        existingUrl={existingImgs[0] || ""}
                                        onFileSelect={(_, preview) =>
                                            setGalleryFilePreviews((prev) => [preview, prev[1], prev[2]])
                                        }
                                    />
                                    <ImageDropzone
                                        name="productImage2"
                                        label="Secondary Image"
                                        existingUrl={existingImgs[1] || ""}
                                        onFileSelect={(_, preview) =>
                                            setGalleryFilePreviews((prev) => [prev[0], preview, prev[2]])
                                        }
                                    />
                                    <ImageDropzone
                                        name="productImage3"
                                        label="Detail Image"
                                        existingUrl={existingImgs[2] || ""}
                                        onFileSelect={(_, preview) =>
                                            setGalleryFilePreviews((prev) => [prev[0], prev[1], preview])
                                        }
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={`${labelClass} mb-2`}>Category Image</label>
                                <ImageDropzone
                                    name="categoryImage"
                                    label="Category Image"
                                    existingUrl={product.categoryImage || ""}
                                />
                            </div>
                        </section>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-matcha text-white py-3 rounded-xl hover:bg-matcha-hover focus:ring-4 focus:ring-matcha/16 focus:outline-none disabled:opacity-60 font-semibold transition-colors cursor-pointer"
                        >
                            {isLoading ? "Updating..." : "Update Product"}
                        </button>

                    </form>
            </main>
        </div>
    );
};

export default EditProduct;
