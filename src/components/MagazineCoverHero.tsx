import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ASSETS,
  GALLERY_PLATES,
  LIFE_CHAPTERS,
  PROFILE,
  type GalleryPlate,
} from '../data/portfolioData';
import {
  buildPixelParticlesFromRGBA,
  evaluateParticleState,
  type PortraitPixel,
  type RectBox,
} from '../utils/portraitDiffusion';
import type { PageId } from './Header';
import { HeroBlueprintCanvas } from './HeroBlueprintCanvas';

interface MagazineCoverHeroProps {
  onNavigate: (page: PageId) => void;
  onOpenPlate: (plate: GalleryPlate, originEl: HTMLElement | null) => void;
}

interface ExhibitionPairing {
  plateId: string;
  chapterIndex: number;
  shortLabel: string;
  tiltDeg: number;
  startAt: number;
  endAt: number;
  arcY: number;
  src: {
    anchorX: 'left' | 'right';
    offsetXPct: number;
    topPct: number;
    widthClamp: (w: number, h: number) => number;
  };
}

const EXHIBITION_PAIRINGS: ExhibitionPairing[] = [
  {
    plateId: 'plate-04', // The Drafting Table — Morning Study ↔ Act I: Spark
    chapterIndex: 0,
    shortLabel: 'Drafting Table',
    tiltDeg: -3.2,
    startAt: 0.04,
    endAt: 0.72,
    arcY: -46,
    src: {
      anchorX: 'left',
      offsetXPct: 0.038,
      topPct: 0.145,
      widthClamp: (w, h) => Math.min(248, Math.max(158, Math.min(w * 0.165, h * 0.34))),
    },
  },
  {
    plateId: 'plate-01', // SPARK 12-DOF Hexapod ↔ Act II: Autonomy
    chapterIndex: 1,
    shortLabel: 'SPARK Hexapod',
    tiltDeg: 2.6,
    startAt: 0.14,
    endAt: 0.86,
    arcY: 42,
    src: {
      anchorX: 'left',
      offsetXPct: 0.068,
      topPct: 0.515,
      widthClamp: (w, h) => Math.min(256, Math.max(166, Math.min(w * 0.172, h * 0.355))),
    },
  },
  {
    plateId: 'plate-02', // DTMPointNet2 Terrain Relief ↔ Act III: AI & Vision
    chapterIndex: 2,
    shortLabel: 'LiDAR Relief',
    tiltDeg: -2.4,
    startAt: 0.08,
    endAt: 0.78,
    arcY: -42,
    src: {
      anchorX: 'right',
      offsetXPct: 0.038,
      topPct: 0.155,
      widthClamp: (w, h) => Math.min(248, Math.max(158, Math.min(w * 0.165, h * 0.34))),
    },
  },
  {
    plateId: 'plate-03', // AIR0214 Articulated Form ↔ Act IV: Leadership
    chapterIndex: 3,
    shortLabel: 'AIR0214 Arm',
    tiltDeg: 3.4,
    startAt: 0.16,
    endAt: 0.88,
    arcY: 36,
    src: {
      anchorX: 'right',
      offsetXPct: 0.068,
      topPct: 0.505,
      widthClamp: (w, h) => Math.min(256, Math.max(166, Math.min(w * 0.172, h * 0.355))),
    },
  },
];

interface FlightPlan {
  stageW: number;
  stageH: number;
  portraitSrc: RectBox;
  portraitDest: RectBox;
  plates: {
    baseW: number;
    baseH: number;
    srcX: number;
    srcY: number;
    srcScale: number;
    destX: number;
    destY: number;
    destScale: number;
  }[];
}

interface SampledPortraitData {
  particles: PortraitPixel[];
  cols: number;
  rows: number;
}

const PIXEL_SAMPLE_COLS = 50;

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function seg(p: number, start: number, end: number): number {
  return clamp01((p - start) / Math.max(0.0001, end - start));
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function MagazineCoverHero({
  onNavigate,
  onOpenPlate,
}: MagazineCoverHeroProps) {
  const desktopSectionRef = useRef<HTMLElement>(null);
  const mobileCoverRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const blueprintWrapRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const nameLockupRef = useRef<HTMLDivElement>(null);
  const topWordRef = useRef<HTMLDivElement>(null);
  const topEchoRef = useRef<HTMLDivElement>(null);
  const lowerWordBackRef = useRef<HTMLDivElement>(null);
  const lowerEchoRef = useRef<HTMLDivElement>(null);
  const lowerWordFrontRef = useRef<HTMLDivElement>(null);
  const bracketLeftRef = useRef<HTMLSpanElement>(null);
  const bracketRightRef = useRef<HTMLSpanElement>(null);
  const nameRuleRef = useRef<HTMLDivElement>(null);
  const flankLeftRef = useRef<HTMLDivElement>(null);
  const flankRightRef = useRef<HTMLDivElement>(null);

  const heroPortraitWrapRef = useRef<HTMLDivElement>(null);
  const heroPortraitImgRef = useRef<HTMLImageElement>(null);
  const diffusionCanvasRef = useRef<HTMLCanvasElement>(null);

  const introPortraitSlotRef = useRef<HTMLDivElement>(null);
  const introPortraitMatRef = useRef<HTMLDivElement>(null);
  const introPortraitImgWrapRef = useRef<HTMLDivElement>(null);
  const introPortraitImgRef = useRef<HTMLImageElement>(null);
  const introCopyRef = useRef<HTMLDivElement>(null);
  const introHeadingRuleRef = useRef<HTMLDivElement>(null);

  const plateSlotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const plateMoverRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const plateCoverCaptionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const chapterTextRefs = useRef<(HTMLDivElement | null)[]>([]);

  const flightRef = useRef<FlightPlan | null>(null);
  const sampledRef = useRef<SampledPortraitData | null>(null);
  const progressRef = useRef(0);
  const lastCircuitActiveRef = useRef(true);

  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const [circuitActive, setCircuitActive] = useState(true);

  const pairedItems = useMemo(() => {
    return EXHIBITION_PAIRINGS.map((pairing) => {
      const plate = GALLERY_PLATES.find((p) => p.id === pairing.plateId) ?? GALLERY_PLATES[0];
      const chapter = LIFE_CHAPTERS[pairing.chapterIndex];
      return { pairing, plate, chapter };
    });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsReducedMotion(mq.matches);
    const onChange = () => setIsReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isReducedMotion) return;

    const sectionEl = desktopSectionRef.current;
    const stageEl = stageRef.current;
    const diffCanvas = diffusionCanvasRef.current;
    if (!sectionEl || !stageEl || !diffCanvas) return;

    const diffCtx = diffCanvas.getContext('2d');
    if (!diffCtx) return;

    let rafId = 0;

    const samplePortraitPixels = (img: HTMLImageElement) => {
      if (!img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) return;
      if (sampledRef.current) return;

      const aspect = img.naturalHeight / img.naturalWidth;
      const cols = PIXEL_SAMPLE_COLS;
      const rows = Math.max(24, Math.round(cols * aspect));

      const sampler = document.createElement('canvas');
      sampler.width = cols;
      sampler.height = rows;
      const sCtx = sampler.getContext('2d');
      if (!sCtx) return;

      sCtx.clearRect(0, 0, cols, rows);
      sCtx.drawImage(img, 0, 0, cols, rows);
      try {
        const rgba = sCtx.getImageData(0, 0, cols, rows).data;
        sampledRef.current = buildPixelParticlesFromRGBA(rgba, cols, rows, {
          alphaThreshold: 145,
          seed: 20270101,
        });
      } catch {
        // Fallback silently if image sampling is blocked
        sampledRef.current = null;
      }
    };

    const drawPixelDiffusion = (p: number) => {
      const plan = flightRef.current;
      const sampled = sampledRef.current;
      if (!plan || !sampled) {
        diffCtx.clearRect(0, 0, plan?.stageW ?? 1440, plan?.stageH ?? 830);
        return;
      }

      // Single-motion window: pixels peel smoothly off hero IMG (0.08..0.16), travel across the canvas,
      // and dissolve straight away as they land while the crisp HD portrait resolves simultaneously (0.56..0.78)
      const fadeIn = easeOutCubic(seg(p, 0.08, 0.16));
      const fadeOut = 1 - easeInOutCubic(seg(p, 0.56, 0.78));
      const layerOpacity = fadeIn * fadeOut;

      diffCtx.clearRect(0, 0, plan.stageW, plan.stageH);
      if (layerOpacity <= 0.005) return;

      const diffProgress = seg(p, 0.12, 0.78);
      const { particles, cols, rows } = sampled;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const frame = evaluateParticleState(
          pt,
          diffProgress,
          plan.portraitSrc,
          plan.portraitDest,
          cols,
          rows,
          plan.stageW,
          plan.stageH,
        );
        const a = frame.alpha * layerOpacity;
        if (a <= 0.02 || frame.size <= 0.4) continue;

        const half = frame.size * 0.5;
        diffCtx.globalAlpha = a;
        diffCtx.fillStyle = pt.color;
        diffCtx.fillRect(
          Math.round(frame.x - half),
          Math.round(frame.y - half),
          Math.ceil(frame.size),
          Math.ceil(frame.size),
        );
      }
      diffCtx.globalAlpha = 1;
    };

    const applyProgress = (p: number) => {
      progressRef.current = p;
      const plan = flightRef.current;

      // 1. Full-hero interactive circuit fades completely to 0 before the Introduction settles
      if (blueprintWrapRef.current) {
        const bpFade = 1 - easeInOutCubic(seg(p, 0.20, 0.72));
        blueprintWrapRef.current.style.opacity = bpFade.toFixed(3);
      }
      const nextCircuitActive = p < 0.75;
      if (nextCircuitActive !== lastCircuitActiveRef.current) {
        lastCircuitActiveRef.current = nextCircuitActive;
        setCircuitActive(nextCircuitActive);
      }

      // 2. Radial cyclorama mist lifts cleanly as portrait diffuses away from hero floor
      if (mistRef.current) {
        const mistFade = 1 - easeOutCubic(seg(p, 0.12, 0.56));
        mistRef.current.style.opacity = mistFade.toFixed(3);
      }

      // 3. Cover metadata, scroll cue & lower action anchors part quietly
      const metaFade = 1 - easeOutCubic(seg(p, 0.0, 0.26));
      const metaLift = easeOutCubic(seg(p, 0.0, 0.34)) * 26;
      if (eyebrowRef.current) {
        eyebrowRef.current.style.opacity = metaFade.toFixed(3);
        eyebrowRef.current.style.transform = `translate3d(0, ${(-metaLift).toFixed(1)}px, 0)`;
      }
      if (scrollCueRef.current) {
        const cueFade = 1 - easeOutCubic(seg(p, 0.0, 0.16));
        scrollCueRef.current.style.opacity = cueFade.toFixed(3);
        scrollCueRef.current.style.transform = `translate3d(0, ${(easeOutCubic(seg(p, 0.0, 0.18)) * 14).toFixed(1)}px, 0)`;
      }
      if (flankLeftRef.current) {
        flankLeftRef.current.style.opacity = metaFade.toFixed(3);
        flankLeftRef.current.style.transform = `translate3d(${(-metaLift * 0.9).toFixed(1)}px, ${(metaLift * 0.6).toFixed(1)}px, 0)`;
        flankLeftRef.current.style.pointerEvents = p > 0.22 ? 'none' : 'auto';
      }
      if (flankRightRef.current) {
        flankRightRef.current.style.opacity = metaFade.toFixed(3);
        flankRightRef.current.style.transform = `translate3d(${(metaLift * 0.9).toFixed(1)}px, ${(metaLift * 0.6).toFixed(1)}px, 0)`;
        flankRightRef.current.style.pointerEvents = p > 0.22 ? 'none' : 'auto';
      }

      // 4. Unified tight stacked name lockup unlocking like precision registration plates on scroll
      const nameT = easeInOutCubic(seg(p, 0.0, 0.42));
      const echoT = easeInOutCubic(seg(p, 0.0, 0.36));

      if (topWordRef.current) {
        topWordRef.current.style.opacity = (1 - nameT).toFixed(3);
        topWordRef.current.style.transform = `translate3d(${(-nameT * 74).toFixed(1)}px, ${(-nameT * 36).toFixed(1)}px, 0)`;
      }
      if (topEchoRef.current) {
        topEchoRef.current.style.opacity = (1 - echoT).toFixed(3);
        topEchoRef.current.style.transform = `translate3d(${(5 + echoT * 88).toFixed(1)}px, ${(4 - echoT * 26).toFixed(1)}px, 0)`;
      }

      if (lowerWordBackRef.current) {
        lowerWordBackRef.current.style.opacity = (1 - nameT).toFixed(3);
        lowerWordBackRef.current.style.transform = `translate3d(${(nameT * 78).toFixed(1)}px, ${(-nameT * 18).toFixed(1)}px, 0)`;
      }
      if (lowerEchoRef.current) {
        lowerEchoRef.current.style.opacity = (1 - echoT).toFixed(3);
        lowerEchoRef.current.style.transform = `translate3d(${(-5 - echoT * 92).toFixed(1)}px, ${(5 - echoT * 10).toFixed(1)}px, 0)`;
      }

      if (lowerWordFrontRef.current) {
        lowerWordFrontRef.current.style.opacity = (1 - easeInOutCubic(seg(p, 0.0, 0.34))).toFixed(3);
        lowerWordFrontRef.current.style.transform = `translate3d(${(nameT * 78).toFixed(1)}px, ${(-nameT * 18).toFixed(1)}px, 0)`;
      }

      if (bracketLeftRef.current) {
        bracketLeftRef.current.style.opacity = (1 - nameT).toFixed(3);
        bracketLeftRef.current.style.transform = `translate3d(${(-nameT * 46).toFixed(1)}px, 0, 0)`;
      }
      if (bracketRightRef.current) {
        bracketRightRef.current.style.opacity = (1 - nameT).toFixed(3);
        bracketRightRef.current.style.transform = `translate3d(${(nameT * 46).toFixed(1)}px, 0, 0)`;
      }
      if (nameRuleRef.current) {
        nameRuleRef.current.style.opacity = (1 - echoT).toFixed(3);
        nameRuleRef.current.style.transform = `scaleX(${(1 + echoT * 0.5).toFixed(3)})`;
      }

      // 5. Dual-hand-off Portrait: solid hero IMG → matte square pixel diffusion → solid framed Intro IMG
      if (heroPortraitWrapRef.current) {
        const heroImgOpacity = sampledRef.current
          ? 1 - easeOutCubic(seg(p, 0.11, 0.21))
          : 1 - easeOutCubic(seg(p, 0.18, 0.55));
        heroPortraitWrapRef.current.style.opacity = heroImgOpacity.toFixed(3);
        heroPortraitWrapRef.current.style.transform = `translate3d(0, 0, 0) scale(${(1 + seg(p, 0, 0.2) * 0.025).toFixed(4)})`;
      }

      drawPixelDiffusion(p);

      // 6. Architectural double-line museum mat settles cleanly as incoming pixels converge
      const matT = easeInOutCubic(seg(p, 0.44, 0.74));
      if (introPortraitMatRef.current) {
        introPortraitMatRef.current.style.opacity = matT.toFixed(3);
        introPortraitMatRef.current.style.transform = `scale(${lerp(0.96, 1, matT).toFixed(4)})`;
      }

      // Crisp full-resolution portrait resolves simultaneously in one motion — zero blurry hold!
      if (introPortraitImgWrapRef.current) {
        const settledImgOpacity = easeOutCubic(seg(p, 0.52, 0.74));
        introPortraitImgWrapRef.current.style.opacity = settledImgOpacity.toFixed(3);
      }

      // 7. Editorial Introduction copy & filmstrip divider rule fade cleanly into view
      const copyT = easeOutCubic(seg(p, 0.56, 0.92));
      if (introCopyRef.current) {
        introCopyRef.current.style.opacity = copyT.toFixed(3);
        introCopyRef.current.style.transform = `translate3d(0, ${((1 - copyT) * 24).toFixed(1)}px, 0)`;
        introCopyRef.current.style.pointerEvents = p > 0.65 ? 'auto' : 'none';
      }

      const ruleT = easeOutCubic(seg(p, 0.60, 0.92));
      if (introHeadingRuleRef.current) {
        introHeadingRuleRef.current.style.opacity = ruleT.toFixed(3);
      }

      // 8. Four archival exhibition prints glide alongside pixel diffusion into the 4-Act filmstrip
      if (plan) {
        EXHIBITION_PAIRINGS.forEach((pair, idx) => {
          const mover = plateMoverRefs.current[idx];
          const pPlan = plan.plates[idx];
          if (!mover || !pPlan) return;

          const t = easeInOutCubic(seg(p, pair.startAt, pair.endAt));
          const x = lerp(pPlan.srcX, pPlan.destX, t);
          const y = lerp(pPlan.srcY, pPlan.destY, t) + Math.sin(t * Math.PI) * pair.arcY;
          const sc = lerp(pPlan.srcScale, pPlan.destScale, t);
          const rot = lerp(pair.tiltDeg, 0, t);

          mover.style.width = `${pPlan.baseW.toFixed(1)}px`;
          mover.style.height = `${pPlan.baseH.toFixed(1)}px`;
          mover.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;

          const capEl = plateCoverCaptionRefs.current[idx];
          if (capEl) {
            const capFade = 1 - easeOutCubic(seg(p, pair.startAt + 0.08, pair.endAt - 0.16));
            capEl.style.opacity = capFade.toFixed(3);
          }

          const textEl = chapterTextRefs.current[idx];
          if (textEl) {
            const txtStart = 0.64 + idx * 0.05;
            const txtEnd = Math.min(0.99, txtStart + 0.24);
            const tt = easeOutCubic(seg(p, txtStart, txtEnd));
            textEl.style.opacity = tt.toFixed(3);
            textEl.style.transform = `translate3d(0, ${((1 - tt) * 16).toFixed(1)}px, 0)`;
          }
        });
      }
    };

    const measureFlight = () => {
      const stageRect = stageEl.getBoundingClientRect();
      if (stageRect.width < 100 || stageRect.height < 100) return;

      const stageW = stageRect.width;
      const stageH = stageRect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      diffCanvas.width = Math.round(stageW * dpr);
      diffCanvas.height = Math.round(stageH * dpr);
      diffCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const heroImgEl = heroPortraitImgRef.current;
      const introImgEl = introPortraitImgRef.current;
      const slotEl = introPortraitSlotRef.current;

      // Exact transform-independent source portrait box centered flush at bottom of stage
      const heroH = heroImgEl?.offsetHeight || Math.min(640, Math.max(470, stageH * 0.7));
      const heroAspect =
        heroImgEl && heroImgEl.naturalWidth > 0
          ? heroImgEl.naturalWidth / heroImgEl.naturalHeight
          : 0.74;
      const heroW = heroImgEl?.offsetWidth || heroH * heroAspect;
      const portraitSrc: RectBox = {
        x: (stageW - heroW) / 2,
        y: stageH - heroH,
        w: heroW,
        h: heroH,
      };

      // Exact transform-independent destination portrait box inside the inner museum mat aperture (12px bevel + 1px border)
      const slotRectRaw = slotEl?.getBoundingClientRect();
      const matInset = 13;
      const destSlotW = Math.max(120, (slotRectRaw?.width || 276) - matInset * 2);
      const destSlotH = Math.max(140, (slotRectRaw?.height || 306) - matInset * 2);
      const destSlotX = (slotRectRaw ? slotRectRaw.left - stageRect.left : stageW * 0.12) + matInset;
      const destSlotY = (slotRectRaw ? slotRectRaw.top - stageRect.top : stageH * 0.12) + matInset;

      const destAspect =
        introImgEl && introImgEl.naturalWidth > 0
          ? introImgEl.naturalWidth / introImgEl.naturalHeight
          : heroAspect;
      const destH = destSlotH * 0.90;
      const destW = Math.min(destSlotW, destH * destAspect);
      const actualDestH = destW / Math.max(0.01, destAspect);

      const portraitDest: RectBox = {
        x: destSlotX + (destSlotW - destW) / 2,
        y: destSlotY + destSlotH - actualDestH,
        w: destW,
        h: actualDestH,
      };

      const plates = EXHIBITION_PAIRINGS.map((pair, idx) => {
        const destSlotEl = plateSlotRefs.current[idx];
        const dr = destSlotEl?.getBoundingClientRect();

        const destW = dr ? dr.width : stageW * 0.21;
        const destH = dr ? dr.height : destW * 0.75;
        const destX = dr ? dr.left - stageRect.left : stageW * (0.06 + idx * 0.23);
        const destY = dr ? dr.top - stageRect.top : stageH * 0.56;

        const srcW = pair.src.widthClamp(stageW, stageH);
        const srcH = srcW * 0.75;
        const padEdge = Math.max(24, stageW * pair.src.offsetXPct);
        const srcX = pair.src.anchorX === 'left' ? padEdge : stageW - padEdge - srcW;
        const srcY = Math.max(44, Math.min(stageH - srcH - 96, stageH * pair.src.topPct));

        const baseW = Math.max(srcW, destW);
        const baseH = baseW * (destH / Math.max(1, destW));

        const srcScale = srcW / Math.max(1, baseW);
        const destScale = destW / Math.max(1, baseW);

        const srcCenterX = srcX + srcW / 2;
        const srcCenterY = srcY + srcH / 2;
        const destCenterX = destX + destW / 2;
        const destCenterY = destY + destH / 2;

        return {
          baseW,
          baseH,
          srcX: srcCenterX - baseW / 2,
          srcY: srcCenterY - baseH / 2,
          srcScale,
          destX: destCenterX - baseW / 2,
          destY: destCenterY - baseH / 2,
          destScale,
        };
      });

      flightRef.current = {
        stageW,
        stageH,
        portraitSrc,
        portraitDest,
        plates,
      };
    };

    const readProgress = () => {
      const rect = sectionEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const runway = Math.max(1, rect.height - stageRect.height);
      const stickyOffset = parseFloat(getComputedStyle(stageEl).top) || 70;
      const scrolled = stickyOffset - rect.top;
      return clamp01(scrolled / runway);
    };

    const update = () => {
      rafId = 0;
      if (!flightRef.current) measureFlight();
      applyProgress(readProgress());
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(update);
    };

    const ro = new ResizeObserver(() => {
      measureFlight();
      applyProgress(readProgress());
    });
    ro.observe(stageEl);

    const imgEl = heroPortraitImgRef.current;
    const handleImgLoad = () => {
      if (imgEl) samplePortraitPixels(imgEl);
      measureFlight();
      applyProgress(readProgress());
    };
    if (imgEl) {
      if (imgEl.complete && imgEl.naturalWidth > 0) {
        samplePortraitPixels(imgEl);
      } else {
        imgEl.addEventListener('load', handleImgLoad);
      }
    }

    measureFlight();
    applyProgress(readProgress());

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      ro.disconnect();
      if (imgEl) imgEl.removeEventListener('load', handleImgLoad);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isReducedMotion]);

  return (
    <>
      {/* ─── DESKTOP: UNIFIED STICKY SCROLL THEATER (Full-Hero Circuit + Pixel Diffusion ↔ Intro) ─── */}
      {!isReducedMotion && (
        <section
          ref={desktopSectionRef}
          aria-label="Studio Hero and Introduction Exhibition"
          className="relative hidden border-b border-[var(--hairline)] lg:block lg:h-[228svh]"
        >
          <div
            ref={stageRef}
            className="sticky top-[70px] h-[calc(100svh-70px)] min-h-[600px] w-full overflow-hidden bg-[var(--canvas)]/78"
          >
            {/* Full-bleed interactive circuit network — strictly inside Hero, fades completely to 0 before Intro */}
            <div
              ref={blueprintWrapRef}
              className="pointer-events-none absolute inset-0 z-0 will-change-[opacity]"
            >
              <HeroBlueprintCanvas hostRef={stageRef} active={circuitActive} />
            </div>

            {/* Faint architectural ruler ticks along outer wide-desktop edges */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-[5] hidden w-4 xl:block"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, rgba(15,23,42,0.2) 0 1px, transparent 1px 16px)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-[5] hidden w-4 xl:block"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, rgba(15,23,42,0.2) 0 1px, transparent 1px 16px)',
              }}
            />

            {/* Seamless studio cyclorama mist behind torso so light blazer pops with zero box */}
            <div
              ref={mistRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5] will-change-[opacity]"
              style={{
                background:
                  'radial-gradient(ellipse 40% 68% at 50% 82%, rgba(15, 23, 42, 0.145) 0%, rgba(15, 23, 42, 0.055) 44%, rgba(15, 23, 42, 0) 74%)',
              }}
            />

            {/* Quiet Top Folio Line (Hero Rest) */}
            <div
              ref={eyebrowRef}
              className="cover-fade-in pointer-events-none absolute inset-x-0 top-0 z-30 mx-auto flex max-w-[1680px] items-center justify-between gap-4 px-8 pt-5 font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--muted)] will-change-transform xl:px-10 xl:pt-6 xl:text-[11px]"
            >
              <span className="truncate">B.Tech ECE · ROS 2 · LiDAR · Jaipur</span>
              <span className="shrink-0 tabular-nums">26.9124° N, 75.7873° E</span>
            </div>

            {/* Semantic Primary Heading */}
            <h1 className="sr-only">Jaideep Chouhan</h1>

            {/* ── UNIFIED TIGHT STACKED HERO NAME LOCKUP (Second Hook — zero vertical gulf!) ── */}
            <div
              ref={nameLockupRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[clamp(38px,5.6svh,64px)] z-10 flex flex-col items-center select-none"
            >
              <div className="relative inline-flex flex-col items-center px-6 sm:px-9">
                {/* Architectural Corner Viewfinder Brackets cradling the unified name */}
                <span
                  ref={bracketLeftRef}
                  className="cover-fade-in absolute -bottom-1 left-0 top-1 w-3.5 border-y border-l border-[#416986]/55 will-change-transform"
                >
                  <span className="absolute -left-px top-1/2 h-2 w-[3px] -translate-y-1/2 bg-[#416986]/65" />
                </span>
                <span
                  ref={bracketRightRef}
                  className="cover-fade-in absolute -bottom-1 right-0 top-1 w-3.5 border-y border-r border-[#416986]/55 will-change-transform"
                >
                  <span className="absolute -right-px top-1/2 h-2 w-[3px] -translate-y-1/2 bg-[#416986]/65" />
                </span>

                {/* Line 1: JAIDEEP — Crisp solid carbon + offset steel-blue drafting outline echo */}
                <div className="relative">
                  <div
                    ref={topEchoRef}
                    className="masthead-draft-echo cover-masthead-in absolute inset-0 font-display font-bold uppercase leading-[0.86] tracking-[0.03em] will-change-transform"
                    style={{
                      fontSize: 'clamp(3.1rem, 6.7vw, 6.8rem)',
                      transform: 'translate3d(5px, 4px, 0)',
                    }}
                  >
                    <span className="block whitespace-nowrap">Jaideep</span>
                  </div>
                  <div
                    ref={topWordRef}
                    className="cover-masthead-in relative font-display font-bold uppercase leading-[0.86] tracking-[0.03em] text-[var(--ink)] will-change-transform"
                    style={{ fontSize: 'clamp(3.1rem, 6.7vw, 6.8rem)' }}
                  >
                    <span className="block whitespace-nowrap">Jaideep</span>
                  </div>
                </div>

                {/* Razor-thin registration seam uniting First & Last Name with zero dead space */}
                <div
                  ref={nameRuleRef}
                  className="cover-fade-in my-[clamp(5px,0.8svh,10px)] flex w-full items-center gap-3 will-change-transform"
                >
                  <span className="h-px flex-1 bg-[var(--ink)]/22" />
                  <span className="font-mono-archival shrink-0 text-[9.5px] font-medium uppercase tracking-[0.26em] text-[#416986]">
                    Robotics Engineer
                  </span>
                  <span className="h-px flex-1 bg-[var(--ink)]/22" />
                </div>

                {/* Line 2: CHOUHAN — Monumental anchor tucked tightly beneath JAIDEEP */}
                <div className="relative">
                  <div
                    ref={lowerEchoRef}
                    className="masthead-draft-echo cover-masthead-in absolute inset-0 font-display font-bold uppercase leading-[0.82] tracking-[-0.025em] will-change-transform"
                    style={{
                      fontSize: 'clamp(3.4rem, 7.65vw, 7.8rem)',
                      transform: 'translate3d(-5px, 5px, 0)',
                    }}
                  >
                    <span className="block whitespace-nowrap">Chouhan</span>
                  </div>
                  <div
                    ref={lowerWordBackRef}
                    className="cover-masthead-in relative font-display font-bold uppercase leading-[0.82] tracking-[-0.025em] text-[var(--ink)] will-change-transform"
                    style={{ fontSize: 'clamp(3.4rem, 7.65vw, 7.8rem)' }}
                  >
                    <span className="block whitespace-nowrap">Chouhan</span>
                  </div>
                </div>
              </div>
            </div>

            {/* ── SETTLED INTRODUCTION & FOUR-ACT LAYOUT GRID (Measures exact target slots!) ── */}
            <div className="pointer-events-none absolute inset-0 z-[15] mx-auto flex max-w-[1440px] flex-col justify-center gap-6 px-8 py-6 xl:gap-8 xl:px-12 xl:py-8">
              {/* Upper Spread: Left Portrait Mat + Crisp Settled Portrait + Right Biography */}
              <div className="grid grid-cols-12 items-center gap-8 xl:gap-12">
                <div className="col-span-4 flex justify-center xl:col-span-4">
                  <div
                    ref={introPortraitSlotRef}
                    className="relative h-[clamp(245px,35svh,330px)] w-[clamp(220px,19vw,284px)] max-w-full"
                  >
                    {/* Classic Architectural Double-Line Museum Mat with Corner Notches */}
                    <div
                      ref={introPortraitMatRef}
                      aria-hidden="true"
                      className="intro-portrait-mat absolute inset-0 opacity-0 will-change-transform"
                    >
                      {/* Inner recessed cool alabaster aperture */}
                      <div className="museum-mat-aperture absolute inset-[12px]" />

                      {/* Four fine drafting corner notches cradling the inner aperture */}
                      <span className="museum-mat-notch left-[7px] top-[7px] border-l border-t" />
                      <span className="museum-mat-notch right-[7px] top-[7px] border-r border-t" />
                      <span className="museum-mat-notch bottom-[7px] left-[7px] border-b border-l" />
                      <span className="museum-mat-notch bottom-[7px] right-[7px] border-b border-r" />

                      {/* Whisper-light grounded contact rule inside bottom edge of aperture */}
                      <span className="pointer-events-none absolute inset-x-[13px] bottom-[13px] h-px bg-[var(--ink)]/12" />

                      {/* Restrained archival caption seated cleanly beneath outer bottom rule */}
                      <div className="absolute inset-x-0 -bottom-5.5 flex items-center justify-between font-mono-archival text-[9.5px] uppercase tracking-[0.2em] text-[var(--muted)]">
                        <span>Portrait · Studio</span>
                        <span className="text-[var(--muted)]/80">Jaipur</span>
                      </div>
                    </div>

                    {/* Exact high-resolution portrait locked to the inner museum mat aperture */}
                    <div
                      ref={introPortraitImgWrapRef}
                      className="pointer-events-none absolute inset-[13px] flex items-end justify-center overflow-hidden opacity-0 will-change-[opacity]"
                    >
                      <img
                        ref={introPortraitImgRef}
                        src={ASSETS.studioPortrait}
                        alt="Jaideep Chouhan framed studio portrait"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="block h-[90%] w-auto max-w-full select-none object-contain object-bottom contrast-[1.06] saturate-[0.98] [filter:drop-shadow(0_10px_20px_rgba(15,23,42,0.12))]"
                      />
                    </div>
                  </div>
                </div>

                <div
                  ref={introCopyRef}
                  className="col-span-8 flex flex-col justify-center opacity-0 will-change-transform xl:col-span-8"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--ink)]"
                    />
                    <p className="font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
                      Introduction · About Jaideep
                    </p>
                  </div>

                  <p className="mt-3 max-w-[34ch] font-display text-[clamp(1.5rem,2.45vw,2.2rem)] font-medium leading-[1.22] tracking-[-0.02em] text-[var(--ink)]">
                    {PROFILE.motto}
                  </p>

                  <p className="mt-4 max-w-[58ch] text-[14.5px] leading-[1.72] text-[var(--ink-soft)] xl:text-[15.5px]">
                    {PROFILE.roleLine} Based in {PROFILE.location}, pairing rigorous embedded electronics, ROS 2 autonomy, and LiDAR perception with sculptural Blender 4.3 hardware design.
                  </p>

                  <p className="mt-2.5 max-w-[58ch] font-mono-archival text-[11px] uppercase tracking-[0.11em] text-[var(--muted)]">
                    {PROFILE.education}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('projects')}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-[13px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                    >
                      Explore Projects
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('contact')}
                      className="border-b border-[var(--ink)] pb-0.5 text-[13px] font-medium text-[var(--ink)] transition-opacity hover:opacity-70"
                    >
                      Reach the Contact Desk →
                    </button>
                  </div>
                </div>
              </div>

              {/* Lower Filmstrip: Exact Landing Slots for the 4 Exhibition Prints + Act I–IV Copy */}
              <div>
                <div
                  ref={introHeadingRuleRef}
                  className="mb-3.5 flex items-center gap-4 opacity-0 will-change-[opacity] xl:mb-4"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--ink)]"
                  />
                  <p className="font-mono-archival shrink-0 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
                    A Four-Act Studio Journey · Select any print
                  </p>
                  <div aria-hidden="true" className="h-px flex-1 bg-[var(--hairline)]" />
                </div>

                <div className="grid grid-cols-4 gap-5 xl:gap-6">
                  {pairedItems.map(({ plate, chapter }, idx) => (
                    <div key={plate.id} className="flex flex-col">
                      <div
                        ref={(el) => {
                          plateSlotRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        className="aspect-[4/3] w-full max-h-[clamp(128px,19.5svh,192px)]"
                      />
                      <div
                        ref={(el) => {
                          chapterTextRefs.current[idx] = el;
                        }}
                        className="mt-3 border-t border-[var(--hairline)] pt-2.5 opacity-0 will-change-transform"
                      >
                        <div className="flex items-center justify-between font-mono-archival text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
                          <span>{chapter.index}</span>
                          <span className="tabular-nums text-[var(--ink-soft)]/75">
                            {plate.accession}
                          </span>
                        </div>
                        <h2 className="mt-1 font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--ink)] xl:text-[18.5px]">
                          {chapter.title}
                        </h2>
                        <p className="mt-1 line-clamp-3 text-[12.5px] leading-[1.52] text-[var(--ink-soft)] xl:text-[13px]">
                          {chapter.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Real Portrait-Colored Matte Square Pixel Diffusion Layer (z-20) */}
            <canvas
              ref={diffusionCanvasRef}
              aria-hidden="true"
              data-diffusion-canvas="true"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full"
            />

            {/* Crisp Unboxed Hero Portrait IMG (z-20): Hands off smoothly to square pixel diffusion */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-center">
              <div
                ref={heroPortraitWrapRef}
                className="cover-portrait-in flex origin-bottom items-end justify-center will-change-[transform,opacity]"
              >
                <img
                  ref={heroPortraitImgRef}
                  src={ASSETS.studioPortrait}
                  alt="Jaideep Chouhan, Robotics Engineer"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="block h-[clamp(420px,62svh,575px)] w-auto max-w-none select-none object-contain object-bottom contrast-[1.06] saturate-[0.98] [filter:drop-shadow(0_20px_38px_rgba(15,23,42,0.16))_drop-shadow(0_4px_12px_rgba(15,23,42,0.08))]"
                />
              </div>
            </div>

            {/* Hairline Foreground Weave (z-30): Pixel-locked delicate registration echo over lower word */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[clamp(38px,5.6svh,64px)] z-30 flex flex-col items-center select-none"
            >
              <div className="relative inline-flex flex-col items-center px-6 sm:px-9">
                <div
                  className="invisible font-display font-bold uppercase leading-[0.86] tracking-[0.03em]"
                  style={{ fontSize: 'clamp(3.1rem, 6.7vw, 6.8rem)' }}
                >
                  <span className="block whitespace-nowrap">Jaideep</span>
                </div>
                <div className="invisible my-[clamp(5px,0.8svh,10px)] flex w-full items-center gap-3">
                  <span className="font-mono-archival text-[9.5px] uppercase tracking-[0.26em]">
                    Robotics Engineer
                  </span>
                </div>
                <div
                  ref={lowerWordFrontRef}
                  className="cover-masthead-in font-display font-bold uppercase leading-[0.82] tracking-[-0.025em] will-change-transform"
                  style={{ fontSize: 'clamp(3.4rem, 7.65vw, 7.8rem)' }}
                >
                  <span className="masthead-outline-weave block whitespace-nowrap">
                    Chouhan
                  </span>
                </div>
              </div>
            </div>

            {/* ── FOUR LIVE EXHIBITION PRINTS (z-30): Glide alongside pixel diffusion → aligned 4-Act shelf ── */}
            {pairedItems.map(({ pairing, plate }, idx) => (
              <button
                key={plate.id}
                ref={(el) => {
                  plateMoverRefs.current[idx] = el;
                }}
                type="button"
                onClick={(e) => onOpenPlate(plate, e.currentTarget)}
                aria-label={`Inspect ${plate.title}`}
                className="exhibition-print group absolute left-0 top-0 z-30 flex origin-center cursor-pointer flex-col text-left will-change-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
              >
                <div className="exhibition-print-sheet relative h-full w-full overflow-hidden bg-white p-1.5 sm:p-2">
                  <div className="h-full w-full overflow-hidden bg-[var(--band)]">
                    <img
                      src={plate.image}
                      alt={plate.title}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="h-full w-full select-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </div>
                <div
                  ref={(el) => {
                    plateCoverCaptionRefs.current[idx] = el;
                  }}
                  className="pointer-events-none absolute inset-x-0 top-full mt-1.5 flex items-baseline justify-between gap-2 px-0.5 font-mono-archival text-[9.5px] font-medium uppercase tracking-[0.14em] text-[var(--muted)] will-change-[opacity]"
                >
                  <span className="truncate">{pairing.shortLabel}</span>
                  <span className="shrink-0 tabular-nums text-[var(--ink-soft)]/80">
                    {plate.accession}
                  </span>
                </div>
              </button>
            ))}

            {/* Desktop Lower-Left Editorial Anchor + Quiet Scroll Cue */}
            <div
              ref={flankLeftRef}
              className="cover-fade-in absolute bottom-6 left-8 z-30 max-w-[270px] will-change-transform xl:bottom-7 xl:left-10 xl:max-w-[300px]"
            >
              <div className="mb-2 h-px w-8 bg-[var(--ink)]/55" aria-hidden="true" />
              <p className="text-[13.5px] leading-relaxed text-[var(--ink-soft)] xl:text-[14px]">
                Robotics engineer building autonomous systems, perception pipelines, and custom hardware.
              </p>
              <div
                ref={scrollCueRef}
                aria-hidden="true"
                className="mt-3.5 inline-flex items-center gap-2 font-mono-archival text-[9.5px] uppercase tracking-[0.22em] text-[var(--muted)] will-change-transform"
              >
                <span className="h-px w-4 bg-[var(--ink)]/45" />
                <span>Scroll to diffuse ↓</span>
              </div>
            </div>

            {/* Desktop Lower-Right Action Anchor (positioned clear of fixed Music pill) */}
            <div
              ref={flankRightRef}
              className="cover-fade-in absolute bottom-[76px] right-8 z-30 flex items-center gap-2.5 will-change-transform xl:bottom-7 xl:right-[184px]"
            >
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="whitespace-nowrap rounded-full bg-[var(--accent)] px-5 py-2 text-[13px] font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)] xl:px-5.5"
              >
                Explore Projects
              </button>
              <button
                type="button"
                onClick={() => onNavigate('certificates')}
                className="whitespace-nowrap rounded-full border border-[var(--hairline)] bg-white/90 px-4.5 py-2 text-[13px] font-medium text-[var(--ink)] backdrop-blur-sm transition-colors hover:border-[var(--ink)] xl:px-5"
              >
                Certificate Book →
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ─── MOBILE, TABLET & REDUCED-MOTION: FULL-HERO CIRCUIT COVER + CLEAN INTRO & 4-ACT GRID ─── */}
      <section
        aria-label="Studio Hero and Introduction"
        className={`border-b border-[var(--hairline)] ${isReducedMotion ? 'block' : 'lg:hidden'}`}
      >
        <div
          ref={mobileCoverRef}
          className="relative overflow-hidden bg-[var(--canvas)]/78"
        >
          <HeroBlueprintCanvas hostRef={mobileCoverRef} />
          <div className="relative mx-auto h-[clamp(480px,64svh,580px)] max-w-[1680px] overflow-hidden px-4 sm:px-6 lg:h-[clamp(620px,78svh,720px)] lg:px-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{
                background:
                  'radial-gradient(ellipse 46% 68% at 50% 82%, rgba(15, 23, 42, 0.145) 0%, rgba(15, 23, 42, 0.055) 44%, rgba(15, 23, 42, 0) 74%)',
              }}
            />

            <div className="relative z-30 flex items-center justify-between gap-4 pt-5 font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--muted)] sm:pt-6">
              <span className="truncate">B.Tech ECE · ROS 2 · LiDAR · Jaipur</span>
              <span className="hidden shrink-0 tabular-nums sm:inline">
                26.9124° N, 75.7873° E
              </span>
            </div>

            {isReducedMotion && <h1 className="sr-only">Jaideep Chouhan</h1>}

            {/* Unified Tight Stacked Name Lockup (Mobile, Tablet & Reduced Motion) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-[clamp(44px,6.2svh,62px)] z-10 flex flex-col items-center select-none lg:top-[64px]"
            >
              <div className="relative inline-flex flex-col items-center px-5 sm:px-8">
                <span className="absolute -bottom-1 left-0 top-1 w-3 border-y border-l border-[#416986]/55" />
                <span className="absolute -bottom-1 right-0 top-1 w-3 border-y border-r border-[#416986]/55" />

                <div className="relative">
                  <span
                    className="masthead-draft-echo absolute inset-0 block whitespace-nowrap font-display font-bold uppercase leading-[0.86] tracking-[0.03em]"
                    style={{
                      fontSize: 'clamp(2.8rem, 11vw, 6.2rem)',
                      transform: 'translate3d(3px, 3px, 0)',
                    }}
                  >
                    Jaideep
                  </span>
                  <span
                    className="relative block whitespace-nowrap font-display font-bold uppercase leading-[0.86] tracking-[0.03em] text-[var(--ink)]"
                    style={{ fontSize: 'clamp(2.8rem, 11vw, 6.2rem)' }}
                  >
                    Jaideep
                  </span>
                </div>

                <div className="my-1.5 flex w-full items-center gap-2.5 sm:my-2">
                  <span className="h-px flex-1 bg-[var(--ink)]/22" />
                  <span className="font-mono-archival shrink-0 text-[8.5px] font-medium uppercase tracking-[0.22em] text-[#416986] sm:text-[9.5px]">
                    Robotics Engineer
                  </span>
                  <span className="h-px flex-1 bg-[var(--ink)]/22" />
                </div>

                <div className="relative">
                  <span
                    className="masthead-draft-echo absolute inset-0 block whitespace-nowrap font-display font-bold uppercase leading-[0.82] tracking-[-0.025em]"
                    style={{
                      fontSize: 'clamp(3.15rem, 12.6vw, 7.2rem)',
                      transform: 'translate3d(-3px, 4px, 0)',
                    }}
                  >
                    Chouhan
                  </span>
                  <span
                    className="relative block whitespace-nowrap font-display font-bold uppercase leading-[0.82] tracking-[-0.025em] text-[var(--ink)]"
                    style={{ fontSize: 'clamp(3.15rem, 12.6vw, 7.2rem)' }}
                  >
                    Chouhan
                  </span>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-center">
              <img
                src={ASSETS.studioPortrait}
                alt="Jaideep Chouhan, Robotics Engineer"
                referrerPolicy="no-referrer"
                draggable={false}
                className="block h-[clamp(300px,43svh,385px)] w-auto max-w-none select-none object-contain object-bottom contrast-[1.06] saturate-[0.98] [filter:drop-shadow(0_20px_38px_rgba(15,23,42,0.16))_drop-shadow(0_4px_12px_rgba(15,23,42,0.08))] lg:h-[clamp(440px,64svh,560px)]"
              />
            </div>
          </div>
        </div>

        {/* Settled Introduction & Paired Four-Act Photographic Cards (no circuit lines here!) */}
        <div className="bg-[var(--canvas)] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-[1440px]">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
              <div className="hidden lg:col-span-3 lg:block">
                <div className="intro-portrait-mat relative mx-auto aspect-[4/5] max-w-[248px]">
                  <div className="museum-mat-aperture absolute inset-[12px]" />
                  <span className="museum-mat-notch left-[7px] top-[7px] border-l border-t" />
                  <span className="museum-mat-notch right-[7px] top-[7px] border-r border-t" />
                  <span className="museum-mat-notch bottom-[7px] left-[7px] border-b border-l" />
                  <span className="museum-mat-notch bottom-[7px] right-[7px] border-b border-r" />
                  <div className="absolute inset-[13px] flex items-end justify-center overflow-hidden">
                    <img
                      src={ASSETS.studioPortrait}
                      alt="Jaideep Chouhan studio portrait"
                      referrerPolicy="no-referrer"
                      className="h-[90%] w-auto object-contain object-bottom contrast-[1.06] saturate-[0.98] [filter:drop-shadow(0_10px_20px_rgba(15,23,42,0.12))]"
                    />
                  </div>
                  <div className="absolute inset-x-0 -bottom-5.5 flex items-center justify-between font-mono-archival text-[9.5px] uppercase tracking-[0.2em] text-[var(--muted)]">
                    <span>Portrait · Studio</span>
                    <span className="text-[var(--muted)]/80">Jaipur</span>
                  </div>
                </div>
              </div>

              <div className="md:col-span-12 lg:col-span-9">
                <p className="font-mono-archival text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
                  Introduction · About Jaideep
                </p>
                <p className="mt-2.5 max-w-[34ch] font-display text-2xl font-medium leading-snug tracking-[-0.02em] text-[var(--ink)] sm:text-3xl">
                  {PROFILE.motto}
                </p>
                <p className="mt-3.5 max-w-[58ch] text-[14.5px] leading-relaxed text-[var(--ink-soft)]">
                  {PROFILE.roleLine} Based in {PROFILE.location}, pairing embedded electronics, ROS 2 autonomy, and LiDAR perception with sculptural Blender 4.3 hardware design.
                </p>
                <p className="mt-2.5 font-mono-archival text-[10.5px] uppercase tracking-[0.12em] text-[var(--muted)]">
                  {PROFILE.education}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('projects')}
                    className="whitespace-nowrap rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-ink)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Explore Projects
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('certificates')}
                    className="whitespace-nowrap rounded-full border border-[var(--hairline)] bg-white/90 px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
                  >
                    Certificate Book →
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-12">
              <div className="mb-6 flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 shrink-0 bg-[var(--ink)]"
                />
                <p className="font-mono-archival shrink-0 text-[10.5px] font-medium uppercase tracking-[0.22em] text-[var(--muted)]">
                  A Four-Act Studio Journey
                </p>
                <div aria-hidden="true" className="h-px flex-1 bg-[var(--hairline)]" />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {pairedItems.map(({ plate, chapter }) => (
                  <article key={plate.id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={(e) => onOpenPlate(plate, e.currentTarget)}
                      aria-label={`Inspect ${plate.title}`}
                      className="exhibition-print-sheet group block aspect-[4/3] w-full overflow-hidden bg-white p-1.5 text-left"
                    >
                      <div className="h-full w-full overflow-hidden bg-[var(--band)]">
                        <img
                          src={plate.image}
                          alt={plate.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </div>
                    </button>
                    <div className="mt-3 border-t border-[var(--hairline)] pt-2.5">
                      <div className="flex items-center justify-between font-mono-archival text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
                        <span>{chapter.index}</span>
                        <span className="tabular-nums text-[var(--ink-soft)]/75">
                          {plate.accession}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink)]">
                        {chapter.title}
                      </h2>
                      <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--ink-soft)]">
                        {chapter.summary}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
