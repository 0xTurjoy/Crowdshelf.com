import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe,
  Link2,
  Loader2,
  Sparkles,
  Upload,
  AlertTriangle,
} from "lucide-react";

const STEP_LABELS = [
  { key: "clean", label: "Cleaning studio photo" },
  { key: "analyze", label: "Writing copy & pricing" },
];

const AiProductAssistant = ({
  mode,
  onChangeMode,
  // Photo mode props
  sourceFile,
  sourcePreviewUrl,
  onSelectSourceFile,
  productName,
  onChangeProductName,
  autoClean,
  onToggleAutoClean,
  onGenerate,
  isGenerating,
  stepsStatus,
  beforeAfter,
  usingOriginal,
  onUseOriginalInstead,
  // URL import mode props
  productUrl,
  onChangeProductUrl,
  urlAutoClean,
  onToggleUrlAutoClean,
  onExtractUrl,
  isExtractingUrl,
  urlStatus,
  extractedImages = [],
  colorVariants = [],
  onAssignExtractedImage,
  onLinkImageToColor,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const handleFilePicked = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    onSelectSourceFile(file);
  };

  const completedSteps = STEP_LABELS.filter(
    (s) => stepsStatus[s.key] === "done" || stepsStatus[s.key] === "skipped"
  ).length;
  const hasStarted = STEP_LABELS.some((s) => stepsStatus[s.key] !== "idle");

  return (
    <section className="rounded-xl border border-warm-stone bg-warm-white shadow-matcha overflow-hidden">
      {/* Collapsible Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 bg-soft-stone/70 border-b border-warm-stone text-left cursor-pointer hover:bg-soft-stone transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-matcha text-white flex items-center justify-center shrink-0">
            <Sparkles size={16} />
          </span>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide text-moss">
              AI PRODUCT ASSISTANT
            </h3>
            <p className="text-xs text-olive">
              Import from an official/store website URL or upload 1 photo to auto-fill images, description, colors &amp; BDT price
            </p>
          </div>
        </div>

        <span className="text-moss p-1 rounded-lg hover:bg-warm-white transition-colors">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-5 space-y-4 bg-oat/25">
          {/* Mode Switcher */}
          <div className="inline-flex flex-wrap gap-2 rounded-xl border border-warm-stone bg-warm-white p-1">
            <button
              type="button"
              onClick={() => onChangeMode("url")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === "url"
                  ? "bg-matcha text-white"
                  : "text-moss hover:bg-pale-sage"
              }`}
            >
              <Link2 size={14} />
              Import from Website URL
            </button>

            <button
              type="button"
              onClick={() => onChangeMode("photo")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === "photo"
                  ? "bg-matcha text-white"
                  : "text-moss hover:bg-pale-sage"
              }`}
            >
              <Upload size={14} />
              Upload 1 Photo
            </button>
          </div>

          {/* MODE 1: IMPORT FROM WEBSITE URL */}
          {mode === "url" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-8">
                  <label className="block text-xs font-semibold text-moss mb-1.5">
                    Official / E-commerce Product Page URL
                  </label>
                  <div className="relative">
                    <Globe
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-olive pointer-events-none"
                    />
                    <input
                      type="url"
                      value={productUrl}
                      onChange={(e) => onChangeProductUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (productUrl.trim() && !isExtractingUrl) {
                            onExtractUrl();
                          }
                        }
                      }}
                      placeholder="https://example.com/product/sony-wh-1000xm5"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-warm-white text-moss border border-warm-stone rounded-xl text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    />
                  </div>
                </div>

                <div className="md:col-span-4">
                  <button
                    type="button"
                    onClick={onExtractUrl}
                    disabled={isExtractingUrl || !productUrl.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 bg-matcha text-white py-2.5 px-4 rounded-xl font-semibold text-sm hover:bg-matcha-hover disabled:opacity-55 transition-colors cursor-pointer"
                  >
                    {isExtractingUrl ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        Extract Product
                      </>
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-warm-stone bg-warm-white px-3.5 py-2.5 cursor-pointer select-none">
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-moss">
                    Auto-clean primary extracted photo onto pure white background
                  </p>
                  <p className="text-[11px] text-olive">
                    Leave OFF if the official website photo already has a clean studio background
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={urlAutoClean}
                  onChange={(e) => onToggleUrlAutoClean(e.target.checked)}
                  className="w-4 h-4 accent-matcha cursor-pointer shrink-0"
                />
              </label>

              {urlStatus && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
                    urlStatus.type === "done"
                      ? "border-matcha/30 bg-pale-sage/60 text-matcha"
                      : urlStatus.type === "error"
                        ? "border-persimmon/40 bg-persimmon/10 text-persimmon"
                        : "border-warm-stone bg-warm-white text-moss"
                  }`}
                >
                  {urlStatus.type === "running" && (
                    <Loader2 size={15} className="animate-spin shrink-0 text-matcha" />
                  )}
                  {urlStatus.type === "done" && (
                    <CheckCircle2 size={15} className="shrink-0 text-matcha" />
                  )}
                  {urlStatus.type === "error" && (
                    <AlertTriangle size={15} className="shrink-0 text-persimmon" />
                  )}
                  <span className="font-medium">{urlStatus.message}</span>
                </div>
              )}

              {/* Extracted Images Picker */}
              {extractedImages.length > 0 && (
                <div className="rounded-xl border border-warm-stone bg-warm-white p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-moss">
                      Extracted Product Photos ({extractedImages.length})
                    </p>
                    <span className="text-[11px] text-olive">
                      Assign any image to a gallery slot, extra photo, or color swatch
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {extractedImages.map((imgUrl, idx) => (
                      <div
                        key={`${imgUrl}-${idx}`}
                        className="rounded-lg border border-warm-stone bg-oat/40 p-2 flex flex-col gap-1.5"
                      >
                        <img
                          src={imgUrl}
                          alt={`Extracted ${idx + 1}`}
                          className="w-full h-16 object-contain rounded bg-white p-0.5"
                        />
                        <div className="grid grid-cols-3 gap-1 text-[10px]">
                          {[
                            { slot: 0, label: "1st" },
                            { slot: 1, label: "2nd" },
                            { slot: 2, label: "3rd" },
                            { slot: "extra", label: "+Extra" },
                            { slot: "cat", label: "Cat" },
                          ].map((btn) => (
                            <button
                              key={btn.label}
                              type="button"
                              onClick={() =>
                                onAssignExtractedImage(imgUrl, btn.slot)
                              }
                              className="px-1 py-0.5 rounded bg-warm-white border border-warm-stone text-moss font-semibold hover:bg-matcha hover:text-white transition-colors cursor-pointer"
                            >
                              {btn.label}
                            </button>
                          ))}
                        </div>

                        {colorVariants.length > 0 && onLinkImageToColor && (
                          <select
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value !== "") {
                                onLinkImageToColor(Number(e.target.value), imgUrl);
                                e.target.value = "";
                              }
                            }}
                            className="w-full px-1.5 py-1 rounded border border-warm-stone bg-warm-white text-[10px] text-moss focus:outline-none focus:border-matcha"
                          >
                            <option value="">Link to color...</option>
                            {colorVariants.map((c, cIdx) => (
                              <option key={`${c.name}-${cIdx}`} value={cIdx}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MODE 2: UPLOAD 1 PHOTO */}
          {mode === "photo" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* Drag & Drop Source Image */}
                <div className="md:col-span-5">
                  <label className="block text-xs font-semibold text-moss mb-1.5">
                    1. Source Product Photo
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      handleFilePicked(file);
                    }}
                    className={`relative border-2 border-dashed rounded-xl p-3 flex flex-col items-center justify-center text-center min-h-40 transition-colors ${
                      isDragging
                        ? "border-matcha bg-pale-sage/40"
                        : "border-warm-stone bg-warm-white hover:border-matcha"
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFilePicked(e.target.files?.[0])}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />

                    {sourcePreviewUrl ? (
                      <div className="flex flex-col items-center gap-2 pointer-events-none">
                        <img
                          src={sourcePreviewUrl}
                          alt="Source product"
                          className="h-24 w-28 object-contain rounded-lg border border-warm-stone bg-oat/40 p-1"
                        />
                        <p className="text-xs font-medium text-matcha line-clamp-1 max-w-48">
                          {sourceFile?.name || "Selected image"} (click to replace)
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 pointer-events-none">
                        <div className="w-10 h-10 rounded-xl bg-pale-sage text-matcha flex items-center justify-center">
                          <Upload size={18} />
                        </div>
                        <p className="text-xs font-semibold text-moss">
                          Drop 1 product photo here
                        </p>
                        <p className="text-[11px] text-olive">
                          PNG, JPG, or WEBP up to 10MB
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Product Name + Toggle + CTA */}
                <div className="md:col-span-7 flex flex-col justify-between gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-moss mb-1.5">
                      2. Product Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => onChangeProductName(e.target.value)}
                      placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                      className="w-full px-3.5 py-2.5 bg-warm-white text-moss border border-warm-stone rounded-xl text-sm focus:outline-none focus:border-matcha focus:ring-4 focus:ring-matcha/16"
                    />
                  </div>

                  {/* Studio Cutout Toggle */}
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-warm-stone bg-warm-white px-3.5 py-2.5 cursor-pointer select-none">
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-moss">
                        Auto-clean background (Studio Cutout)
                      </p>
                      <p className="text-[11px] text-olive">
                        Isolates product onto a pure white #FFFFFF studio background
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoClean}
                      onChange={(e) => onToggleAutoClean(e.target.checked)}
                      className="w-4 h-4 accent-matcha cursor-pointer shrink-0"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={onGenerate}
                    disabled={isGenerating || !sourceFile || !productName.trim()}
                    className="w-full inline-flex items-center justify-center gap-2 bg-matcha text-white py-2.5 px-4 rounded-xl font-semibold text-sm hover:bg-matcha-hover disabled:opacity-55 transition-colors cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Generating Product Draft...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        Generate Product with AI
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Before / After Preview */}
              {beforeAfter?.cleanedUrl && (
                <div className="rounded-xl border border-warm-stone bg-warm-white p-3.5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="text-center">
                      <img
                        src={beforeAfter.originalUrl}
                        alt="Original"
                        className="w-14 h-14 object-contain rounded-lg border border-warm-stone bg-oat/40 p-0.5"
                      />
                      <span className="text-[10px] text-olive font-medium block mt-1">
                        Original
                      </span>
                    </div>
                    <span className="text-olive text-xs font-bold">&rarr;</span>
                    <div className="text-center">
                      <img
                        src={beforeAfter.cleanedUrl}
                        alt="Studio Cutout"
                        className={`w-14 h-14 object-contain rounded-lg border bg-white p-0.5 ${
                          !usingOriginal
                            ? "border-matcha ring-2 ring-matcha/20"
                            : "border-warm-stone opacity-65"
                        }`}
                      />
                      <span className="text-[10px] text-matcha font-semibold block mt-1">
                        Studio Cutout
                      </span>
                    </div>
                    <div className="text-xs text-moss">
                      <p className="font-semibold">
                        {usingOriginal
                          ? "Using Original Photo"
                          : "Studio Cutout Applied"}
                      </p>
                      <p className="text-[11px] text-olive">
                        {usingOriginal
                          ? "Primary & Category images set to original photo."
                          : "Cleaned #FFFFFF cutout set as Primary & Category image."}
                      </p>
                    </div>
                  </div>

                  {!usingOriginal && (
                    <button
                      type="button"
                      onClick={onUseOriginalInstead}
                      className="px-3 py-1.5 rounded-xl border border-warm-stone bg-soft-stone text-moss text-xs font-semibold hover:bg-pale-sage hover:text-matcha transition-colors cursor-pointer"
                    >
                      Use Original Instead
                    </button>
                  )}
                </div>
              )}

              {/* 2-Step Live Progress Bar */}
              {hasStarted && (
                <div className="rounded-xl border border-warm-stone bg-warm-white p-3.5 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-moss">
                      AI Pipeline Progress
                    </span>
                    <span className="font-semibold text-matcha">
                      {completedSteps} / {STEP_LABELS.length} steps
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-soft-stone overflow-hidden">
                    <div
                      className="h-full bg-matcha transition-all duration-500"
                      style={{
                        width: `${Math.max(
                          8,
                          (completedSteps / STEP_LABELS.length) * 100
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {STEP_LABELS.map((step, idx) => {
                      const status = stepsStatus[step.key];
                      return (
                        <div
                          key={step.key}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs ${
                            status === "done"
                              ? "border-matcha/30 bg-pale-sage/60 text-matcha"
                              : status === "running"
                                ? "border-matcha bg-warm-white text-moss"
                                : status === "warning" || status === "error"
                                  ? "border-persimmon/40 bg-persimmon/10 text-persimmon"
                                  : "border-warm-stone bg-oat/40 text-olive"
                          }`}
                        >
                          {status === "running" ? (
                            <Loader2
                              size={14}
                              className="animate-spin shrink-0 text-matcha"
                            />
                          ) : status === "done" ? (
                            <CheckCircle2
                              size={14}
                              className="shrink-0 text-matcha"
                            />
                          ) : status === "warning" || status === "error" ? (
                            <AlertTriangle
                              size={14}
                              className="shrink-0 text-persimmon"
                            />
                          ) : (
                            <span className="w-4 h-4 rounded-full bg-soft-stone text-[10px] font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                          )}
                          <span className="font-medium leading-tight">
                            ({idx + 1}) {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default AiProductAssistant;
