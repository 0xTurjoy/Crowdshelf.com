const dns = require("dns").promises;
const net = require("net");

const isPrivateOrLocalIp = (ip) => {
  if (!ip) return true;
  const normalized = ip.replace(/^::ffff:/i, "");
  if (net.isIPv4(normalized)) {
    const [a, b] = normalized.split(".").map(Number);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return false;
  }
  if (net.isIPv6(normalized)) {
    const lower = normalized.toLowerCase();
    return (
      lower === "::1" ||
      lower === "::" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80")
    );
  }
  return true;
};

const assertSafePublicUrl = async (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Please enter a valid http/https product URL");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http:// and https:// URLs are supported");
  }

  const host = parsed.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error("Local or private network URLs are not allowed");
  }

  if (net.isIP(host)) {
    if (isPrivateOrLocalIp(host)) {
      throw new Error("Private IP addresses are not allowed");
    }
    return parsed.href;
  }

  const records = await dns.lookup(host, { all: true });
  if (!records.length || records.some((r) => isPrivateOrLocalIp(r.address))) {
    throw new Error("Target host resolves to a restricted network address");
  }

  return parsed.href;
};

const decodeHtmlEntities = (str = "") =>
  str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .trim();

const resolveAbsoluteUrl = (candidate, baseUrl) => {
  if (!candidate || typeof candidate !== "string") return "";
  const cleaned = decodeHtmlEntities(candidate.trim());
  if (!cleaned || cleaned.startsWith("data:") || cleaned.startsWith("javascript:")) {
    return "";
  }
  try {
    const abs = new URL(cleaned, baseUrl);
    if (!["http:", "https:"].includes(abs.protocol)) return "";
    return abs.href;
  } catch {
    return "";
  }
};

const isLikelyProductImageUrl = (url = "") => {
  const lower = url.toLowerCase();
  if (!lower) return false;
  if (
    /\.(svg|ico)(\?|$)/i.test(lower) ||
    /(favicon|sprite|spacer|pixel|tracking|badge|payment|visa|mastercard|bkash|nagad|sslcommerz|logo|icon|avatar|placeholder|1x1)/i.test(
      lower
    )
  ) {
    return false;
  }
  return true;
};

const extractJsonLdProducts = (html) => {
  const results = [];
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;

  const collectProducts = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      node.forEach(collectProducts);
      return;
    }
    const typeVal = node["@type"];
    const types = Array.isArray(typeVal) ? typeVal : [typeVal];
    if (types.some((t) => typeof t === "string" && t.toLowerCase().includes("product"))) {
      results.push(node);
    }
    if (Array.isArray(node["@graph"])) {
      collectProducts(node["@graph"]);
    }
  };

  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      collectProducts(parsed);
    } catch {
      // Ignore malformed third-party JSON-LD blocks
    }
  }

  return results;
};

const extractMetaTags = (html) => {
  const meta = {};
  const tagRegex = /<meta\s+([^>]+)>/gi;
  let match;

  while ((match = tagRegex.exec(html)) !== null) {
    const attrs = match[1];
    const keyMatch = attrs.match(/(?:property|name)=["']([^"']+)["']/i);
    const contentMatch = attrs.match(/content=["']([^"']*)["']/i);
    if (keyMatch && contentMatch) {
      meta[keyMatch[1].toLowerCase()] = decodeHtmlEntities(contentMatch[1]);
    }
  }
  return meta;
};

const extractImageCandidates = (html, baseUrl, jsonLdProducts, meta) => {
  const seen = new Map();
  const candidates = [];

  const pushUrl = (raw, hint = "") => {
    const abs = resolveAbsoluteUrl(raw, baseUrl);
    if (!abs || !isLikelyProductImageUrl(abs)) return;
    const cleanHint = decodeHtmlEntities(String(hint || "").trim()).slice(0, 120);
    if (seen.has(abs)) {
      const existing = seen.get(abs);
      if (!existing.hint && cleanHint) existing.hint = cleanHint;
      return;
    }
    const entry = { url: abs, hint: cleanHint };
    seen.set(abs, entry);
    candidates.push(entry);
  };

  // 1. Prioritize structured Product JSON-LD images (and variant color info if present)
  for (const prod of jsonLdProducts) {
    const prodColor = typeof prod.color === "string" ? prod.color : "";
    const imgs = Array.isArray(prod.image) ? prod.image : [prod.image];
    imgs.forEach((item) => {
      if (typeof item === "string") pushUrl(item, prodColor || prod.name || "");
      else if (item?.url) pushUrl(item.url, item.caption || prodColor || prod.name || "");
      else if (item?.contentUrl) pushUrl(item.contentUrl, prodColor || prod.name || "");
    });

    if (Array.isArray(prod.hasVariant)) {
      prod.hasVariant.forEach((variant) => {
        const vColor = variant?.color || variant?.name || "";
        const vImgs = Array.isArray(variant?.image) ? variant.image : [variant?.image];
        vImgs.forEach((vi) => {
          if (typeof vi === "string") pushUrl(vi, vColor);
          else if (vi?.url) pushUrl(vi.url, vColor);
        });
      });
    }
  }

  // 2. OpenGraph / Twitter image meta
  pushUrl(meta["og:image:secure_url"], meta["og:title"] || "");
  pushUrl(meta["og:image"], meta["og:title"] || "");
  pushUrl(meta["twitter:image"], meta["twitter:title"] || "");

  // 3. Page <img> tags (src, data-src, data-original, srcset) with alt/title hints
  const imgTagRegex = /<img\s+([^>]+)>/gi;
  let imgMatch;
  while ((imgMatch = imgTagRegex.exec(html)) !== null && candidates.length < 36) {
    const attrs = imgMatch[1];
    const altHint =
      attrs.match(/\balt=["']([^"']*)["']/i)?.[1] ||
      attrs.match(/\btitle=["']([^"']*)["']/i)?.[1] ||
      attrs.match(/\bdata-color=["']([^"']*)["']/i)?.[1] ||
      "";

    const srcAttrs = [
      attrs.match(/\bdata-large_image=["']([^"']+)["']/i)?.[1],
      attrs.match(/\bdata-zoom-image=["']([^"']+)["']/i)?.[1],
      attrs.match(/\bdata-original=["']([^"']+)["']/i)?.[1],
      attrs.match(/\bdata-src=["']([^"']+)["']/i)?.[1],
      attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1],
    ];
    srcAttrs.forEach((s) => pushUrl(s, altHint));

    const srcset = attrs.match(/\b(?:srcset|data-srcset)=["']([^"']+)["']/i)?.[1];
    if (srcset) {
      const parts = srcset.split(",").map((p) => p.trim().split(/\s+/)[0]).filter(Boolean);
      if (parts.length > 0) {
        pushUrl(parts[parts.length - 1], altHint);
      }
    }
  }

  return candidates.slice(0, 24);
};

const extractVariantContext = (html) => {
  const chunks = [];

  // 1. Capture inline JSON scripts containing product variant/color mappings (Shopify, Next.js, WooCommerce)
  const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
  let scriptMatch;
  while ((scriptMatch = scriptRegex.exec(html)) !== null && chunks.length < 4) {
    const body = scriptMatch[1].trim();
    if (
      body.length > 30 &&
      body.length < 50000 &&
      /(?:"variants"|data-product_variations|"featured_image"|"color"|"swatch")/i.test(body)
    ) {
      chunks.push(body.replace(/\s+/g, " ").slice(0, 2500));
    }
  }

  // 2. Capture data-product_variations or swatch/color attributes from HTML
  const attrMatches = html.match(
    /(?:data-product_variations|data-color|data-swatch|data-value|aria-label)=["'][^"']{2,400}["']/gi
  );
  if (attrMatches?.length) {
    chunks.push(
      [...new Set(attrMatches)].slice(0, 25).map(decodeHtmlEntities).join(" | ")
    );
  }

  return chunks.join("\n").slice(0, 5000);
};

const extractReadableText = (html) => {
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");

  return {
    pageTitle: decodeHtmlEntities(title),
    textSnippet: decodeHtmlEntities(stripped).slice(0, 12000),
  };
};

/**
 * Fetch a remote product webpage and extract JSON-LD, meta tags, candidate images, and readable text.
 */
const fetchProductPageContext = async (rawUrl) => {
  const safeUrl = await assertSafePublicUrl(rawUrl);

  const response = await fetch(safeUrl, {
    method: "GET",
    redirect: "follow",
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    signal: AbortSignal.timeout(18000),
  });

  if (response.status === 403 || response.status === 429 || response.status === 503) {
    throw new Error(
      `Website blocked automated access (HTTP ${response.status}). Please upload 1 product photo instead.`
    );
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch webpage (HTTP ${response.status})`);
  }

  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
    throw new Error("URL did not return an HTML product page");
  }

  const finalUrl = response.url || safeUrl;
  await assertSafePublicUrl(finalUrl);

  const html = await response.text();
  if (/cf-turnstile|g-recaptcha|hcaptcha|verify you are human/i.test(html.slice(0, 20000))) {
    throw new Error(
      "This website is protected by a CAPTCHA/anti-bot check. Please upload 1 product photo instead."
    );
  }

  const jsonLdProducts = extractJsonLdProducts(html);
  const meta = extractMetaTags(html);
  const imageCandidates = extractImageCandidates(html, finalUrl, jsonLdProducts, meta);
  const variantContext = extractVariantContext(html);
  const { pageTitle, textSnippet } = extractReadableText(html);

  return {
    sourceUrl: finalUrl,
    pageTitle,
    meta,
    jsonLdProducts,
    imageCandidates,
    variantContext,
    textSnippet,
  };
};

module.exports = {
  fetchProductPageContext,
};
