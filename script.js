const imageInput = document.getElementById("imageInput");
const sampleSelect = document.getElementById("sampleSelect");
const previewCanvas = document.getElementById("previewCanvas");
const previewHint = document.getElementById("previewHint");
const resultBadge = document.getElementById("resultBadge");
const denominationEl = document.getElementById("denomination");
const confidenceEl = document.getElementById("confidence");
const triggerTextEl = document.getElementById("triggerText");
const imageSizeEl = document.getElementById("imageSize");
const explanationEl = document.getElementById("explanation");

const canvasContext = previewCanvas.getContext("2d");

const noteProfiles = [
  {
    label: "Rs. 10",
    hueCenter: 225,
    hueSpread: 35,
    saturationMin: 0.25,
    brightnessMin: 0.18,
    brightnessMax: 0.72,
    ratioRange: [1.55, 2.05],
    description: "Blue-toned banknote profile with strong saturation.",
  },
  {
    label: "Rs. 20",
    hueCenter: 125,
    hueSpread: 35,
    saturationMin: 0.2,
    brightnessMin: 0.16,
    brightnessMax: 0.72,
    ratioRange: [1.55, 2.05],
    description: "Green-toned banknote profile with moderate contrast.",
  },
  {
    label: "Rs. 50",
    hueCenter: 5,
    hueSpread: 35,
    saturationMin: 0.24,
    brightnessMin: 0.16,
    brightnessMax: 0.72,
    ratioRange: [1.55, 2.05],
    description: "Red-toned banknote profile with strong contrast.",
  },
  {
    label: "Rs. 100",
    hueCenter: 205,
    hueSpread: 35,
    saturationMin: 0.22,
    brightnessMin: 0.18,
    brightnessMax: 0.76,
    ratioRange: [1.55, 2.05],
    description: "Deep blue-toned profile with a slightly cooler palette.",
  },
  {
    label: "Rs. 200",
    hueCenter: 45,
    hueSpread: 35,
    saturationMin: 0.22,
    brightnessMin: 0.2,
    brightnessMax: 0.8,
    ratioRange: [1.55, 2.05],
    description: "Warm yellow-toned profile with high brightness.",
  },
  {
    label: "Rs. 500",
    hueCenter: 285,
    hueSpread: 35,
    saturationMin: 0.18,
    brightnessMin: 0.18,
    brightnessMax: 0.75,
    ratioRange: [1.55, 2.05],
    description: "Violet-toned profile with neutral highlights.",
  },
  {
    label: "Rs. 2000",
    hueCenter: 340,
    hueSpread: 35,
    saturationMin: 0.16,
    brightnessMin: 0.2,
    brightnessMax: 0.78,
    ratioRange: [1.55, 2.05],
    description:
      "Bright magenta-toned profile for the newer high-denomination note.",
  },
];

function initialize() {
  imageInput.addEventListener("change", handleUpload);
  sampleSelect.addEventListener("change", handleSampleSelection);

  previewCanvas.width = 480;
  previewCanvas.height = 320;
  clearCanvas();
}

function handleUpload(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => loadImage(reader.result);
  reader.readAsDataURL(file);
}

function handleSampleSelection(event) {
  const value = event.target.value;
  if (!value) {
    return;
  }

  const denomination = `Rs. ${value}`;
  const sampleImage = createSampleNote(denomination);
  loadImage(sampleImage);
}

function clearCanvas() {
  canvasContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  canvasContext.fillStyle = "#0b1625";
  canvasContext.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
  canvasContext.fillStyle = "#7c9dff";
  canvasContext.font = "600 18px Inter, sans-serif";
  canvasContext.fillText("Upload or choose a sample note", 36, 60);
}

function createSampleNote(denomination) {
  const colorMap = {
    "Rs. 10": "#4a79ff",
    "Rs. 20": "#31c471",
    "Rs. 50": "#ff5d5d",
    "Rs. 100": "#2f5edb",
    "Rs. 200": "#f7c948",
    "Rs. 500": "#8f70ff",
    "Rs. 2000": "#ff4fa3",
  };

  const fill = colorMap[denomination] || "#7c9dff";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700" viewBox="0 0 1200 700">
      <rect width="1200" height="700" rx="40" fill="#f8fafc" />
      <rect x="70" y="70" width="1060" height="560" rx="28" fill="${fill}" />
      <rect x="110" y="110" width="980" height="480" rx="24" fill="#ffffff" opacity="0.18" />
      <text x="600" y="340" text-anchor="middle" font-family="Arial, sans-serif" font-size="140" font-weight="700" fill="#ffffff">${denomination}</text>
      <text x="600" y="430" text-anchor="middle" font-family="Arial, sans-serif" font-size="58" font-weight="600" fill="#ffffff" opacity="0.85">Sample note</text>
      <circle cx="930" cy="200" r="70" fill="#ffffff" opacity="0.2" />
    </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadImage(source) {
  const img = new Image();
  img.onload = () => {
    renderImage(img);
    analyzeImage(img);
  };
  img.src = source;
}

function renderImage(image) {
  const scale = Math.min(1, Math.min(480 / image.width, 320 / image.height));
  const width = image.width * scale;
  const height = image.height * scale;

  const offsetX = (previewCanvas.width - width) / 2;
  const offsetY = (previewCanvas.height - height) / 2;

  canvasContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  canvasContext.fillStyle = "#0b1625";
  canvasContext.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
  canvasContext.drawImage(image, offsetX, offsetY, width, height);
  previewHint.textContent = "Image preview loaded.";
}

function analyzeImage(image) {
  const tempCanvas = document.createElement("canvas");
  const tempContext = tempCanvas.getContext("2d", { willReadFrequently: true });
  tempCanvas.width = image.width;
  tempCanvas.height = image.height;
  tempContext.drawImage(image, 0, 0, image.width, image.height);

  const { data } = tempContext.getImageData(0, 0, image.width, image.height);
  const step = Math.max(
    1,
    Math.floor(Math.sqrt((image.width * image.height) / 2200)),
  );

  let saturationTotal = 0;
  let brightnessTotal = 0;
  let foregroundPixels = 0;
  let edgeCount = 0;
  let contrastCount = 0;
  let sampleCount = 0;
  const hueBins = Array.from({ length: 12 }, () => 0);
  let minBrightness = 1;
  let maxBrightness = 0;

  const getPixel = (x, y) => {
    const index = (y * image.width + x) * 4;
    return {
      r: data[index] / 255,
      g: data[index + 1] / 255,
      b: data[index + 2] / 255,
      a: data[index + 3] / 255,
    };
  };

  for (let y = 0; y < image.height; y += step) {
    for (let x = 0; x < image.width; x += step) {
      sampleCount += 1;
      const pixel = getPixel(x, y);
      if (pixel.a < 0.2) {
        continue;
      }

      const { h, s, v } = rgbToHsv(pixel.r, pixel.g, pixel.b);
      const isBackgroundLike = v > 0.94 || (s < 0.06 && v > 0.9);
      if (isBackgroundLike) {
        continue;
      }

      foregroundPixels += 1;
      saturationTotal += s;
      brightnessTotal += v;
      minBrightness = Math.min(minBrightness, v);
      maxBrightness = Math.max(maxBrightness, v);

      const bucket = Math.round(h / 30) % 12;
      hueBins[bucket] += 1;

      const rightPixel = x + step < image.width ? getPixel(x + step, y) : null;
      if (rightPixel) {
        const currentGray = 0.299 * pixel.r + 0.587 * pixel.g + 0.114 * pixel.b;
        const nextGray =
          0.299 * rightPixel.r + 0.587 * rightPixel.g + 0.114 * rightPixel.b;
        if (Math.abs(currentGray - nextGray) > 0.14) {
          edgeCount += 1;
        }
      }

      const downPixel = y + step < image.height ? getPixel(x, y + step) : null;
      if (downPixel) {
        const currentGray = 0.299 * pixel.r + 0.587 * pixel.g + 0.114 * pixel.b;
        const nextGray =
          0.299 * downPixel.r + 0.587 * downPixel.g + 0.114 * downPixel.b;
        if (Math.abs(currentGray - nextGray) > 0.14) {
          contrastCount += 1;
        }
      }
    }
  }

  const avgSaturation = foregroundPixels
    ? saturationTotal / foregroundPixels
    : 0;
  const avgBrightness = foregroundPixels
    ? brightnessTotal / foregroundPixels
    : 0;
  const brightnessSpread = maxBrightness - minBrightness;
  const dominantBucket = hueBins.indexOf(Math.max(...hueBins));
  const dominantHue = (dominantBucket * 30 + 15) % 360;
  const dominantHueWeight = foregroundPixels
    ? Math.max(...hueBins) / foregroundPixels
    : 0;
  const aspectRatio = image.width / image.height;
  const edgeDensity = sampleCount ? edgeCount / sampleCount : 0;
  const contrastDensity = sampleCount ? contrastCount / sampleCount : 0;
  const foregroundRatio = sampleCount ? foregroundPixels / sampleCount : 0;

  const isNoteLike =
    aspectRatio >= 1.35 &&
    aspectRatio <= 2.35 &&
    foregroundRatio > 0.14 &&
    edgeDensity > 0.02 &&
    contrastDensity > 0.01;

  const bestMatch = noteProfiles
    .map((profile) => {
      const hueDistance = Math.abs(dominantHue - profile.hueCenter);
      const huePenalty =
        Math.min(hueDistance, 360 - hueDistance) / profile.hueSpread;
      const saturationPenalty = avgSaturation < profile.saturationMin ? 1.4 : 0;
      const brightnessPenalty =
        avgBrightness < profile.brightnessMin ||
        avgBrightness > profile.brightnessMax
          ? 1
          : 0;
      const ratioPenalty =
        aspectRatio < profile.ratioRange[0] ||
        aspectRatio > profile.ratioRange[1]
          ? 0.8
          : 0;
      const edgePenalty = edgeDensity < 0.02 ? 0.5 : 0;
      const contrastPenalty = contrastDensity < 0.008 ? 0.4 : 0;
      const score = Math.max(
        0,
        100 -
          (huePenalty * 58 +
            saturationPenalty * 26 +
            brightnessPenalty * 18 +
            ratioPenalty * 16 +
            edgePenalty * 14 +
            contrastPenalty * 12),
      );
      return { ...profile, score };
    })
    .sort((a, b) => b.score - a.score)[0];

  const hasStrongDominantColor =
    dominantHueWeight > 0.08 && brightnessSpread > 0.12;
  const isGenuine =
    isNoteLike &&
    bestMatch.score >= 72 &&
    avgSaturation > 0.14 &&
    avgBrightness > 0.16 &&
    hasStrongDominantColor;

  if (isGenuine) {
    resultBadge.className = "result-badge success";
    resultBadge.textContent = "Likely genuine note";
    denominationEl.textContent = bestMatch.label;
    confidenceEl.textContent = `${Math.round(bestMatch.score)}%`;
    triggerTextEl.textContent = bestMatch.description;
    explanationEl.textContent = `The uploaded image shows note-like structure, strong edge detail, and the ${bestMatch.label} color profile. This is an offline heuristic classifier rather than a certified anti-counterfeit system.`;
  } else {
    resultBadge.className = "result-badge reject";
    resultBadge.textContent = "Rejected as fake or unknown";
    denominationEl.textContent = "Not recognized";
    confidenceEl.textContent = "Low";
    triggerTextEl.textContent = "No strong note match";
    explanationEl.textContent =
      "The image does not show sufficient note-like structure, edge detail, or color balance to be accepted as a genuine note.";
  }

  imageSizeEl.textContent = `${image.width} × ${image.height}`;
}

function rgbToHsv(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = max === 0 ? 0 : delta / max;
  const v = max;

  if (delta !== 0) {
    if (max === r) {
      h = 60 * (((g - b) / delta) % 6);
    } else if (max === g) {
      h = 60 * ((b - r) / delta + 2);
    } else {
      h = 60 * ((r - g) / delta + 4);
    }
  }

  if (h < 0) {
    h += 360;
  }

  return { h, s, v };
}

initialize();
