/**
 * Baggona Panchanga — Procedural High-Res 3D Textures & Geographic Math
 * Used exclusively by SanctuaryPortal3D for the 20-minute live consultation arrival odyssey.
 * Zero external image requests — renders instantaneously on mobile 4G and desktop.
 */

export interface PatrikaCanvasData {
  brandHeader: string;
  sanctuarySub: string;
  patrikaTitle: string;
  devoteeName: string;
  birthMeta: string;
  lagnaLabel: string;
  lagnaValue: string;
  rashiLabel: string;
  rashiValue: string;
  nakshatraLabel: string;
  nakshatraValue: string;
  tithiLabel: string;
  tithiValue: string;
  yogaLabel: string;
  yogaValue: string;
  vaaraLabel: string;
  vaaraValue: string;
  dashaLabel: string;
  dashaValue: string;
  footerBlessing: string;
  footerSeal: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
  isExact: boolean;
}

const KNOWN_CITY_COORDS: Array<{ match: RegExp; lat: number; lng: number }> = [
  { match: /gokarna|ಗೋಕರ್ಣ|गोकर्ण/i, lat: 14.5479, lng: 74.3188 },
  { match: /kumta|ಕುಮಟಾ|कुमटा/i, lat: 14.4285, lng: 74.4184 },
  { match: /karwar|ಕಾರವಾರ|कारवार/i, lat: 14.8136, lng: 74.1292 },
  { match: /udupi|ಉಡುಪಿ|उडुपी/i, lat: 13.3409, lng: 74.7421 },
  { match: /mangaluru|mangalore|ಮಂಗಳೂರು|मंगलुरु/i, lat: 12.9141, lng: 74.856 },
  { match: /bengaluru|bangalore|ಬೆಂಗಳೂರು|बेंगलुरु/i, lat: 12.9716, lng: 77.5946 },
  { match: /mysuru|mysore|ಮೈಸೂರು|मैसूरु/i, lat: 12.2958, lng: 76.6394 },
  { match: /hubballi|hubli|ಹುಬ್ಬಳ್ಳಿ/i, lat: 15.3647, lng: 75.124 },
  { match: /sirsi|ಶಿರಸಿ/i, lat: 14.6196, lng: 74.8442 },
  { match: /mumbai|bombay|ಮುಂಬೈ|मुंबई/i, lat: 19.076, lng: 72.8777 },
  { match: /pune|ಪುಣೆ|पुणे/i, lat: 18.5204, lng: 73.8567 },
  { match: /delhi|new delhi|ದೆಹಲಿ|दिल्ली/i, lat: 28.6139, lng: 77.209 },
  { match: /hyderabad|ಹೈದರಾಬಾದ್|हैदराबाद/i, lat: 17.385, lng: 78.4867 },
  { match: /chennai|madras|ಚೆನ್ನೈ|चेन्नई|சென்னை/i, lat: 13.0827, lng: 80.2707 },
  { match: /kochi|cochin|ಕೊಚ್ಚಿ|കൊച്ചി/i, lat: 9.9312, lng: 76.2673 },
  { match: /thiruvananthapuram|trivandrum|തിരുവനന്തപുരം/i, lat: 8.5241, lng: 76.9366 },
  { match: /kolkata|calcutta|कोलकाता/i, lat: 22.5726, lng: 88.3639 },
  { match: /goa|panaji|ಗೋವಾ|गोवा/i, lat: 15.4909, lng: 73.8278 },
  { match: /kashi|varanasi|काशी|वाराणसी/i, lat: 25.3176, lng: 82.9739 },
  { match: /dubai|ದುಬೈ/i, lat: 25.2048, lng: 55.2708 },
  { match: /london|ಲಂಡನ್/i, lat: 51.5072, lng: -0.1276 },
  { match: /new york|nyc/i, lat: 40.7128, lng: -74.006 },
  { match: /san francisco|bay area/i, lat: 37.7749, lng: -122.4194 },
  { match: /singapore|ಸಿಂಗಾಪುರ/i, lat: 1.3521, lng: 103.8198 },
  { match: /sydney/i, lat: -33.8688, lng: 151.2093 },
  { match: /toronto/i, lat: 43.6532, lng: -79.3832 }
];

export function resolvePlaceCoordinates(
  lat?: number,
  lng?: number,
  place?: string
): Coordinates {
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    !(Math.abs(lat) < 0.001 && Math.abs(lng) < 0.001) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  ) {
    return { lat, lng, isExact: true };
  }
  if (place) {
    for (const entry of KNOWN_CITY_COORDS) {
      if (entry.match.test(place)) {
        return { lat: entry.lat, lng: entry.lng, isExact: true };
      }
    }
  }
  // Sacred default: Sri Kshetra Gokarna
  return { lat: 14.5479, lng: 74.3188, isExact: false };
}

/**
 * Exact spherical projection matching Three.js SphereGeometry UV mapping (flipY = true).
 */
export function latLngToSphereXYZ(
  latDeg: number,
  lngDeg: number,
  radius: number
): { x: number; y: number; z: number } {
  const phi = ((lngDeg + 180) * Math.PI) / 180;
  const theta = ((90 - latDeg) * Math.PI) / 180;
  return {
    x: -radius * Math.cos(phi) * Math.sin(theta),
    y: radius * Math.cos(theta),
    z: radius * Math.sin(phi) * Math.sin(theta)
  };
}

export function formatLatLngShort(lat: number, lng: number): string {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lng).toFixed(2)}°${ew}`;
}

// Lightweight recognizable continent outlines [lng, lat]
const CONTINENT_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 65], [-150, 70], [-125, 70], [-95, 70], [-78, 63], [-60, 52],
    [-68, 44], [-75, 36], [-81, 25], [-85, 29], [-97, 26], [-95, 19],
    [-84, 15], [-78, 9], [-83, 8], [-92, 14], [-105, 20], [-115, 29],
    [-124, 41], [-131, 52], [-150, 60], [-166, 61]
  ],
  // Greenland
  [
    [-44, 60], [-22, 70], [-20, 81], [-50, 82], [-66, 76], [-52, 66]
  ],
  // South America
  [
    [-78, 9], [-62, 10], [-50, 0], [-35, -8], [-39, -22], [-53, -34],
    [-65, -45], [-68, -55], [-74, -51], [-72, -35], [-71, -18], [-81, -5]
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [5, 53], [9, 57], [5, 62],
    [18, 69], [30, 70], [42, 67], [58, 68], [54, 52], [40, 44], [29, 41],
    [23, 37], [16, 40], [12, 45], [5, 43], [-2, 36]
  ],
  // Africa
  [
    [-17, 15], [-16, 28], [-6, 36], [10, 37], [25, 32], [33, 31],
    [43, 12], [51, 11], [41, -3], [40, -15], [33, -26], [25, -34],
    [18, -34], [12, -16], [9, 4], [1, 5], [-12, 6]
  ],
  // Madagascar
  [[44, -25], [47, -25], [50, -13], [46, -15]],
  // Asia + India (detailed peninsula!)
  [
    [28, 41], [40, 43], [52, 50], [58, 68], [85, 73], [125, 72],
    [168, 66], [162, 58], [142, 54], [135, 42], [129, 35], [122, 31],
    [120, 22], [108, 21], [109, 12], [104, 1], [100, 13], [97, 17],
    [92, 22], [88, 22], [84, 19], [80, 13], [77.5, 8], [74.5, 13.5],
    [72.6, 20.5], [69, 23], [67, 25], [61, 25], [56, 27], [59, 22],
    [52, 16], [44, 13], [35, 29], [36, 36]
  ],
  // Sri Lanka
  [[79.7, 9.6], [81.8, 7.6], [80.5, 5.9], [79.8, 7.5]],
  // Japan
  [[130, 31], [136, 34], [141, 38], [145, 44], [140, 43], [135, 36]],
  // Indonesia / Sumatra / Java / Borneo
  [[95, 5], [105, -6], [116, -8], [115, -5], [104, -3], [99, 2]],
  [[109, 1], [118, 6], [119, -2], [111, -3]],
  // Australia
  [
    [114, -22], [123, -17], [136, -12], [143, -11], [153, -27],
    [149, -37], [136, -34], [122, -34], [114, -31]
  ],
  // New Zealand
  [[167, -46], [174, -41], [178, -37], [173, -35], [169, -43]]
];

function drawPolygonOnEquirect(
  ctx: CanvasRenderingContext2D,
  poly: Array<[number, number]>,
  w: number,
  h: number
): void {
  if (poly.length === 0) return;
  ctx.beginPath();
  poly.forEach(([lng, lat], idx) => {
    const x = ((lng + 180) / 360) * w;
    const y = ((90 - lat) / 180) * h;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

export function createEarthCanvas(): HTMLCanvasElement {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Deep luminous sapphire ocean gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, "#19406E");
  oceanGrad.addColorStop(0.22, "#124F8C");
  oceanGrad.addColorStop(0.5, "#0E62A5");
  oceanGrad.addColorStop(0.78, "#124F8C");
  oceanGrad.addColorStop(1, "#19406E");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle celestial lat/lng graticule lines for Vedic chart feel
  ctx.strokeStyle = "rgba(247, 217, 130, 0.12)";
  ctx.lineWidth = 1;
  for (let lng = -150; lng <= 180; lng += 30) {
    const x = ((lng + 180) / 360) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Coastal shelf glow around continents
  ctx.save();
  ctx.shadowColor = "rgba(86, 189, 227, 0.55)";
  ctx.shadowBlur = 14;
  for (const poly of CONTINENT_POLYGONS) {
    drawPolygonOnEquirect(ctx, poly, w, h);
    ctx.fillStyle = "#3E8458";
    ctx.fill();
  }
  ctx.restore();

  // Warm land shading (emerald plains + golden arid belt + sunlit rim)
  for (const poly of CONTINENT_POLYGONS) {
    drawPolygonOnEquirect(ctx, poly, w, h);
    const landGrad = ctx.createLinearGradient(0, 0, 0, h);
    landGrad.addColorStop(0, "#B8CFA9");
    landGrad.addColorStop(0.24, "#5E965D");
    landGrad.addColorStop(0.39, "#C6AD6E");
    landGrad.addColorStop(0.55, "#4E8D54");
    landGrad.addColorStop(0.75, "#A59E6A");
    landGrad.addColorStop(1, "#DCE6E0");
    ctx.fillStyle = landGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 225, 148, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Soft polar ice caps
  const northCap = ctx.createLinearGradient(0, 0, 0, 48);
  northCap.addColorStop(0, "rgba(244, 248, 255, 0.92)");
  northCap.addColorStop(1, "rgba(244, 248, 255, 0)");
  ctx.fillStyle = northCap;
  ctx.fillRect(0, 0, w, 48);

  const southCap = ctx.createLinearGradient(0, h - 52, 0, h);
  southCap.addColorStop(0, "rgba(244, 248, 255, 0)");
  southCap.addColorStop(1, "rgba(244, 248, 255, 0.94)");
  ctx.fillStyle = southCap;
  ctx.fillRect(0, h - 52, w, 52);

  // Highlight India faintly with warm temple-gold shimmer
  const ix = ((77 + 180) / 360) * w;
  const iy = ((90 - 20) / 180) * h;
  const indiaGlow = ctx.createRadialGradient(ix, iy, 2, ix, iy, 42);
  indiaGlow.addColorStop(0, "rgba(255, 219, 107, 0.34)");
  indiaGlow.addColorStop(1, "rgba(255, 219, 107, 0)");
  ctx.fillStyle = indiaGlow;
  ctx.fillRect(ix - 45, iy - 45, 90, 90);

  return canvas;
}

export function createCloudCanvas(): HTMLCanvasElement {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < 62; i += 1) {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 78.233) * 19532.123;
    const r2 = seed2 - Math.floor(seed2);
    const seed3 = Math.sin(i * 45.164) * 32411.55;
    const r3 = seed3 - Math.floor(seed3);

    const cx = r1 * w;
    const cy = 22 + r2 * (h - 44);
    const rx = 18 + r3 * 52;
    const ry = 6 + r3 * 13;

    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
    grad.addColorStop(0, "rgba(255, 252, 242, 0.42)");
    grad.addColorStop(1, "rgba(255, 252, 242, 0)");
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  return canvas;
}

export function createSunCanvas(): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, size, size / 2);
  grad.addColorStop(0, "#FF8A00");
  grad.addColorStop(0.28, "#FFB800");
  grad.addColorStop(0.55, "#FFE670");
  grad.addColorStop(0.8, "#FF9E1A");
  grad.addColorStop(1, "#FF6D00");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size / 2);

  for (let i = 0; i < 160; i += 1) {
    const x = ((i * 73) % size);
    const y = ((i * 41) % (size / 2));
    const r = 8 + (i % 24);
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? "rgba(255, 252, 210, 0.55)" : "rgba(218, 72, 0, 0.36)");
    g.addColorStop(1, "rgba(255, 160, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

export function createMoonCanvas(): HTMLCanvasElement {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#E6E4DC";
  ctx.fillRect(0, 0, w, h);

  // Lunar maria (soft slate patches)
  for (let i = 0; i < 18; i += 1) {
    const x = (i * 97 + 40) % w;
    const y = 30 + ((i * 53) % (h - 60));
    const r = 24 + (i % 28);
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, "rgba(138, 140, 150, 0.42)");
    g.addColorStop(1, "rgba(138, 140, 150, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp subtle craters
  for (let i = 0; i < 72; i += 1) {
    const x = (i * 61 + 19) % w;
    const y = 12 + ((i * 37) % (h - 24));
    const r = 3 + (i % 10);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(120, 120, 128, 0.25)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 250, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  return canvas;
}

export function createJupiterCanvas(): HTMLCanvasElement {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const bands: Array<[number, string]> = [
    [0, "#8E6F4E"], [0.08, "#C9A87C"], [0.16, "#E9D6B0"], [0.24, "#BA7947"],
    [0.32, "#F2E2BF"], [0.41, "#B86E3E"], [0.49, "#EED4A2"], [0.58, "#C98952"],
    [0.67, "#F0DEB8"], [0.75, "#A96E43"], [0.83, "#D9B98C"], [0.92, "#9B7B58"],
    [1, "#7A6044"]
  ];
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  for (const [stop, color] of bands) grad.addColorStop(stop, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Delicate swirling band waves
  for (let i = 0; i < 24; i += 1) {
    const y = (i / 24) * h;
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255, 240, 200, 0.22)" : "rgba(130, 68, 30, 0.22)";
    ctx.lineWidth = 2 + (i % 4);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const wy = y + Math.sin(x * 0.03 + i) * 3.2;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  // Great Golden-Terracotta Storm Spot
  ctx.save();
  ctx.translate(w * 0.62, h * 0.62);
  ctx.scale(1.6, 0.85);
  const spot = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
  spot.addColorStop(0, "#E88B51");
  spot.addColorStop(0.55, "#B9522B");
  spot.addColorStop(1, "rgba(185, 82, 43, 0)");
  ctx.fillStyle = spot;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return canvas;
}

export function createSaturnCanvas(): HTMLCanvasElement {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, "#6E798A");
  grad.addColorStop(0.14, "#BFA878");
  grad.addColorStop(0.3, "#E6D2A2");
  grad.addColorStop(0.46, "#D4B87E");
  grad.addColorStop(0.62, "#EFE0B8");
  grad.addColorStop(0.78, "#C7AB74");
  grad.addColorStop(0.92, "#9F8B66");
  grad.addColorStop(1, "#6C7380");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 18; i += 1) {
    const y = (i / 18) * h;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 245, 210, 0.14)" : "rgba(95, 75, 42, 0.12)";
    ctx.fillRect(0, y, w, 5);
  }
  return canvas;
}

export function createSaturnRingCanvas(): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Radial band pattern mapped across u = [0..1] from inner to outer radius
  const grad = ctx.createLinearGradient(0, 0, size, 0);
  grad.addColorStop(0.0, "rgba(210, 185, 130, 0)");
  grad.addColorStop(0.09, "rgba(205, 178, 128, 0.25)");
  grad.addColorStop(0.22, "rgba(235, 210, 152, 0.85)");
  grad.addColorStop(0.45, "rgba(246, 228, 178, 0.92)");
  grad.addColorStop(0.56, "rgba(180, 156, 112, 0.12)"); // Cassini Division
  grad.addColorStop(0.62, "rgba(180, 156, 112, 0.12)");
  grad.addColorStop(0.68, "rgba(222, 198, 148, 0.78)");
  grad.addColorStop(0.86, "rgba(198, 178, 142, 0.52)");
  grad.addColorStop(1.0, "rgba(198, 178, 142, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, 16);
  return canvas;
}

export function createGlowSpriteCanvas(
  innerColor: string,
  midColor: string,
  outerColor: string
): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.32, midColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  initialSize: number,
  minSize: number,
  weight: string,
  family: string
): number {
  let size = initialSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sx: number,
  sy: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sx, sy);
  ctx.strokeStyle = "#B8891F";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(0, 14);
  ctx.quadraticCurveTo(0, 0, 14, 0);
  ctx.lineTo(48, 0);
  ctx.stroke();
  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.arc(16, 16, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPatrikaOnCanvas(
  canvas: HTMLCanvasElement,
  data: PatrikaCanvasData
): void {
  const w = 1024;
  const h = 1280;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const serif =
    '"Playfair Display", "Noto Serif Kannada", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Malayalam", Georgia, serif';
  const sans =
    '"Poppins", "Noto Sans Kannada", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Malayalam", system-ui, sans-serif';

  // Authentic antique ivory palm-parchment background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#FFF9EB");
  bg.addColorStop(0.5, "#F9ECCB");
  bg.addColorStop(1, "#EFE0B4");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle parchment paper fiber dots
  for (let i = 0; i < 420; i += 1) {
    const px = (i * 197 + 31) % w;
    const py = (i * 313 + 73) % h;
    ctx.fillStyle = i % 2 === 0 ? "rgba(145, 102, 22, 0.05)" : "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(px, py, 2 + (i % 5), 1.5);
  }

  // Faint sacred golden watermark mandala in center
  ctx.save();
  ctx.translate(w / 2, h * 0.54);
  ctx.strokeStyle = "rgba(184, 134, 11, 0.09)";
  ctx.lineWidth = 2.5;
  for (const r of [140, 210, 280]) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Double antique-gold ornate border
  ctx.strokeStyle = "#8B6508";
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 3;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  drawCornerFlourish(ctx, 56, 56, 1, 1);
  drawCornerFlourish(ctx, w - 56, 56, -1, 1);
  drawCornerFlourish(ctx, 56, h - 56, 1, -1);
  drawCornerFlourish(ctx, w - 56, h - 56, -1, -1);

  // Top sacred red-gold crest ribbon
  ctx.fillStyle = "#8E1B1B";
  ctx.beginPath();
  ctx.arc(w / 2, 116, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFF4D2";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold 36px ${sans}`;
  ctx.fillText("ॐ", w / 2, 118);

  // Temple Brand Header
  fitText(ctx, data.brandHeader, w - 160, 46, 28, "700", serif);
  ctx.fillStyle = "#6B4F00";
  ctx.fillText(data.brandHeader, w / 2, 194);

  fitText(ctx, data.sanctuarySub, w - 150, 24, 16, "600", sans);
  ctx.fillStyle = "#7D6224";
  ctx.fillText(data.sanctuarySub, w / 2, 240);

  // Ornamental divider
  ctx.strokeStyle = "#C99A2E";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(130, 276);
  ctx.lineTo(w - 130, 276);
  ctx.stroke();
  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.arc(w / 2, 276, 8, 0, Math.PI * 2);
  ctx.fill();

  // Patrika Eyebrow Pill
  ctx.font = `600 24px ${sans}`;
  const pillW = Math.min(w - 180, Math.max(400, ctx.measureText(data.patrikaTitle).width + 96));
  ctx.fillStyle = "rgba(196, 152, 42, 0.16)";
  ctx.strokeStyle = "#B8891F";
  ctx.lineWidth = 2;
  roundedRectPath(ctx, w / 2 - pillW / 2, 304, pillW, 50, 25);
  ctx.fill();
  ctx.stroke();
  fitText(ctx, data.patrikaTitle, pillW - 40, 24, 16, "600", sans);
  ctx.fillStyle = "#5F4300";
  ctx.fillText(data.patrikaTitle, w / 2, 330);

  // Devotee Name — prominent hero centerpiece
  const nameSize = fitText(ctx, data.devoteeName, w - 140, 66, 32, "700", serif);
  ctx.font = `700 ${nameSize}px ${serif}`;
  ctx.fillStyle = "#231A0E";
  ctx.fillText(data.devoteeName, w / 2, 424);

  // Birth Date • Time • Location
  fitText(ctx, data.birthMeta, w - 140, 27, 17, "600", sans);
  ctx.fillStyle = "#5A441F";
  ctx.fillText(data.birthMeta, w / 2, 492);

  // Astrological Grid Cards (2 Columns x 3 Rows + Full-Width Dasha Row)
  const gridLeft = 86;
  const gridW = w - 172;
  const colGap = 24;
  const cardW = (gridW - colGap) / 2;
  const cardH = 116;
  const startY = 548;

  const drawCell = (
    x: number,
    y: number,
    cw: number,
    ch: number,
    label: string,
    value: string
  ) => {
    ctx.fillStyle = "rgba(255, 253, 245, 0.88)";
    ctx.strokeStyle = "rgba(184, 137, 31, 0.6)";
    ctx.lineWidth = 2.5;
    roundedRectPath(ctx, x, y, cw, ch, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "left";
    fitText(ctx, label, cw - 36, 20, 14, "600", sans);
    ctx.fillStyle = "#8B6508";
    ctx.fillText(label.toUpperCase(), x + 22, y + 36);

    const safeVal = value && value.trim() ? value : "—";
    fitText(ctx, safeVal, cw - 40, 31, 18, "700", serif);
    ctx.fillStyle = "#231A0E";
    ctx.fillText(safeVal, x + 22, y + 78);
  };

  drawCell(gridLeft, startY, cardW, cardH, data.lagnaLabel, data.lagnaValue);
  drawCell(gridLeft + cardW + colGap, startY, cardW, cardH, data.rashiLabel, data.rashiValue);
  drawCell(gridLeft, startY + 138, cardW, cardH, data.nakshatraLabel, data.nakshatraValue);
  drawCell(gridLeft + cardW + colGap, startY + 138, cardW, cardH, data.tithiLabel, data.tithiValue);
  drawCell(gridLeft, startY + 276, cardW, cardH, data.yogaLabel, data.yogaValue);
  drawCell(gridLeft + cardW + colGap, startY + 276, cardW, cardH, data.vaaraLabel, data.vaaraValue);
  drawCell(gridLeft, startY + 414, gridW, 114, data.dashaLabel, data.dashaValue);

  // Bottom sacred blessing seal
  ctx.textAlign = "center";
  ctx.strokeStyle = "#C99A2E";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 1110);
  ctx.lineTo(w - 150, 1110);
  ctx.stroke();

  fitText(ctx, data.footerBlessing, w - 160, 26, 17, "600", sans);
  ctx.fillStyle = "#6B4F00";
  ctx.fillText(data.footerBlessing, w / 2, 1152);

  fitText(ctx, data.footerSeal, w - 180, 21, 14, "600", sans);
  ctx.fillStyle = "#8E1B1B";
  ctx.fillText(data.footerSeal, w / 2, 1196);
}
