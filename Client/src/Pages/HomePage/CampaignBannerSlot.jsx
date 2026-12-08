import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAxiosPublic from "../../Hooks/useAxiosPublic";

const CampaignBannerSlot = ({
  spot,
  fallbackAlt,
  emptyContent = null,
  wrapperClassName = "w-full my-4 sm:my-6 px-2.5 sm:px-4",
  boxClassName = "",
  imageClassName = "",
}) => {
  const axiosPublic = useAxiosPublic();
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);

  const { data: campaigns = [], isLoading } = useQuery({
    queryKey: ["campaigns", spot],
    queryFn: async () => {
      const { data } = await axiosPublic.get(`/campaigns?spot=${spot}`);
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60 * 1000,
  });

  const slides = campaigns;
  const activeIndex = slides.length > 0 ? current % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleBannerClick = (link) => {
    if (!link) return;
    if (/^https?:\/\//i.test(link)) {
      window.open(link, "_blank", "noopener,noreferrer");
    } else {
      navigate(link);
    }
  };

  if (isLoading) {
    const skeletonBox = (
      <div
        className={`w-full rounded-xl border border-warm-stone bg-soft-stone/70 animate-pulse ${
          boxClassName || "aspect-[10/3] max-h-[340px]"
        }`}
      />
    );
    return wrapperClassName ? (
      <div className={wrapperClassName}>{skeletonBox}</div>
    ) : (
      skeletonBox
    );
  }

  if (slides.length === 0) {
    if (!emptyContent) return null;
    return wrapperClassName ? (
      <div className={wrapperClassName}>{emptyContent}</div>
    ) : (
      emptyContent
    );
  }

  const isFluidSingle = !boxClassName && slides.length <= 1;
  const resolvedBoxClass = isFluidSingle
    ? "w-fit max-w-full mx-auto"
    : boxClassName
      ? `w-full ${boxClassName}`
      : "w-full aspect-[21/9] sm:aspect-[12/5] lg:aspect-[10/3] max-h-[340px]";

  const resolvedImgClass =
    imageClassName ||
    (isFluidSingle
      ? "w-full md:w-auto max-w-full h-auto max-h-[240px] sm:max-h-[300px] lg:max-h-[340px] block object-contain mx-auto"
      : "w-full h-full object-contain");

  const innerBox = (
    <div
      className={`relative overflow-hidden rounded-xl border border-warm-stone bg-warm-white shadow-matcha ${resolvedBoxClass}`}
    >
      <div
        className={`flex transition-transform duration-700 ease-in-out ${
          isFluidSingle ? "" : "h-full"
        }`}
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide._id || index}
            onClick={() => handleBannerClick(slide.link)}
            className={`w-full shrink-0 flex items-center justify-center bg-warm-white ${
              isFluidSingle ? "" : "h-full"
            } ${slide.link ? "cursor-pointer" : ""}`}
          >
            <img
              src={slide.imageUrl}
              alt={slide.title || fallbackAlt || `CrowdShelf Banner ${index + 1}`}
              loading={spot === "hero" ? "eager" : "lazy"}
              className={resolvedImgClass}
            />
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous campaign slide"
            onClick={() =>
              setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
            }
            className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-warm-white/90 border border-warm-stone text-moss hover:bg-matcha hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>

          <button
            type="button"
            aria-label="Next campaign slide"
            onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-warm-white/90 border border-warm-stone text-moss hover:bg-matcha hover:text-white flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>

          <div className="absolute bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-warm-white/90 border border-warm-stone px-2 sm:px-2.5 py-0.5 sm:py-1">
            {slides.map((slide, idx) => (
              <button
                key={slide._id || idx}
                type="button"
                aria-label={`View slide ${idx + 1}`}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx
                    ? "w-5 bg-matcha"
                    : "w-2 bg-warm-stone hover:bg-olive"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );

  if (!wrapperClassName) return innerBox;
  return <div className={wrapperClassName}>{innerBox}</div>;
};

export default CampaignBannerSlot;
