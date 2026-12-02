import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";
import { FaPlus } from "react-icons/fa";
import { toast } from "react-toastify";

export const ChipInputGroup = ({
  label,
  hint,
  placeholder,
  items,
  setItems,
  maxItems,
}) => {
  const [draft, setDraft] = useState("");
  const activeItems = items.filter(Boolean);

  const commitDraft = ({ showDuplicateToast = true } = {}) => {
    const rawParts = draft
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    if (rawParts.length === 0) return;

    const next = [...activeItems];
    let addedCount = 0;

    for (const value of rawParts) {
      if (maxItems && next.length >= maxItems) {
        toast.error(`Maximum ${maxItems} items allowed`);
        break;
      }
      if (next.some((existing) => existing.toLowerCase() === value.toLowerCase())) {
        if (showDuplicateToast && rawParts.length === 1) {
          toast.info(`"${value}" is already added`);
        }
        continue;
      }
      next.push(value);
      addedCount += 1;
    }

    if (addedCount > 0) {
      setItems(next);
    }
    setDraft("");
  };

  const handleRemove = (indexToRemove) => {
    const next = activeItems.filter((_, idx) => idx !== indexToRemove);
    setItems(next.length ? next : [""]);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-moss">
          {label}{" "}
          {hint && <span className="text-xs font-normal text-olive">{hint}</span>}
        </label>
        {maxItems && (
          <span className="text-xs text-olive">
            {activeItems.length}/{maxItems}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commitDraft({ showDuplicateToast: false })}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitDraft();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2 bg-warm-white text-moss border border-warm-stone rounded-xl text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
        />
        <button
          type="button"
          onClick={() => commitDraft()}
          className="px-4 py-2 rounded-xl bg-pale-sage text-matcha border border-warm-stone text-sm font-semibold hover:bg-matcha hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <FaPlus className="text-xs" />
          Add
        </button>
      </div>

      {activeItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2.5">
          {activeItems.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pale-sage border border-warm-stone text-matcha text-xs font-medium"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove ${item}`}
                className="text-matcha/70 hover:text-persimmon cursor-pointer"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export const ColorChipsGroup = ({
  label = "Colors",
  placeholder = "e.g. Black, Blue, Silver",
  colorVariants = [],
  setColorVariants,
  imageOptions = [],
}) => {
  const [draft, setDraft] = useState("");

  const commitDraft = ({ showDuplicateToast = true } = {}) => {
    const rawParts = draft
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    if (rawParts.length === 0) return;

    const next = [...colorVariants];
    let addedCount = 0;

    for (const value of rawParts) {
      const exists = next.some(
        (c) => c.name.toLowerCase() === value.toLowerCase()
      );
      if (exists) {
        if (showDuplicateToast && rawParts.length === 1) {
          toast.info(`"${value}" is already added`);
        }
        continue;
      }

      // Automatically link to matching gallery slot if only 1+ images exist
      const defaultSlot = imageOptions[next.length] || imageOptions[0] || null;
      next.push({
        name: value,
        hex: "#3B593F",
        imageUrl: defaultSlot?.imageUrl || "",
        gallerySlotIndex: defaultSlot?.slotIndex ?? null,
      });
      addedCount += 1;
    }

    if (addedCount > 0) {
      setColorVariants(next);
    }
    setDraft("");
  };

  const handleRemove = (indexToRemove) => {
    setColorVariants(colorVariants.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSelectImageSlot = (colorIdx, selectedKey) => {
    if (!selectedKey) {
      setColorVariants((prev) =>
        prev.map((c, idx) =>
          idx === colorIdx
            ? { ...c, imageUrl: "", gallerySlotIndex: null }
            : c
        )
      );
      return;
    }

    const opt = imageOptions.find((o) => o.key === selectedKey);
    if (!opt) return;

    setColorVariants((prev) =>
      prev.map((c, idx) =>
        idx === colorIdx
          ? {
              ...c,
              imageUrl: opt.imageUrl || "",
              gallerySlotIndex: opt.slotIndex ?? null,
            }
          : c
      )
    );
  };

  const resolveThumb = (color) => {
    if (color.gallerySlotIndex !== null && color.gallerySlotIndex !== undefined) {
      const match = imageOptions.find(
        (o) => o.slotIndex === color.gallerySlotIndex
      );
      if (match?.previewUrl) return match.previewUrl;
    }
    return color.imageUrl || "";
  };

  const resolveSelectValue = (color) => {
    if (color.gallerySlotIndex !== null && color.gallerySlotIndex !== undefined) {
      const match = imageOptions.find(
        (o) => o.slotIndex === color.gallerySlotIndex
      );
      if (match) return match.key;
    }
    if (color.imageUrl) {
      const match = imageOptions.find((o) => o.imageUrl === color.imageUrl);
      if (match) return match.key;
    }
    return "";
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-sm font-medium text-moss">
          {label}{" "}
          <span className="text-xs font-normal text-olive">
            (comma-separated or one by one)
          </span>
        </label>
        {colorVariants.length > 0 && (
          <span className="text-xs text-olive">
            {colorVariants.length}{" "}
            {colorVariants.length === 1 ? "color" : "colors"}
          </span>
        )}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => commitDraft({ showDuplicateToast: false })}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitDraft();
            }
          }}
          placeholder={placeholder}
          className="flex-1 px-3.5 py-2 bg-warm-white text-moss border border-warm-stone rounded-xl text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
        />
        <button
          type="button"
          onClick={() => commitDraft()}
          className="px-4 py-2 rounded-xl bg-pale-sage text-matcha border border-warm-stone text-sm font-semibold hover:bg-matcha hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <FaPlus className="text-xs" />
          Add
        </button>
      </div>

      {colorVariants.length > 0 && (
        <div className="space-y-2 mt-2.5">
          {colorVariants.map((color, idx) => {
            const thumbUrl = resolveThumb(color);
            const selectedKey = resolveSelectValue(color);
            return (
              <div
                key={`${color.name}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-pale-sage/75 border border-warm-stone text-matcha text-xs font-medium"
              >
                <div className="flex items-center gap-2 min-w-0">
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={color.name}
                      className="w-7 h-7 rounded-lg object-cover border border-warm-stone bg-warm-white shrink-0"
                    />
                  ) : (
                    <span
                      className="w-5 h-5 rounded-full border border-warm-stone shrink-0"
                      style={{ backgroundColor: color.hex || "#3B593F" }}
                    />
                  )}
                  <span className="font-semibold text-moss truncate">
                    {color.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {imageOptions.length > 0 && (
                    <select
                      value={selectedKey}
                      onChange={(e) =>
                        handleSelectImageSlot(idx, e.target.value)
                      }
                      aria-label={`Select photo for ${color.name}`}
                      className="px-2 py-1 rounded-lg border border-warm-stone bg-warm-white text-[11px] text-moss focus:outline-none focus:border-matcha cursor-pointer"
                    >
                      <option value="">No photo linked</option>
                      {imageOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    aria-label={`Remove ${color.name}`}
                    className="p-1 rounded-full text-matcha/70 hover:text-persimmon hover:bg-warm-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const ImageDropzone = ({
  name,
  label,
  required = false,
  existingUrl = "",
  onFileSelect,
}) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);

    let nextPreview = "";
    if (file) {
      nextPreview = URL.createObjectURL(file);
      setPreviewUrl(nextPreview);
      setFileName(file.name);
    } else {
      setPreviewUrl("");
      setFileName("");
    }

    if (onFileSelect) {
      onFileSelect(file, nextPreview);
    }
  };

  const displaySrc = previewUrl || existingUrl;

  return (
    <div className="relative border-2 border-dashed border-warm-stone rounded-xl bg-oat/50 hover:border-matcha hover:bg-pale-sage/20 transition-colors p-4 flex flex-col items-center justify-center text-center min-h-36">
      <input
        type="file"
        name={name}
        accept="image/*"
        required={required && !displaySrc}
        onChange={handleFileChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />

      {displaySrc ? (
        <div className="flex flex-col items-center gap-2 pointer-events-none">
          <img
            src={displaySrc}
            alt={label}
            className="h-20 w-24 object-contain rounded-lg border border-warm-stone bg-warm-white p-1"
          />
          <p className="text-xs font-medium text-matcha line-clamp-1 max-w-44">
            {fileName || "Ready (click to replace)"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5 pointer-events-none">
          <div className="w-10 h-10 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
            <Upload size={18} />
          </div>
          <p className="text-xs font-semibold text-moss">{label}</p>
          <p className="text-[11px] text-olive">Click or drag image here</p>
        </div>
      )}
    </div>
  );
};
