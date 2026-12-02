const { localCleanBackground } = require("./localImageStudio");

const VALID_CATEGORIES = [
  "Electronics",
  "Fashion & Clothing",
  "Home & Kitchen",
  "Grocery & Daily Needs",
  "Beauty & Personal Care",
  "Health & Pharmacy",
  "Sports & Fitness",
  "Toys & Baby Products",
  "Books & Stationery",
  "Automobile Accessories",
  "Furniture & Home Decor",
];

const VALID_PRODUCT_TYPES = [
  "New Arrivals",
  "Trending Now",
  "Popular Products",
];

const GEMINI_AI_STUDIO_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const GEMINI_VERTEX_EXPRESS_URL = "https://aiplatform.googleapis.com/v1/publishers/google/models";

const getGeminiKey = () => {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error("GEMINI_API_KEY is not configured in Server/.env");
  }
  return key;
};

const getGeminiRequestConfig = (model, apiKey) => {
  const useVertex = process.env.GEMINI_USE_VERTEX === "true";
  const baseUrl = useVertex
    ? GEMINI_VERTEX_EXPRESS_URL
    : GEMINI_AI_STUDIO_URL;

  return {
    url: `${baseUrl}/${encodeURIComponent(model)}:generateContent`,
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
  };
};

const parseGeminiError = (errText, status) => {
  try {
    const parsed = JSON.parse(errText);
    const msg = parsed?.error?.message;
    if (msg) {
      const firstLine = String(msg).split("\n")[0].trim();
      if (status === 429) {
        return "Gemini image quota is 0 on Free Tier (requires AI Studio billing).";
      }
      return `Gemini API (${status}): ${firstLine}`;
    }
  } catch {
    // non-JSON fallback
  }
  return `Gemini API failed (${status})`;
};

/**
 * Shared helper for calling Gemini Structured JSON text/multimodal models.
 */
const callGeminiStructuredJson = async ({ parts, responseSchema }) => {
  const apiKey = getGeminiKey();
  const configuredTextModel = process.env.GEMINI_TEXT_MODEL || "gemini-3.5-flash-lite";
  const textModelCandidates = [
    ...new Set([
      configuredTextModel,
      "gemini-3.5-flash-lite",
      "gemini-flash-latest",
      "gemini-3.5-flash",
    ]),
  ];

  const payload = {
    contents: [{ role: "user", parts }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema,
    },
  };

  let data = null;
  let lastError = null;

  for (const model of textModelCandidates) {
    try {
      const { url, headers } = getGeminiRequestConfig(model, apiKey);
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(45000),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        if (response.status === 404 || response.status === 503) {
          lastError = new Error(parseGeminiError(errText, response.status));
          continue;
        }
        throw new Error(parseGeminiError(errText, response.status));
      }

      data = await response.json();
      break;
    } catch (err) {
      lastError = err;
      const msg = String(err.message || "");
      if (!msg.includes("(404)") && !msg.includes("(503)")) {
        throw err;
      }
    }
  }

  if (!data) {
    throw lastError || new Error("Gemini request failed");
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Gemini returned empty response");
  }

  return JSON.parse(rawText);
};

/**
 * Analyze a raw product image + productName via Gemini Structured JSON Output.
 */
const analyzeProductWithGemini = async ({ buffer, mimeType, productName }) => {
  const prompt = [
    `You are an e-commerce merchandising expert for CrowdShelf in Bangladesh (currency: BDT / ৳).`,
    `Analyze the uploaded product photo and product name "${productName}".`,
    `Return structured JSON matching the schema exactly:`,
    `- name: polished, concise SEO-friendly product title.`,
    `- description: detailed, conversion-focused e-commerce product description (2 short paragraphs highlighting value, materials, and daily use).`,
    `- category: MUST be an exact match from: ${VALID_CATEGORIES.join(", ")}.`,
    `- productType: MUST be an exact match from: ${VALID_PRODUCT_TYPES.join(", ")}.`,
    `- suggestedPriceBDT: realistic retail price in Bangladeshi Taka (number only, no currency symbol).`,
    `- keyFeatures: array of 4 to 5 concise, high-impact bullet feature strings.`,
    `- detectedColor: { name, hex } identifying ONLY the actual primary product color visible in this uploaded photo (do NOT invent unseen extra colors).`,
  ].join("\n");

  const parsed = await callGeminiStructuredJson({
    parts: [
      {
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: buffer.toString("base64"),
        },
      },
      { text: prompt },
    ],
    responseSchema: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        description: { type: "STRING" },
        category: { type: "STRING", enum: VALID_CATEGORIES },
        productType: { type: "STRING", enum: VALID_PRODUCT_TYPES },
        suggestedPriceBDT: { type: "NUMBER" },
        keyFeatures: { type: "ARRAY", items: { type: "STRING" } },
        detectedColor: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            hex: { type: "STRING" },
          },
          required: ["name", "hex"],
        },
      },
      required: [
        "name",
        "description",
        "category",
        "productType",
        "suggestedPriceBDT",
        "keyFeatures",
        "detectedColor",
      ],
    },
  });

  const safeCategory = VALID_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : "Electronics";
  const safeProductType = VALID_PRODUCT_TYPES.includes(parsed.productType)
    ? parsed.productType
    : "New Arrivals";
  const safePrice = Math.max(1, Math.round(Number(parsed.suggestedPriceBDT) || 0));
  const safeFeatures = Array.isArray(parsed.keyFeatures)
    ? parsed.keyFeatures.map((f) => String(f).trim()).filter(Boolean).slice(0, 5)
    : [];

  const detectedColor = parsed.detectedColor?.name
    ? {
        name: String(parsed.detectedColor.name).trim(),
        hex: /^#[0-9A-Fa-f]{6}$/.test(String(parsed.detectedColor.hex || "").trim())
          ? String(parsed.detectedColor.hex).trim().toUpperCase()
          : "#3B593F",
      }
    : null;

  return {
    name: String(parsed.name || productName).trim(),
    description: String(parsed.description || "").trim(),
    category: safeCategory,
    productType: safeProductType,
    suggestedPriceBDT: safePrice,
    keyFeatures: safeFeatures,
    detectedColor,
  };
};

/**
 * Normalize extracted website product metadata & select best product photo URLs using Gemini.
 */
const extractProductFromPageWithGemini = async (pageContext) => {
  const {
    sourceUrl,
    pageTitle,
    meta,
    jsonLdProducts,
    imageCandidates,
    variantContext = "",
    textSnippet,
  } = pageContext;

  const candidateUrls = imageCandidates.map((c) => (typeof c === "string" ? c : c.url));

  const prompt = [
    `You are an e-commerce catalog extraction assistant for CrowdShelf in Bangladesh (currency: BDT / ৳).`,
    `Extract the MAIN product details from the scraped website data below:`,
    `Source URL: ${sourceUrl}`,
    `Page Title: ${pageTitle}`,
    `Meta Tags: ${JSON.stringify(meta)}`,
    `Structured JSON-LD Products: ${JSON.stringify(jsonLdProducts).slice(0, 4000)}`,
    `Variant & Swatch Data: ${variantContext.slice(0, 4000)}`,
    `Candidate Images (url + alt/hint): ${JSON.stringify(imageCandidates)}`,
    `Page Text Excerpt: ${textSnippet.slice(0, 6500)}`,
    ``,
    `Return structured JSON following these rules:`,
    `- name: clean, accurate product title (strip storefront brand suffix if redundant).`,
    `- description: rich, well-formatted e-commerce description (2 concise paragraphs based strictly on the extracted product info).`,
    `- category: MUST match one of: ${VALID_CATEGORIES.join(", ")}.`,
    `- productType: MUST match one of: ${VALID_PRODUCT_TYPES.join(", ")}.`,
    `- priceBDT: numeric price in BDT (৳). If source currency is BDT/Tk/৳, keep the exact numeric price. If USD convert * 120, INR * 1.45, EUR * 130, GBP * 155. If unavailable on page, estimate a realistic BDT market price.`,
    `- currencyDetected: original currency code or symbol found on page (e.g. "BDT", "USD", "INR", or "Unknown").`,
    `- keyFeatures: array of up to 5 concise product feature bullets.`,
    `- colorVariants: array of actual product colors found on the page, each as { name, hex, imageUrl }. Match imageUrl to the exact matching candidate url from Candidate Images (by hint/filename/variant) or "" if no specific photo for that color.`,
    `- sizes: array of sizes explicitly available for this product on the page (max 6; empty array if none listed).`,
    `- selectedImageUrls: pick the 3 to 8 BEST actual product photo URLs strictly from Candidate Images (covering different angles & colors; skip logos, banners, icons, or unrelated products).`,
  ].join("\n");

  const parsed = await callGeminiStructuredJson({
    parts: [{ text: prompt }],
    responseSchema: {
      type: "OBJECT",
      properties: {
        name: { type: "STRING" },
        description: { type: "STRING" },
        category: { type: "STRING", enum: VALID_CATEGORIES },
        productType: { type: "STRING", enum: VALID_PRODUCT_TYPES },
        priceBDT: { type: "NUMBER" },
        currencyDetected: { type: "STRING" },
        keyFeatures: { type: "ARRAY", items: { type: "STRING" } },
        colorVariants: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              name: { type: "STRING" },
              hex: { type: "STRING" },
              imageUrl: { type: "STRING" },
            },
            required: ["name", "hex", "imageUrl"],
          },
        },
        sizes: { type: "ARRAY", items: { type: "STRING" } },
        selectedImageUrls: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: [
        "name",
        "description",
        "category",
        "productType",
        "priceBDT",
        "currencyDetected",
        "keyFeatures",
        "colorVariants",
        "sizes",
        "selectedImageUrls",
      ],
    },
  });

  const safeCategory = VALID_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : "Electronics";
  const safeProductType = VALID_PRODUCT_TYPES.includes(parsed.productType)
    ? parsed.productType
    : "New Arrivals";
  const safePrice = Math.max(1, Math.round(Number(parsed.priceBDT) || 0));

  const candidateSet = new Set(candidateUrls);
  const safeColorVariants = (Array.isArray(parsed.colorVariants) ? parsed.colorVariants : [])
    .filter((c) => c?.name && String(c.name).trim())
    .slice(0, 6)
    .map((c) => ({
      name: String(c.name).trim(),
      hex: /^#[0-9A-Fa-f]{6}$/.test(String(c.hex || "").trim())
        ? String(c.hex).trim().toUpperCase()
        : "#3B593F",
      imageUrl: candidateSet.has(c.imageUrl) ? c.imageUrl : "",
    }));

  const chosenImages = (Array.isArray(parsed.selectedImageUrls) ? parsed.selectedImageUrls : [])
    .filter((u) => typeof u === "string" && candidateSet.has(u));
  const variantImgs = safeColorVariants.map((c) => c.imageUrl).filter(Boolean);
  const fallbackMerged = [...new Set([...chosenImages, ...variantImgs, ...candidateUrls])].slice(
    0,
    8
  );

  return {
    name: String(parsed.name || pageTitle || "Imported Product").trim(),
    description: String(parsed.description || meta["og:description"] || "").trim(),
    category: safeCategory,
    productType: safeProductType,
    priceBDT: safePrice,
    currencyDetected: String(parsed.currencyDetected || "Unknown").trim(),
    keyFeatures: Array.isArray(parsed.keyFeatures)
      ? parsed.keyFeatures.map((f) => String(f).trim()).filter(Boolean).slice(0, 5)
      : [],
    colorVariants: safeColorVariants,
    colors: safeColorVariants.map((c) => c.name),
    sizes: Array.isArray(parsed.sizes)
      ? parsed.sizes.map((s) => String(s).trim()).filter(Boolean).slice(0, 6)
      : [],
    selectedImageUrls: fallbackMerged,
  };
};

/**
 * Call Gemini image model (`gemini-3.1-flash-image` with fallback aliases)
 * and return { buffer, mimeType }.
 */
const callGeminiImageEdit = async ({ buffer, mimeType, prompt }) => {
  const apiKey = getGeminiKey();
  const configuredModel = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
  const candidates = [
    ...new Set([
      configuredModel,
      "gemini-3.1-flash-image",
      "gemini-3.1-flash-image-preview",
      "gemini-2.5-flash-image",
    ]),
  ];

  const payload = {
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: mimeType || "image/jpeg",
              data: buffer.toString("base64"),
            },
          },
          { text: prompt },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
    },
  };

  let lastError = null;

  for (const model of candidates) {
    try {
      const { url, headers } = getGeminiRequestConfig(model, apiKey);
      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(55000),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        if (response.status === 404) {
          lastError = new Error(`Model ${model} unavailable (${response.status})`);
          continue;
        }
        throw new Error(parseGeminiError(errText, response.status));
      }

      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find((p) => p.inlineData?.data);

      if (!imagePart?.inlineData?.data) {
        throw new Error(`Gemini (${model}) did not return image bytes`);
      }

      return {
        buffer: Buffer.from(imagePart.inlineData.data, "base64"),
        mimeType: imagePart.inlineData.mimeType || "image/png",
      };
    } catch (err) {
      lastError = err;
      if (!String(err.message || "").includes("unavailable (404)")) {
        throw err;
      }
    }
  }

  throw lastError || new Error("Gemini image generation failed");
};

const cleanProductBackground = async ({ buffer, mimeType }) => {
  const prompt = [
    "Edit this product photograph into a clean e-commerce studio cutout.",
    "STRICT RULES:",
    "1. Isolate ONLY the main product and completely remove busy backgrounds, hands, fingers, props, clutter, text overlays, and watermarks.",
    "2. Center the isolated product cleanly with balanced padding on a pure solid white (#FFFFFF) studio background.",
    "3. Add only a very soft, realistic natural contact shadow directly beneath the product.",
    "4. Preserve the exact product shape, geometry, textures, printed labels, brand logos, buttons, and fine details without altering the product itself.",
  ].join(" ");

  try {
    return await callGeminiImageEdit({ buffer, mimeType, prompt });
  } catch (err) {
    console.warn("Gemini clean-image unavailable, using local studio cutout:", err.message);
    return localCleanBackground({ buffer, mimeType });
  }
};

module.exports = {
  VALID_CATEGORIES,
  VALID_PRODUCT_TYPES,
  analyzeProductWithGemini,
  extractProductFromPageWithGemini,
  cleanProductBackground,
};
