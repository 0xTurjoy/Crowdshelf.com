const {
  analyzeProductWithGemini,
  extractProductFromPageWithGemini,
  cleanProductBackground,
} = require("../services/aiProductService");
const { fetchProductPageContext } = require("../services/productUrlExtractor");
const {
  uploadImageBuffer,
  fetchImageAsBuffer,
} = require("../services/mediaStorage");

/* =====================
   UPLOAD SOURCE FALLBACK (FOR NON-CLEANED FLOW)
===================== */
exports.uploadSourceImage = async (req, res) => {
  try {
    if (!req.file?.buffer) {
      return res.status(400).send({ message: "Source image file is required" });
    }

    const imageUrl = await uploadImageBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      filename: req.file.originalname,
      req,
    });

    res.send({ imageUrl });
  } catch (error) {
    console.error("AI upload-source error:", error);
    res.status(500).send({
      message: error.message || "Failed to upload source image",
    });
  }
};

/* =====================
   ANALYZE PRODUCT
===================== */
exports.analyzeProduct = async (req, res) => {
  try {
    const productName = req.body?.productName?.trim();
    if (!req.file?.buffer || !productName) {
      return res.status(400).send({
        message: "Both product image and productName are required",
      });
    }

    const analysis = await analyzeProductWithGemini({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      productName,
    });

    res.send(analysis);
  } catch (error) {
    console.error("AI analyze error:", error);
    res.status(500).send({
      message: error.message || "Failed to analyze product with AI",
    });
  }
};

/* =====================
   CLEAN BACKGROUND
===================== */
exports.cleanImage = async (req, res) => {
  try {
    let buffer = req.file?.buffer;
    let mimeType = req.file?.mimetype;

    if (!buffer && req.body?.imageUrl) {
      const fetched = await fetchImageAsBuffer(req.body.imageUrl);
      buffer = fetched.buffer;
      mimeType = fetched.mimeType;
    }

    if (!buffer) {
      return res.status(400).send({ message: "Product image is required" });
    }

    const cleaned = await cleanProductBackground({ buffer, mimeType });
    const cleanedImageUrl = await uploadImageBuffer({
      buffer: cleaned.buffer,
      mimeType: cleaned.mimeType,
      filename: "studio-cutout.png",
      req,
    });

    res.send({ cleanedImageUrl });
  } catch (error) {
    console.error("AI clean-image error:", error);
    res.status(500).send({
      message: error.message || "Failed to clean product background",
    });
  }
};

/* =====================
   EXTRACT PRODUCT FROM EXTERNAL WEBSITE URL
===================== */
exports.extractProductFromUrl = async (req, res) => {
  try {
    const { productUrl, autoClean = false } = req.body || {};
    if (!productUrl?.trim()) {
      return res.status(400).send({ message: "Product URL is required" });
    }

    const pageContext = await fetchProductPageContext(productUrl.trim());
    const extracted = await extractProductFromPageWithGemini(pageContext);

    // Collect unique URLs across gallery images and color variant images
    const allSourceUrls = [
      ...new Set([
        ...extracted.selectedImageUrls,
        ...extracted.colorVariants.map((c) => c.imageUrl).filter(Boolean),
      ]),
    ].slice(0, 8);

    // Download and re-host once per unique URL so hotlink blocks never break storefront rendering
    const urlMap = new Map();
    const imageDownloads = await Promise.allSettled(
      allSourceUrls.map(async (url, idx) => {
        const fetched = await fetchImageAsBuffer(url, pageContext.sourceUrl);
        let finalBuffer = fetched.buffer;
        let finalMime = fetched.mimeType;

        if (idx === 0 && autoClean) {
          try {
            const cleaned = await cleanProductBackground({
              buffer: fetched.buffer,
              mimeType: fetched.mimeType,
            });
            finalBuffer = cleaned.buffer;
            finalMime = cleaned.mimeType;
          } catch (cleanErr) {
            console.warn("URL primary autoClean fallback:", cleanErr.message);
          }
        }

        const hostedUrl = await uploadImageBuffer({
          buffer: finalBuffer,
          mimeType: finalMime,
          filename: `url-import-${idx + 1}.png`,
          req,
        });
        urlMap.set(url, hostedUrl);
        return hostedUrl;
      })
    );

    const hostedImages = imageDownloads
      .filter((r) => r.status === "fulfilled" && r.value)
      .map((r) => r.value);

    const hostedColorVariants = extracted.colorVariants.map((c, idx) => ({
      name: c.name,
      hex: c.hex,
      imageUrl:
        (c.imageUrl && urlMap.get(c.imageUrl)) ||
        hostedImages[idx % Math.max(1, hostedImages.length)] ||
        "",
    }));

    res.send({
      name: extracted.name,
      description: extracted.description,
      category: extracted.category,
      productType: extracted.productType,
      priceBDT: extracted.priceBDT,
      currencyDetected: extracted.currencyDetected,
      keyFeatures: extracted.keyFeatures,
      colors: extracted.colors,
      colorVariants: hostedColorVariants,
      sizes: extracted.sizes,
      images: hostedImages,
      sourceUrl: pageContext.sourceUrl,
    });
  } catch (error) {
    console.error("AI extract-url error:", error);
    res.status(500).send({
      message: error.message || "Failed to extract product from URL",
    });
  }
};
