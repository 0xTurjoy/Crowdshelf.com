const path = require("path");
const { pathToFileURL } = require("url");
const { createRequire } = require("module");

const getStudioTools = async () => {
  try {
    const imglyPkg = path.resolve(
      __dirname,
      "..",
      "node_modules",
      "@imgly",
      "background-removal-node",
      "package.json"
    );
    const reqFromImgly = createRequire(imglyPkg);
    const sharp = reqFromImgly("sharp");
    const publicPath = pathToFileURL(
      path.resolve(
        __dirname,
        "..",
        "node_modules",
        "@imgly",
        "background-removal-node",
        "dist"
      ) + path.sep
    ).href;
    const mod = await import("@imgly/background-removal-node");
    return { sharp, removeBackground: mod.removeBackground, publicPath };
  } catch (error) {
    throw new Error(
      `Local background-removal studio unavailable on this server (${error.message})`
    );
  }
};

const createContactShadowSvg = (width = 520, height = 56) =>
  Buffer.from(
    `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgb(0,0,0)" stop-opacity="0.18" />
          <stop offset="65%" stop-color="rgb(0,0,0)" stop-opacity="0.06" />
          <stop offset="100%" stop-color="rgb(0,0,0)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="${width / 2}" cy="${height / 2}" rx="${width / 2}" ry="${height / 2}" fill="url(#shadow)" />
    </svg>`
  );

const composeOnWhiteStudio = async (foregroundPng, sharp) => {
  const meta = await sharp(foregroundPng).metadata();
  const fgWidth = meta.width || 600;
  const fgHeight = meta.height || 600;
  const canvasSize = 900;

  const left = Math.round((canvasSize - fgWidth) / 2);
  const top = Math.round((canvasSize - fgHeight) / 2) - 10;

  const shadowWidth = Math.min(720, Math.max(240, Math.round(fgWidth * 0.78)));
  const shadowHeight = Math.max(36, Math.round(shadowWidth * 0.11));
  const shadowTop = Math.min(
    canvasSize - shadowHeight - 16,
    top + fgHeight - Math.round(shadowHeight * 0.45)
  );
  const shadowLeft = Math.round((canvasSize - shadowWidth) / 2);

  const output = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([
      {
        input: createContactShadowSvg(shadowWidth, shadowHeight),
        top: Math.max(0, shadowTop),
        left: Math.max(0, shadowLeft),
      },
      {
        input: foregroundPng,
        top: Math.max(0, top),
        left: Math.max(0, left),
      },
    ])
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png({ compressionLevel: 8 })
    .toBuffer();

  return {
    buffer: output,
    mimeType: "image/png",
  };
};

/**
 * Free local background cleanup using @imgly/background-removal-node + sharp.
 */
const localCleanBackground = async ({ buffer, mimeType = "image/png" }) => {
  const { sharp, removeBackground, publicPath } = await getStudioTools();
  const blob = await removeBackground(new Blob([buffer], { type: mimeType }), {
    publicPath,
  });

  const rawCutout = Buffer.from(await blob.arrayBuffer());

  let trimmed;
  try {
    trimmed = await sharp(rawCutout)
      .trim()
      .resize(720, 720, { fit: "inside", withoutEnlargement: false })
      .png()
      .toBuffer();
  } catch {
    trimmed = await sharp(rawCutout)
      .resize(720, 720, { fit: "inside", withoutEnlargement: false })
      .png()
      .toBuffer();
  }

  return composeOnWhiteStudio(trimmed, sharp);
};

module.exports = {
  localCleanBackground,
};
