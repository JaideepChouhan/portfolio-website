export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PortraitPixel {
  /** Normalized source position within the cutout portrait [0..1] */
  u: number;
  v: number;
  /** Real sampled portrait color (crisp matte square, zero neon glow) */
  color: string;
  /** Normalized stagger offset [0..0.38] controlling organic peel-off timing */
  delay: number;
  /** Scatter displacement vector relative to stage width/height */
  driftX: number;
  driftY: number;
  /** Subtle deterministic arc lift at peak diffusion */
  arcY: number;
  /** Subtle square scale factor at peak diffusion (0.72..1.35) */
  scatterScale: number;
}

export interface ParticleFrame {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

/** Deterministic PRNG so diffusion scatters identically on every scroll pass */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Samples opaque real portrait pixels from an RGBA buffer into crisp matte square
 * particles ready for scroll-driven diffusion and reassembly.
 */
export function buildPixelParticlesFromRGBA(
  data: Uint8ClampedArray,
  cols: number,
  rows: number,
  options?: { alphaThreshold?: number; seed?: number },
): { particles: PortraitPixel[]; cols: number; rows: number } {
  const alphaThreshold = options?.alphaThreshold ?? 140;
  const rand = createSeededRandom(options?.seed ?? 20270101);
  const particles: PortraitPixel[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const idx = (row * cols + col) * 4;
      const a = data[idx + 3];
      if (a < alphaThreshold) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      const u = (col + 0.5) / cols;
      const v = (row + 0.5) / rows;

      // Outer edge & upper silhouette peel away slightly before the torso core
      const edgeDist = Math.abs(u - 0.5) * 2;
      const verticalBias = (1 - v) * 0.42;
      const jitter = rand() * 0.24;
      const delay = clamp01(0.28 - edgeDist * 0.16 - verticalBias * 0.22 + jitter * 0.45) * 0.65;

      // Balanced organic horizontal/vertical diffusion fan biased gently toward the left Intro column
      const angle = rand() * Math.PI * 2;
      const radius = 0.045 + Math.pow(rand(), 0.72) * 0.175;
      const driftX = (u - 0.5) * 0.18 + Math.cos(angle) * radius - 0.035;
      const driftY = (v - 0.48) * 0.13 + Math.sin(angle) * radius * 0.85;
      const arcY = (rand() - 0.52) * 0.11;
      const scatterScale = 0.68 + rand() * 0.68;

      particles.push({
        u,
        v,
        color: `rgb(${r},${g},${b})`,
        delay,
        driftX,
        driftY,
        arcY,
        scatterScale,
      });
    }
  }

  return { particles, cols, rows };
}

/**
 * Evaluates a single pixel's exact screen-space square position, size, and opacity
 * for normalized diffusion progress `p` in [0..1].
 * - At p = 0: locked precisely onto its home spot in `srcRect`.
 * - At p ≈ 0.5: fanned smoothly across the canvas in crisp matte portrait squares.
 * - At p = 1: reassembled precisely onto its home spot in `destRect`.
 */
export function evaluateParticleState(
  particle: PortraitPixel,
  progress: number,
  srcRect: RectBox,
  destRect: RectBox,
  cols: number,
  rows: number,
  stageW: number,
  stageH: number,
): ParticleFrame {
  const p = clamp01(progress);

  // Per-particle staggered timeline inside [0..1]
  const span = 0.66;
  const start = particle.delay * (1 - span);
  const localT = clamp01((p - start) / span);
  const eased = easeInOutCubic(localT);

  // Bell curve peaks cleanly at mid-flight (0 at rest, 1 at diffuse center, 0 on reassembly)
  const diffuse = Math.sin(localT * Math.PI);
  const diffuseBell = diffuse * diffuse;

  const srcX = srcRect.x + particle.u * srcRect.w;
  const srcY = srcRect.y + particle.v * srcRect.h;
  const destX = destRect.x + particle.u * destRect.w;
  const destY = destRect.y + particle.v * destRect.h;

  const baseX = srcX + (destX - srcX) * eased;
  const baseY = srcY + (destY - srcY) * eased;

  const x = baseX + (particle.driftX * stageW) * diffuseBell;
  const y = baseY + (particle.driftY * stageH + particle.arcY * stageH) * diffuseBell;

  const srcCell = Math.max(srcRect.w / Math.max(1, cols), srcRect.h / Math.max(1, rows));
  const destCell = Math.max(destRect.w / Math.max(1, cols), destRect.h / Math.max(1, rows));
  const baseSize = srcCell + (destCell - srcCell) * eased;
  const size = baseSize * (1.02 + (particle.scatterScale - 1) * diffuseBell * 0.75);

  // Crisp full solidity through diffusion & reassembly
  const alpha = 1 - diffuseBell * 0.08;

  return { x, y, size, alpha };
}
