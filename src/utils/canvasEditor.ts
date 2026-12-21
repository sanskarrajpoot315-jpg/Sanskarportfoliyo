import type { EditPlan, PointTarget } from "../types";

/**
 * Loads an image URL or data URI into an HTMLImageElement safely.
 */
export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for editing."));
    img.src = src;
  });
}

/**
 * Renders a crisp neon-yellow crosshair/circle pin onto a resized JPEG copy
 * so Gemini Live API and gemini-helium can see exactly where the user pointed.
 */
export function capturePointedSnapshot(
  sourceCanvas: HTMLCanvasElement,
  point: PointTarget | null,
  maxWidth = 960,
): { base64: string; mimeType: string } {
  const scale = sourceCanvas.width > maxWidth ? maxWidth / sourceCanvas.width : 1;
  const w = Math.max(1, Math.round(sourceCanvas.width * scale));
  const h = Math.max(1, Math.round(sourceCanvas.height * scale));

  const temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  const ctx = temp.getContext("2d");
  if (!ctx) {
    return { base64: "", mimeType: "image/jpeg" };
  }

  ctx.drawImage(sourceCanvas, 0, 0, w, h);

  if (point) {
    const px = point.x * w;
    const py = point.y * h;
    const r = Math.max(18, point.radius * Math.min(w, h) * 0.45);

    ctx.save();
    ctx.strokeStyle = "#E6FF00";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(230, 255, 0, 0.22)";
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#E6FF00";
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#050505";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const dataUrl = temp.toDataURL("image/jpeg", 0.82);
  return {
    base64: dataUrl.split(",")[1] ?? "",
    mimeType: "image/jpeg",
  };
}

/**
 * Generates a realistic feathered mask canvas for regional or inverse-regional edits.
 */
function buildFeatherMask(
  width: number,
  height: number,
  point: PointTarget,
  invert: boolean,
): HTMLCanvasElement {
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const mctx = mask.getContext("2d");
  if (!mctx) return mask;

  const cx = point.x * width;
  const cy = point.y * height;
  const outerR = Math.max(60, point.radius * Math.hypot(width, height) * 0.78);
  const innerR = outerR * 0.28;

  if (!invert) {
    const grad = mctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    mctx.fillStyle = grad;
    mctx.fillRect(0, 0, width, height);
  } else {
    mctx.fillStyle = "rgba(255,255,255,1)";
    mctx.fillRect(0, 0, width, height);
    mctx.globalCompositeOperation = "destination-out";
    const grad = mctx.createRadialGradient(cx, cy, innerR * 0.9, cx, cy, outerR * 0.92);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.6, "rgba(255,255,255,0.85)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    mctx.fillStyle = grad;
    mctx.fillRect(0, 0, width, height);
  }

  return mask;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Applies an EditPlan directly onto a canvas copy using real HTML5 Canvas compositing
 * and returns a PNG data URL representing the edited picture.
 */
export function applyEditPlanToCanvas(
  baseCanvas: HTMLCanvasElement,
  plan: EditPlan,
  point: PointTarget | null,
): string {
  const width = baseCanvas.width;
  const height = baseCanvas.height;

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  const ctx = out.getContext("2d");
  if (!ctx) return baseCanvas.toDataURL("image/png");

  // Always start with original base image
  ctx.drawImage(baseCanvas, 0, 0, width, height);

  const effectivePoint: PointTarget = point ?? { x: 0.5, y: 0.5, radius: 0.34 };
  const brightnessPct = Math.round((1 + clamp(plan.brightness || 0, -0.6, 0.8)) * 100);
  const contrastPct = Math.round((1 + clamp(plan.contrast || 0, -0.5, 0.9)) * 100);
  const saturatePct = Math.round((1 + clamp(plan.saturation || 0, -1, 1)) * 100);
  const hueDeg = clamp(plan.hueRotate || 0, -180, 180);
  const grayPct = Math.round(clamp(plan.grayscale || 0, 0, 1) * 100);
  const blurPx = clamp(plan.blur || 0, 0, 24) * (width / 960);

  const filterString = [
    `brightness(${brightnessPct}%)`,
    `contrast(${contrastPct}%)`,
    `saturate(${saturatePct}%)`,
    hueDeg ? `hue-rotate(${hueDeg}deg)` : "",
    grayPct ? `grayscale(${grayPct}%)` : "",
    blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const hasFilterChanges =
    Math.abs(plan.brightness || 0) > 0.01 ||
    Math.abs(plan.contrast || 0) > 0.01 ||
    Math.abs(plan.saturation || 0) > 0.01 ||
    Math.abs(plan.hueRotate || 0) > 0.5 ||
    (plan.grayscale || 0) > 0.01 ||
    (plan.blur || 0) > 0.1;

  // Build filtered layer
  if (hasFilterChanges || Math.abs(plan.warmth || 0) > 0.02 || (plan.tintColor && plan.tintOpacity > 0.01)) {
    const layer = document.createElement("canvas");
    layer.width = width;
    layer.height = height;
    const lctx = layer.getContext("2d");
    if (lctx) {
      lctx.filter = filterString || "none";
      lctx.drawImage(baseCanvas, 0, 0, width, height);
      lctx.filter = "none";

      // Warmth shift
      const warmth = clamp(plan.warmth || 0, -1, 1);
      if (Math.abs(warmth) > 0.02) {
        lctx.save();
        lctx.globalCompositeOperation = "soft-light";
        lctx.fillStyle =
          warmth > 0
            ? `rgba(255, 178, 56, ${Math.min(0.62, warmth * 0.58)})`
            : `rgba(52, 184, 255, ${Math.min(0.62, Math.abs(warmth) * 0.58)})`;
        lctx.fillRect(0, 0, width, height);
        lctx.restore();
      }

      // Color tint wash
      if (plan.tintColor && (plan.tintOpacity || 0) > 0.01) {
        lctx.save();
        lctx.globalCompositeOperation = "color";
        lctx.globalAlpha = clamp(plan.tintOpacity, 0, 0.65);
        lctx.fillStyle = plan.tintColor;
        lctx.fillRect(0, 0, width, height);
        lctx.restore();
      }

      // Apply feathered mask if regional or inverse-regional
      if (plan.scope === "region" || plan.scope === "inverse_region") {
        const mask = buildFeatherMask(width, height, effectivePoint, plan.scope === "inverse_region");
        lctx.save();
        lctx.globalCompositeOperation = "destination-in";
        lctx.drawImage(mask, 0, 0);
        lctx.restore();
      }

      ctx.drawImage(layer, 0, 0);
    }
  }

  // Dramatic studio spotlight centered on the pointed spot
  const spotlight = clamp(plan.spotlight || 0, 0, 1);
  if (spotlight > 0.02) {
    const cx = effectivePoint.x * width;
    const cy = effectivePoint.y * height;
    const r = Math.max(90, effectivePoint.radius * Math.hypot(width, height) * 0.75);

    // Subtle lift at center
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const lift = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r * 1.1);
    lift.addColorStop(0, `rgba(255, 252, 232, ${spotlight * 0.36})`);
    lift.addColorStop(0.5, `rgba(230, 255, 0, ${spotlight * 0.1})`);
    lift.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lift;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Darken surrounding area slightly for focus
    ctx.save();
    const falloff = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, Math.hypot(width, height) * 0.75);
    falloff.addColorStop(0, "rgba(0,0,0,0)");
    falloff.addColorStop(1, `rgba(0,0,0,${spotlight * 0.58})`);
    ctx.fillStyle = falloff;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Localized neon / rim bloom glow
  const glowIntensity = clamp(plan.glowIntensity || 0, 0, 1);
  if (plan.glowColor && glowIntensity > 0.02) {
    const cx = effectivePoint.x * width;
    const cy = effectivePoint.y * height;
    const glowR = Math.max(70, effectivePoint.radius * Math.hypot(width, height) * 0.72);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const g = ctx.createRadialGradient(cx, cy, glowR * 0.04, cx, cy, glowR);
    g.addColorStop(0, hexToRgba(plan.glowColor, glowIntensity * 0.85));
    g.addColorStop(0.4, hexToRgba(plan.glowColor, glowIntensity * 0.42));
    g.addColorStop(1, hexToRgba(plan.glowColor, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Vignette
  const vignette = clamp(plan.vignette || 0, 0, 0.85);
  if (vignette > 0.02) {
    ctx.save();
    const v = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      Math.min(width, height) * 0.25,
      width * 0.5,
      height * 0.5,
      Math.hypot(width, height) * 0.65,
    );
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, `rgba(0,0,0,${vignette})`);
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Optional bold YouTube thumbnail text overlay stamped at pointed coordinates
  const overlayText = (plan.textOverlay || "").trim();
  if (overlayText) {
    const tx = effectivePoint.x * width;
    const ty = effectivePoint.y * height;
    const fontSize = Math.round(clamp(plan.textSize || 56, 24, 120) * (width / 800));
    ctx.save();
    ctx.font = `800 ${fontSize}px "Bricolage Grotesque", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(6, fontSize * 0.16);
    ctx.strokeStyle = "rgba(5, 5, 5, 0.92)";
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = fontSize * 0.3;
    ctx.shadowOffsetY = fontSize * 0.08;
    const lines = overlayText.toUpperCase().split("\n");
    const lineHeight = fontSize * 1.02;
    lines.forEach((line, idx) => {
      const y = ty + (idx - (lines.length - 1) / 2) * lineHeight;
      ctx.strokeText(line, tx, y);
      ctx.fillStyle = plan.textColor || "#E6FF00";
      ctx.fillText(line, tx, y);
    });
    ctx.restore();
  }

  return out.toDataURL("image/png");
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(230, 255, 0, ${alpha})`;
}
