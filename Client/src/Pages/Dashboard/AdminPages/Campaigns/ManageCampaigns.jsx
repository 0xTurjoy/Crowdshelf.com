import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Upload, X } from "lucide-react";
import {
  FaBullhorn,
  FaEye,
  FaEyeSlash,
  FaImages,
  FaLink,
  FaTrash,
} from "react-icons/fa";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

import useAxiosSecure from "../../../../Hooks/useAxiosSecure";
import { imageUpload } from "../../../../Api/utils";

const SPOTS = [
  {
    id: "hero",
    badge: "Spot 1 · Slideshow",
    title: "Spot 1 — Top Hero Slideshow",
    subtitle:
      "Add multiple banners to create an automatic top homepage slideshow beside the Online Shopping card.",
    recommendedSize: "1476 × 522 px",
    ratioLabel: "2.83:1 wide landscape (renders ~986 × 349 px on desktop)",
    previewAspectClass: "aspect-[1476/522]",
    targetRatio: 1476 / 522,
    allowMultiple: true,
    emptyNote: "No custom slides yet — CrowdShelf default hero slides are active.",
  },
  {
    id: "banner-1",
    badge: "Spot 2 · Mid Page",
    title: "Spot 2 — Mid-Page Offer Banner",
    subtitle:
      "Full-width compact banner displayed between New Arrivals and Popular Products.",
    recommendedSize: "1200 × 360 px",
    ratioLabel: "10:3 wide landscape (compact ~360 px height across all screens)",
    previewAspectClass: "aspect-[10/3]",
    targetRatio: 1200 / 360,
    allowMultiple: false,
    emptyNote: "No custom banner yet — default mid-page banner is shown.",
  },
  {
    id: "banner-2",
    badge: "Spot 3 · Lower Page",
    title: "Spot 3 — Lower-Page Campaign Banner",
    subtitle:
      "Full-width compact banner displayed between Popular Products and Trending Now.",
    recommendedSize: "1200 × 360 px",
    ratioLabel: "10:3 wide landscape (compact ~360 px height across all screens)",
    previewAspectClass: "aspect-[10/3]",
    targetRatio: 1200 / 360,
    allowMultiple: false,
    emptyNote: "No custom banner yet — default lower banner is shown.",
  },
];

const SpotBannerCard = ({
  spotConfig,
  items,
  uploadFile,
  onSaveCampaign,
  onToggleActive,
  onDelete,
}) => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [titleInput, setTitleInput] = useState("");
  const [linkInput, setLinkInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const handleFilesSelected = (fileList) => {
    const picked = Array.from(fileList || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (picked.length === 0) return;

    previews.forEach((p) => URL.revokeObjectURL(p.url));

    const limited = spotConfig.allowMultiple ? picked : [picked[0]];
    setFiles(limited);

    const nextPreviews = limited.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      width: null,
      height: null,
    }));
    setPreviews(nextPreviews);

    nextPreviews.forEach((item, index) => {
      const probe = new Image();
      probe.onload = () => {
        setPreviews((prev) =>
          prev.map((entry, i) =>
            i === index && entry.url === item.url
              ? { ...entry, width: probe.naturalWidth, height: probe.naturalHeight }
              : entry
          )
        );
      };
      probe.src = item.url;
    });
  };

  const removeQueuedFile = (idxToRemove) => {
    URL.revokeObjectURL(previews[idxToRemove]?.url);
    setFiles((prev) => prev.filter((_, i) => i !== idxToRemove));
    setPreviews((prev) => prev.filter((_, i) => i !== idxToRemove));
  };

  const clearQueue = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setFiles([]);
    setPreviews([]);
    setImageUrlInput("");
    setTitleInput("");
    setLinkInput("");
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const cleanUrl = imageUrlInput.trim();

    if (files.length === 0 && !cleanUrl) {
      toast.error("Please select at least 1 banner image or paste an image URL");
      return;
    }

    try {
      setSaving(true);
      const baseOrder = items.length;

      if (files.length > 0) {
        const uploadedUrls = await Promise.all(files.map((f) => uploadFile(f)));
        await Promise.all(
          uploadedUrls.map((url, idx) =>
            onSaveCampaign({
              title:
                titleInput.trim() ||
                `${spotConfig.badge} Banner ${baseOrder + idx + 1}`,
              spot: spotConfig.id,
              imageUrl: url,
              link: linkInput.trim(),
              order: baseOrder + idx,
              isActive: true,
            })
          )
        );
        toast.success(
          uploadedUrls.length > 1
            ? `Added ${uploadedUrls.length} banners to ${spotConfig.badge}`
            : `Saved banner to ${spotConfig.badge}`
        );
      } else {
        await onSaveCampaign({
          title: titleInput.trim() || `${spotConfig.badge} Banner`,
          spot: spotConfig.id,
          imageUrl: cleanUrl,
          link: linkInput.trim(),
          order: baseOrder,
          isActive: true,
        });
        toast.success(`Saved banner to ${spotConfig.badge}`);
      }

      clearQueue();
    } catch (error) {
      console.error("Spot save error:", error);
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error?.message ||
        error.message ||
        "Failed to save campaign banner";
      toast.error(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-3 py-2 bg-warm-white text-moss border border-warm-stone rounded-xl text-xs sm:text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16";

  return (
    <section className="rounded-xl border border-warm-stone bg-warm-white p-5 sm:p-6 shadow-matcha space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-warm-stone">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pale-sage px-3 py-0.5 text-xs font-semibold text-matcha">
              {spotConfig.allowMultiple && <FaImages className="text-[11px]" />}
              {spotConfig.badge}
            </span>
            <span className="inline-flex items-center rounded-full border border-warm-stone bg-soft-stone px-2.5 py-0.5 text-xs font-semibold text-moss">
              Fixed Size: {spotConfig.recommendedSize}
            </span>
            <span className="text-xs font-medium text-olive">
              {items.length} {items.length === 1 ? "banner" : "banners"}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-moss">
            {spotConfig.title}
          </h2>
          <p className="text-xs sm:text-sm text-olive mt-0.5">
            {spotConfig.subtitle} ·{" "}
            <span className="font-medium text-moss">{spotConfig.ratioLabel}</span>
          </p>
        </div>
      </div>

      {/* Simple Add Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-warm-stone bg-oat/35 p-4 space-y-3.5"
      >
        {/* Dropzone */}
        <div className="relative border-2 border-dashed border-warm-stone rounded-xl bg-warm-white hover:border-matcha hover:bg-pale-sage/15 transition-colors p-4 text-center">
          <input
            type="file"
            accept="image/*"
            multiple={spotConfig.allowMultiple}
            onChange={(e) => {
              handleFilesSelected(e.target.files);
              e.target.value = "";
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="flex flex-col items-center gap-1.5 pointer-events-none">
            <div className="w-9 h-9 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
              <Upload size={17} />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-moss">
              {spotConfig.allowMultiple
                ? "Click or drop 1 or multiple banner images for Slideshow"
                : "Click or drop banner image here"}
            </p>
            <p className="text-[11px] text-olive">
              Recommended upload size:{" "}
              <span className="font-semibold text-moss">
                {spotConfig.recommendedSize}
              </span>{" "}
              (PNG, JPG, or WEBP — fills fixed frame edge-to-edge)
            </p>
          </div>
        </div>

        {/* Queued Previews */}
        {previews.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {previews.map((p, idx) => {
              const ratio = p.width && p.height ? p.width / p.height : null;
              const ratioMismatch =
                ratio !== null &&
                Math.abs(ratio - spotConfig.targetRatio) / spotConfig.targetRatio > 0.14;

              return (
                <div key={`${p.name}-${idx}`} className="w-48 space-y-1">
                  <div
                    className={`relative w-full ${spotConfig.previewAspectClass} rounded-lg border border-matcha/40 bg-warm-white overflow-hidden`}
                  >
                    <img
                      src={p.url}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeQueuedFile(idx)}
                      aria-label="Remove queued image"
                      className="absolute top-1 right-1 w-5 h-5 rounded-full bg-persimmon text-white flex items-center justify-center shadow-xs cursor-pointer"
                    >
                      <X size={11} />
                    </button>
                  </div>
                  {p.width && p.height && (
                    <p
                      className={`text-[10px] font-medium ${
                        ratioMismatch ? "text-persimmon" : "text-olive"
                      }`}
                    >
                      {p.width} × {p.height} px
                      {ratioMismatch ? " · edges may crop slightly" : " · great fit"}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Optional Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="url"
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Or paste image URL (optional)"
            className={inputClass}
          />
          <input
            type="text"
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
            placeholder="Banner label (optional)"
            className={inputClass}
          />
          <input
            type="text"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            placeholder="Click link e.g. /all-products (optional)"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={saving || (files.length === 0 && !imageUrlInput.trim())}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-matcha text-white text-xs sm:text-sm font-semibold hover:bg-matcha-hover disabled:opacity-55 transition-colors cursor-pointer"
        >
          {saving
            ? "Uploading..."
            : spotConfig.allowMultiple
              ? `Add ${files.length > 1 ? `${files.length} Slides` : "Banner"} to Slideshow`
              : "Save Spot Banner"}
        </button>
      </form>

      {/* Existing Banners in This Spot */}
      {items.length === 0 ? (
        <p className="text-xs text-olive italic">{spotConfig.emptyNote}</p>
      ) : (
        <div
          className={`grid gap-3 ${
            spotConfig.allowMultiple
              ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
              : "grid-cols-1 md:grid-cols-2"
          }`}
        >
          {items.map((banner, idx) => (
            <div
              key={banner._id}
              className="rounded-xl border border-warm-stone bg-oat/30 p-3 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div
                  className={`w-full ${spotConfig.previewAspectClass} rounded-lg border border-warm-stone bg-warm-white overflow-hidden mb-2`}
                >
                  <img
                    src={banner.imageUrl}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-moss truncate">
                    {spotConfig.allowMultiple
                      ? `Slide ${idx + 1}: ${banner.title}`
                      : banner.title}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      banner.isActive
                        ? "bg-matcha text-white"
                        : "bg-persimmon/15 text-persimmon"
                    }`}
                  >
                    {banner.isActive ? "Active" : "Paused"}
                  </span>
                </div>

                {banner.link && (
                  <p className="text-[11px] text-olive flex items-center gap-1 mt-1 truncate">
                    <FaLink className="text-[9px] text-matcha shrink-0" />
                    <span className="truncate">{banner.link}</span>
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-warm-stone">
                <button
                  type="button"
                  onClick={() => onToggleActive(banner)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-warm-stone bg-warm-white text-xs font-semibold text-moss hover:bg-pale-sage transition-colors cursor-pointer"
                >
                  {banner.isActive ? (
                    <>
                      <FaEyeSlash /> Pause
                    </>
                  ) : (
                    <>
                      <FaEye /> Activate
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(banner)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-persimmon bg-warm-white text-xs font-semibold text-persimmon hover:bg-persimmon/10 transition-colors cursor-pointer"
                >
                  <FaTrash /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const ManageCampaigns = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();

  const {
    data: campaigns = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["admin-campaigns"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/campaigns/admin");
      return data;
    },
  });

  const invalidateAll = async () => {
    await refetch();
    queryClient.invalidateQueries({ queryKey: ["campaigns"] });
  };

  const uploadBannerFile = async (file) => {
    try {
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await axiosSecure.post("/campaigns/upload", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (data?.imageUrl) return data.imageUrl;
      throw new Error("Server did not return imageUrl");
    } catch (serverErr) {
      // Fallback to client ImgBB upload if configured and server upload endpoint is unavailable
      if (import.meta.env.VITE_IMGBB_API_KEY) {
        return await imageUpload(file);
      }
      throw serverErr;
    }
  };

  const handleSaveCampaign = async (payload) => {
    await axiosSecure.post("/campaigns", payload);
    await invalidateAll();
  };

  const handleToggleActive = async (banner) => {
    try {
      await axiosSecure.patch(`/campaigns/${banner._id}`, {
        isActive: !banner.isActive,
      });
      toast.success(banner.isActive ? "Banner paused" : "Banner activated");
      await invalidateAll();
    } catch {
      toast.error("Failed to update banner status");
    }
  };

  const handleDelete = async (banner) => {
    const result = await Swal.fire({
      title: "Delete banner?",
      text: `"${banner.title}" will be removed from the homepage.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#D95D39",
      cancelButtonColor: "#666C63",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await axiosSecure.delete(`/campaigns/${banner._id}`);
      toast.success("Banner deleted");
      await invalidateAll();
    } catch {
      toast.error("Failed to delete banner");
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-3 sm:p-4 bg-oat">
      <main className="w-full space-y-6">
        {/* Page Header */}
        <section className="rounded-xl border border-warm-stone bg-warm-white p-6 shadow-matcha">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-pale-sage text-matcha flex items-center justify-center shrink-0">
              <FaBullhorn className="text-lg" />
            </div>
            <div>
              <span className="inline-block rounded-full bg-pale-sage px-3 py-0.5 text-xs font-semibold text-matcha mb-1">
                Homepage Promotions
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-moss">
                3-Spot Promotional Banners
              </h1>
            </div>
          </div>
          <p className="mt-2.5 text-sm text-olive">
            Manage all 3 promotional spots directly below. Spot 1 supports uploading multiple banners at once for the top homepage slideshow.
          </p>
        </section>

        {isLoading && (
          <div className="rounded-xl border border-warm-stone bg-warm-white p-8 text-center text-olive">
            Loading homepage banners...
          </div>
        )}

        {isError && !isLoading && (
          <div className="rounded-xl border border-warm-stone bg-warm-white p-8 text-center text-persimmon">
            Failed to load banners. Make sure the backend server is running.
          </div>
        )}

        {!isLoading &&
          !isError &&
          SPOTS.map((spotConfig) => (
            <SpotBannerCard
              key={spotConfig.id}
              spotConfig={spotConfig}
              items={campaigns.filter((c) => c.spot === spotConfig.id)}
              uploadFile={uploadBannerFile}
              onSaveCampaign={handleSaveCampaign}
              onToggleActive={handleToggleActive}
              onDelete={handleDelete}
            />
          ))}
      </main>
    </div>
  );
};

export default ManageCampaigns;
