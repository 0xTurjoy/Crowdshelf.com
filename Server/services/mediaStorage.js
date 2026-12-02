const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const AI_IMAGES_DIR = path.join(UPLOADS_ROOT, "ai-images");

const ensureDir = async (dirPath) => {
  await fs.promises.mkdir(dirPath, { recursive: true });
};

const getServerBaseUrl = (req) => {
  if (process.env.SERVER_URL) {
    return process.env.SERVER_URL.replace(/\/+$/, "");
  }
  if (req) {
    return `${req.protocol}://${req.get("host")}`;
  }
  const port = process.env.PORT || 5000;
  return `http://localhost:${port}`;
};

const extensionFromMime = (mimeType = "") => {
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("webp")) return "webp";
  if (mimeType.includes("gif")) return "gif";
  return "jpg";
};

/**
 * Upload an image buffer using the project's ImgBB storage pipeline when
 * IMGBB_API_KEY is configured, falling back to Server/uploads/ai-images/.
 */
const uploadImageBuffer = async ({
  buffer,
  mimeType = "image/png",
  filename,
  req,
}) => {
  const imgbbKey = process.env.IMGBB_API_KEY;
  const safeName =
    filename || `ai-${crypto.randomUUID()}.${extensionFromMime(mimeType)}`;

  if (imgbbKey) {
    try {
      const formData = new FormData();
      formData.append("image", new Blob([buffer], { type: mimeType }), safeName);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (response.ok) {
        const data = await response.json();
        const url =
          data?.data?.image?.url ||
          data?.data?.url ||
          data?.data?.display_url;
        if (url) return url;
      } else {
        const errText = await response.text().catch(() => "");
        console.warn("ImgBB upload failed, using local fallback:", errText);
      }
    } catch (error) {
      console.warn("ImgBB upload error, using local fallback:", error.message);
    }
  }

  await ensureDir(AI_IMAGES_DIR);
  const diskName = `${crypto.randomUUID()}-${safeName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  await fs.promises.writeFile(path.join(AI_IMAGES_DIR, diskName), buffer);

  return `${getServerBaseUrl(req)}/uploads/ai-images/${diskName}`;
};

/**
 * Resolve an external URL, local /uploads URL, or data URI into { buffer, mimeType }.
 */
const fetchImageAsBuffer = async (imageUrl, refererUrl = "") => {
  if (!imageUrl || typeof imageUrl !== "string") {
    throw new Error("Invalid image URL");
  }

  if (imageUrl.startsWith("data:")) {
    const match = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
    if (!match) throw new Error("Invalid data URI");
    return {
      mimeType: match[1],
      buffer: Buffer.from(match[2], "base64"),
    };
  }

  const uploadsMarker = "/uploads/";
  const markerIdx = imageUrl.indexOf(uploadsMarker);
  if (
    markerIdx !== -1 &&
    (imageUrl.includes("localhost") ||
      imageUrl.includes("127.0.0.1") ||
      imageUrl.startsWith("/uploads/"))
  ) {
    const relativePart = imageUrl.slice(markerIdx + uploadsMarker.length);
    const localPath = path.resolve(UPLOADS_ROOT, relativePart);
    if (localPath.startsWith(path.resolve(UPLOADS_ROOT)) && fs.existsSync(localPath)) {
      const buffer = await fs.promises.readFile(localPath);
      const ext = path.extname(localPath).toLowerCase();
      const mimeType =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
      return { buffer, mimeType };
    }
  }

  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
  };
  if (refererUrl) {
    headers.Referer = refererUrl;
  }

  const response = await fetch(imageUrl, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch image (${response.status})`);
  }

  const contentType = (response.headers.get("content-type") || "image/png")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (!contentType.startsWith("image/") || contentType.includes("svg")) {
    throw new Error(`Unsupported image content type: ${contentType}`);
  }

  const arrayBuf = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuf);
  if (buffer.length < 1500) {
    throw new Error("Image too small to be a product photo");
  }

  return {
    buffer,
    mimeType: contentType,
  };
};

module.exports = {
  UPLOADS_ROOT,
  uploadImageBuffer,
  fetchImageAsBuffer,
};
