import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/portfolioData';

interface SamplePoint {
  x: number;
  y: number;
  depth: number;
}

const BOX_W = 176;
const BOX_H = 124;
const GRID_STEP = 6;
const BRACKET_LEN = 10;

export function PortraitLidarStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<SamplePoint[]>([]);
  const stageSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const imgBoxRef = useRef<{ x: number; y: number; w: number; h: number }>({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
  });
  const pointerRef = useRef<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    active: boolean;
  }>({
    x: 0.5,
    y: 0.42,
    targetX: 0.5,
    targetY: 0.42,
    active: false,
  });
  const lastReadoutRef = useRef({ x: '0.50', y: '0.42', z: '1.21m', active: false });

  const [readout, setReadout] = useState({
    x: '0.50',
    y: '0.42',
    z: '1.21m',
    active: false,
  });

  useEffect(() => {
    const stage = stageRef.current;
    const imgEl = imgRef.current;
    const canvas = canvasRef.current;
    if (!stage || !imgEl || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    const sourceImg = new Image();
    sourceImg.src = ASSETS.studioPortrait;

    const samplePoints = () => {
      const stageRect = stage.getBoundingClientRect();
      const imgRect = imgEl.getBoundingClientRect();
      const w = Math.max(1, Math.round(stageRect.width));
      const h = Math.max(1, Math.round(stageRect.height));

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stageSizeRef.current = { w, h };

      const drawX = imgRect.left - stageRect.left;
      const drawY = imgRect.top - stageRect.top;
      const drawW = imgRect.width;
      const drawH = imgRect.height;
      imgBoxRef.current = { x: drawX, y: drawY, w: drawW, h: drawH };

      if (!sourceImg.complete || sourceImg.naturalWidth === 0 || drawW <= 0 || drawH <= 0) {
        return;
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      octx.drawImage(sourceImg, drawX, drawY, drawW, drawH);
      const { data } = octx.getImageData(0, 0, w, h);

      const sampled: SamplePoint[] = [];
      for (let y = 0; y < h; y += GRID_STEP) {
        for (let x = 0; x < w; x += GRID_STEP) {
          const idx = (y * w + x) * 4;
          if (data[idx + 3] < 140) continue;

          const luma =
            (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
          sampled.push({ x, y, depth: luma });
        }
      }
      pointsRef.current = sampled;
    };

    const onImageReady = () => {
      samplePoints();
    };

    if (sourceImg.complete && sourceImg.naturalWidth > 0) {
      samplePoints();
    } else {
      sourceImg.addEventListener('load', onImageReady);
    }

    if (!imgEl.complete) {
      imgEl.addEventListener('load', onImageReady);
    }

    const resizeObserver = new ResizeObserver(() => {
      samplePoints();
    });
    resizeObserver.observe(stage);
    resizeObserver.observe(imgEl);

    let rafId = 0;

    const renderFrame = (now: number) => {
      const { w, h } = stageSizeRef.current;
      const imgBox = imgBoxRef.current;
      ctx.clearRect(0, 0, w, h);

      const ptr = pointerRef.current;
      if (ptr.active) {
        // Smooth tracking inside rAF
        ptr.x += (ptr.targetX - ptr.x) * 0.28;
        ptr.y += (ptr.targetY - ptr.y) * 0.28;
      }

      if (!ptr.active && !reducedMotion && h > 0 && imgBox.h > 0) {
        const sweepStart = imgBox.y - 36;
        const sweepRange = imgBox.h + 96;
        const sweepY = sweepStart + ((now * 0.048) % sweepRange);

        // Subtle horizontal 1px LiDAR sweep beam spanning the portrait plane
        ctx.fillStyle = 'rgba(148, 163, 184, 0.26)';
        ctx.fillRect(0, Math.round(sweepY) + 0.5, w, 1);

        // Crisp dot illumination near the sweeping line
        for (const p of pointsRef.current) {
          const dist = Math.abs(p.y - sweepY);
          if (dist < 14) {
            const strength = (1 - dist / 14) * (0.35 + p.depth * 0.55);
            ctx.fillStyle = `rgba(226, 232, 240, ${strength.toFixed(2)})`;
            ctx.fillRect(p.x, p.y, 2, 2);
          }
        }
      }

      if (ptr.active && w > 0 && h > 0) {
        const cx = ptr.x * w;
        const cy = ptr.y * h;
        const left = Math.round(Math.min(w - BOX_W - 2, Math.max(2, cx - BOX_W / 2)));
        const top = Math.round(Math.min(h - BOX_H - 2, Math.max(2, cy - BOX_H / 2)));

        // Opaque dark carbon aperture revealing the sampled point cloud underneath
        ctx.fillStyle = 'rgba(15, 23, 42, 0.91)';
        ctx.fillRect(left, top, BOX_W, BOX_H);

        // Subtle internal cross-ticks for technical calibration feel
        ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
        ctx.fillRect(left + BOX_W / 2, top + 20, 1, BOX_H - 40);
        ctx.fillRect(left + 12, top + BOX_H / 2, BOX_W - 24, 1);

        // Depth-sampled dot matrix inside aperture
        for (const p of pointsRef.current) {
          if (p.x >= left + 2 && p.x <= left + BOX_W - 4 && p.y >= top + 2 && p.y <= top + BOX_H - 4) {
            const dot = 1.2 + p.depth * 2.1;
            const alpha = 0.35 + p.depth * 0.65;
            ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
            ctx.fillRect(p.x, p.y, dot, dot);
          }
        }

        // Sharp 1px hairline border
        ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
        ctx.lineWidth = 1;
        ctx.strokeRect(left + 0.5, top + 0.5, BOX_W - 1, BOX_H - 1);

        // Crisp L-shaped corner brackets
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.95)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(left + 0.5, top + BRACKET_LEN);
        ctx.lineTo(left + 0.5, top + 0.5);
        ctx.lineTo(left + BRACKET_LEN, top + 0.5);
        // Top-right
        ctx.moveTo(left + BOX_W - BRACKET_LEN, top + 0.5);
        ctx.lineTo(left + BOX_W - 0.5, top + 0.5);
        ctx.lineTo(left + BOX_W - 0.5, top + BRACKET_LEN);
        // Bottom-left
        ctx.moveTo(left + 0.5, top + BOX_H - BRACKET_LEN);
        ctx.lineTo(left + 0.5, top + BOX_H - 0.5);
        ctx.lineTo(left + BRACKET_LEN, top + BOX_H - 0.5);
        // Bottom-right
        ctx.moveTo(left + BOX_W - BRACKET_LEN, top + BOX_H - 0.5);
        ctx.lineTo(left + BOX_W - 0.5, top + BOX_H - 0.5);
        ctx.lineTo(left + BOX_W - 0.5, top + BOX_H - BRACKET_LEN);
        ctx.stroke();

        // Live monospace coordinates rendered cleanly inside corners of the aperture
        const estDepth = (1.05 + ptr.y * 0.38).toFixed(2);
        const xyLabel = `X:${ptr.x.toFixed(2)}  Y:${ptr.y.toFixed(2)}`;
        const zLabel = `Z_EST:${estDepth}m`;
        ctx.font = '500 9px "IBM Plex Mono", ui-monospace, monospace';

        const xyW = Math.ceil(ctx.measureText(xyLabel).width) + 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
        ctx.fillRect(left + 4, top + 3, xyW, 14);
        ctx.fillStyle = 'rgba(241, 245, 249, 0.98)';
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        ctx.fillText(xyLabel, left + 8, top + 6);

        const zW = Math.ceil(ctx.measureText(zLabel).width) + 8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
        ctx.fillRect(left + BOX_W - zW - 4, top + BOX_H - 17, zW, 14);
        ctx.textBaseline = 'bottom';
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(203, 213, 225, 0.98)';
        ctx.fillText(zLabel, left + BOX_W - 8, top + BOX_H - 5);
      }

      if (!reducedMotion || ptr.active) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion && !pointerRef.current.active) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ctx.clearRect(0, 0, stageSizeRef.current.w, stageSizeRef.current.h);
      } else {
        ensureLoop();
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    // Expose safe trigger on stage dataset? Better: keep simple pointer handler ref
    const startIfNeeded = () => ensureLoop();
    stage.addEventListener('pointerenter', startIfNeeded);
    stage.addEventListener('pointermove', startIfNeeded);

    if (!reducedMotion) {
      ensureLoop();
    }

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
      sourceImg.removeEventListener('load', onImageReady);
      imgEl.removeEventListener('load', onImageReady);
      stage.removeEventListener('pointerenter', startIfNeeded);
      stage.removeEventListener('pointermove', startIfNeeded);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const wasActive = pointerRef.current.active;
    pointerRef.current.targetX = nx;
    pointerRef.current.targetY = ny;
    if (!wasActive) {
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    }
    pointerRef.current.active = true;

    const fx = nx.toFixed(2);
    const fy = ny.toFixed(2);
    const fz = `${(1.05 + ny * 0.38).toFixed(2)}m`;
    const prev = lastReadoutRef.current;
    if (!prev.active || prev.x !== fx || prev.y !== fy || prev.z !== fz) {
      const next = { x: fx, y: fy, z: fz, active: true };
      lastReadoutRef.current = next;
      setReadout(next);
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    if (lastReadoutRef.current.active) {
      const next = { ...lastReadoutRef.current, active: false };
      lastReadoutRef.current = next;
      setReadout(next);
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="relative w-full max-w-[540px] cursor-crosshair select-none pt-2 sm:pt-10 lg:max-w-[600px]"
    >
      {/* Classic Engraved Midnight-Slate Topographic Plate (glassmorphism reverted) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-6 sm:top-14"
        style={{
          filter:
            'drop-shadow(0 24px 40px rgba(11, 18, 32, 0.22)) drop-shadow(0 6px 14px rgba(11, 18, 32, 0.12))',
        }}
      >
        <div
          className="relative h-full w-full overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 76% 62% at 50% 34%, #24354E 0%, #131F33 54%, #0B1220 100%)',
            clipPath:
              'polygon(16% 8%, 92% 8%, 100% 18%, 100% 100%, 0 100%, 0 24%)',
          }}
        >
          {/* Fine archival blueprint drafting grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(203, 213, 225, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(203, 213, 225, 0.055) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Subtle engraved topographic elevation contours (nod to DTMPointNet2 LiDAR terrain) */}
          <svg
            viewBox="0 0 600 620"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <g fill="none" strokeLinecap="round">
              {/* Upper-left flowing ridge contours */}
              <path
                d="M-30,190 C55,165 115,215 190,175 C255,140 290,95 360,110 C445,128 505,180 630,140"
                stroke="rgba(216, 195, 152, 0.20)"
                strokeWidth="1"
              />
              <path
                d="M-30,222 C60,194 126,246 208,200 C274,162 315,120 390,136 C470,152 520,204 630,170"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="0.9"
              />
              <path
                d="M-30,256 C68,224 140,278 228,228 C295,188 340,146 418,164 C495,182 536,232 630,202"
                stroke="rgba(216, 195, 152, 0.14)"
                strokeWidth="0.85"
              />
              <path
                d="M-30,292 C78,258 156,310 248,260 C318,222 365,176 445,194 C520,210 554,262 630,234"
                stroke="rgba(148, 163, 184, 0.13)"
                strokeWidth="0.8"
              />
              {/* Mid-flank subtle horizon contours */}
              <path
                d="M-30,360 C72,330 148,378 242,336 C332,296 392,262 490,288 C550,304 590,322 630,306"
                stroke="rgba(148, 163, 184, 0.11)"
                strokeWidth="0.8"
              />
              <path
                d="M-30,398 C82,368 164,412 262,372 C352,336 414,304 508,330 C562,344 598,358 630,344"
                stroke="rgba(216, 195, 152, 0.12)"
                strokeWidth="0.8"
              />
              {/* Lower flanking elevation echoes */}
              <path
                d="M-30,486 C75,456 155,498 250,466 C348,432 425,402 528,430 C575,442 605,456 630,442"
                stroke="rgba(148, 163, 184, 0.12)"
                strokeWidth="0.8"
              />
              <path
                d="M-30,526 C88,498 170,536 268,504 C368,472 440,446 544,474 C584,484 610,496 630,484"
                stroke="rgba(216, 195, 152, 0.11)"
                strokeWidth="0.8"
              />
              {/* Delicate lower-right & mid-left elevation crosshairs clear of labels */}
              <path
                d="M524,458 h12 M530,452 v12 M56,214 h12 M62,208 v12"
                stroke="rgba(216, 195, 152, 0.34)"
                strokeWidth="0.9"
              />
            </g>
          </svg>

          {/* Subtle matte archival slate texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
            }}
          />

          {/* Straight classic brass/slate drafting ticks tucked clear of portrait edges */}
          <div
            className="pointer-events-none absolute right-3.5 top-[26%] h-24 w-2.5 sm:right-5 sm:top-[28%] sm:h-28 sm:w-3"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(216, 195, 152, 0.42) 0 1px, transparent 1px 10px)',
            }}
          />
          <div
            className="pointer-events-none absolute left-3.5 top-[34%] h-20 w-2.5 sm:left-5 sm:top-[32%] sm:h-24 sm:w-3"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, rgba(216, 195, 152, 0.36) 0 1px, transparent 1px 10px)',
            }}
          />
          <div className="pointer-events-none absolute inset-x-[18%] top-[10%] h-[1px] bg-[#D8C398]/30" />
          <div className="pointer-events-none absolute inset-x-[5%] bottom-4 h-[1px] bg-[#D8C398]/22" />

          {/* Minimal monospace edge labels positioned strictly outside silhouette bounds */}
          <span className="font-mono-archival absolute left-3.5 top-[26%] text-[9.5px] tracking-[0.14em] text-[#CBD5E1] sm:left-[18%] sm:top-[12.5%] sm:text-[10px] sm:tracking-[0.16em]">
            X: 26.9124
          </span>
          <div className="font-mono-archival absolute right-[6.5%] top-[12.5%] hidden text-right text-[9.5px] leading-[1.45] tracking-[0.12em] text-[#D8C398]/90 sm:flex sm:flex-col">
            <span>{readout.active ? `X:${readout.x} Y:${readout.y}` : 'SCAN: STANDBY'}</span>
            {readout.active && (
              <span className="text-[#F1F5F9]">DEPTH: {readout.z}</span>
            )}
          </div>
          <span className="font-mono-archival absolute bottom-7 left-2.5 rotate-180 text-[9px] tracking-[0.18em] text-[#CBD5E1]/90 [writing-mode:vertical-rl] sm:bottom-9 sm:left-4 sm:text-[10px]">
            12-DOF SYSTEM
          </span>
          <span className="font-mono-archival absolute bottom-7 right-2.5 text-[9px] tracking-[0.18em] text-[#D8C398]/85 [writing-mode:vertical-rl] sm:bottom-9 sm:right-4 sm:text-[10px]">
            CAD / PERCEPTION
          </span>
        </div>

        {/* Classic inset hairline antique-champagne border tracing the chamfered plate */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <polygon
            points="16,8 92,8 100,18 100,100 0,100 0,24"
            fill="none"
            stroke="rgba(216, 195, 152, 0.34)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
          <polygon
            points="17.2,9.2 91.2,9.2 98.6,18.6 98.6,98.6 1.4,98.6 1.4,24.8"
            fill="none"
            stroke="rgba(203, 213, 225, 0.14)"
            strokeWidth="0.7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Transparent cutout portrait anchored flush to bottom-0, rising above the chamfered plane */}
      <img
        ref={imgRef}
        src={ASSETS.studioPortrait}
        alt="Jaideep Chouhan, Robotics Engineer"
        referrerPolicy="no-referrer"
        draggable={false}
        className="relative z-10 mx-auto block h-auto w-[min(78%,440px)] object-contain object-bottom contrast-[1.03] saturate-[0.96] sm:w-[min(80%,465px)]"
      />

      {/* Full-stage pixel-aligned LiDAR scanline & cursor-driven point-cloud aperture */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
    </div>
  );
}
