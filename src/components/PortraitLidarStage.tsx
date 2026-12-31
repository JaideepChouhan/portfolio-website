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
      {/* Asymmetric Chamfered Slate-Graphite Architectural Plane (zero circles/arcs/rings) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 top-6 sm:top-14"
        style={{
          backgroundColor: '#1E293B',
          clipPath: 'polygon(16% 8%, 92% 8%, 100% 18%, 100% 100%, 0 100%, 0 24%)',
        }}
      >
        {/* Straight horizontal tick scales tucked clear of portrait edges */}
        <div
          className="pointer-events-none absolute right-3.5 top-[24%] h-24 w-2.5 sm:right-5 sm:top-[25%] sm:h-28 sm:w-3"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(148,163,184,0.45) 0 1px, transparent 1px 10px)',
          }}
        />
        <div
          className="pointer-events-none absolute left-3.5 top-[34%] h-20 w-2.5 sm:left-5 sm:top-[30%] sm:h-24 sm:w-3"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(148,163,184,0.4) 0 1px, transparent 1px 10px)',
          }}
        />
        <div className="pointer-events-none absolute inset-x-[18%] top-[10%] h-[1px] bg-[#94A3B8]/30" />
        <div className="pointer-events-none absolute inset-x-[5%] bottom-4 h-[1px] bg-[#94A3B8]/20" />

        {/* Minimal monospace edge labels positioned strictly outside silhouette bounds */}
        <span className="font-mono-archival absolute left-3.5 top-[26%] text-[9.5px] tracking-[0.14em] text-[#94A3B8] sm:left-[18%] sm:top-[12.5%] sm:text-[10px] sm:tracking-[0.16em]">
          X: 26.9124
        </span>
        <div className="font-mono-archival absolute right-[6.5%] top-[12.5%] hidden text-right text-[9.5px] leading-[1.45] tracking-[0.12em] text-[#94A3B8] sm:flex sm:flex-col">
          <span>{readout.active ? `X:${readout.x} Y:${readout.y}` : 'SCAN: STANDBY'}</span>
          {readout.active && (
            <span className="text-[#CBD5E1]">DEPTH: {readout.z}</span>
          )}
        </div>
        <span className="font-mono-archival absolute bottom-7 left-2.5 rotate-180 text-[9px] tracking-[0.18em] text-[#94A3B8] [writing-mode:vertical-rl] sm:bottom-9 sm:left-4 sm:text-[10px]">
          12-DOF SYSTEM
        </span>
        <span className="font-mono-archival absolute bottom-7 right-2.5 text-[9px] tracking-[0.18em] text-[#94A3B8] [writing-mode:vertical-rl] sm:bottom-9 sm:right-4 sm:text-[10px]">
          CAD / PERCEPTION
        </span>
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
