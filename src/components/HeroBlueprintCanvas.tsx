import { type RefObject, useEffect, useRef } from 'react';
import {
  type BlueprintGraph,
  type SchematicNode,
  type SchematicTrace,
  buildBlueprintGraph,
  findNearestNode,
  pickConnectedTraces,
  sampleTracePoint,
} from '../utils/blueprintSchematic';

interface SignalPulse {
  traceId: string;
  progress: number;
  speedPx: number;
  direction: 1 | -1;
  tailPx: number;
  source: 'ambient' | 'burst';
  strength: number;
  hopsLeft: number;
}

interface NodePing {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  strength: number;
  kind: 'reticle' | 'diamond';
}

interface HeroBlueprintCanvasProps {
  hostRef: RefObject<HTMLElement | null>;
}

const MAX_PULSES = 20;
const MAX_PINGS = 18;
const TARGET_AMBIENT = 5;
const BURST_COOLDOWN_MS = 100;
const TRIGGER_RADIUS_PX = 195;

// Muted steel-blue engineering trace accent palette
const STEEL_BLUE_RGB = '65, 105, 134';
const STEEL_TIP_RGB = '42, 79, 107';

export function HeroBlueprintCanvas({ hostRef }: HeroBlueprintCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isVisible = true;
    let isPageActive = document.visibilityState === 'visible';
    let rafId = 0;
    let lastTime = 0;
    let lastBurstAt = 0;
    let lastBurstNodeId = '';
    let ambientCursor = 0;

    let graph: BlueprintGraph = buildBlueprintGraph(host.clientWidth || 1280, host.clientHeight || 680);
    const staticCanvas = document.createElement('canvas');
    const staticCtx = staticCanvas.getContext('2d');
    const fadeCanvas = document.createElement('canvas');
    const fadeCtx = fadeCanvas.getContext('2d');
    const pulses: SignalPulse[] = [];
    const pings: NodePing[] = [];

    const drawStaticBlueprint = (targetCtx: CanvasRenderingContext2D, g: BlueprintGraph) => {
      // Base hairline schematic traces
      for (const t of g.traces) {
        if (t.segments.length < 2) continue;
        targetCtx.beginPath();
        targetCtx.moveTo(t.segments[0].x + 0.5, t.segments[0].y + 0.5);
        for (let i = 1; i < t.segments.length; i++) {
          targetCtx.lineTo(t.segments[i].x + 0.5, t.segments[i].y + 0.5);
        }
        targetCtx.lineWidth = t.major ? 1.25 : 0.9;
        targetCtx.strokeStyle = t.major
          ? 'rgba(15, 23, 42, 0.175)'
          : 'rgba(15, 23, 42, 0.105)';
        targetCtx.stroke();

        // Subtle mid-segment steel-blue tick marks on major bus routes
        if (t.major && t.totalLength > 90) {
          const mid = sampleTracePoint(t, 0.5);
          const nx = -mid.dy;
          const ny = mid.dx;
          targetCtx.beginPath();
          targetCtx.moveTo(mid.x - nx * 4, mid.y - ny * 4);
          targetCtx.lineTo(mid.x + nx * 4, mid.y + ny * 4);
          targetCtx.lineWidth = 1;
          targetCtx.strokeStyle = `rgba(${STEEL_BLUE_RGB}, 0.36)`;
          targetCtx.stroke();
        }
      }

      // Crisp geometric blueprint nodes (junction squares, hollow vias, anchor reticles)
      for (const n of g.nodes) {
        if (n.kind === 'junction') {
          targetCtx.fillStyle = '#F3F4F6';
          targetCtx.fillRect(n.x - 4, n.y - 4, 8, 8);
          targetCtx.strokeStyle = 'rgba(51, 65, 85, 0.42)';
          targetCtx.lineWidth = 1;
          targetCtx.strokeRect(n.x - 4 + 0.5, n.y - 4 + 0.5, 7, 7);
          targetCtx.fillStyle = `rgba(${STEEL_BLUE_RGB}, 0.54)`;
          targetCtx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
        } else if (n.kind === 'anchor') {
          // Crosshair schematic anchor mark (zero circular halos)
          targetCtx.strokeStyle = 'rgba(51, 65, 85, 0.40)';
          targetCtx.lineWidth = 1;
          targetCtx.beginPath();
          targetCtx.moveTo(n.x - 6.5, n.y + 0.5);
          targetCtx.lineTo(n.x + 6.5, n.y + 0.5);
          targetCtx.moveTo(n.x + 0.5, n.y - 6.5);
          targetCtx.lineTo(n.x + 0.5, n.y + 6.5);
          targetCtx.stroke();
          targetCtx.fillStyle = `rgba(${STEEL_BLUE_RGB}, 0.52)`;
          targetCtx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
        } else {
          // Compact hollow square via
          targetCtx.fillStyle = '#F3F4F6';
          targetCtx.fillRect(n.x - 2.5, n.y - 2.5, 5, 5);
          targetCtx.strokeStyle = `rgba(${STEEL_BLUE_RGB}, 0.44)`;
          targetCtx.lineWidth = 1;
          targetCtx.strokeRect(n.x - 2.5 + 0.5, n.y - 2.5 + 0.5, 4, 4);
        }
      }
    };

    const drawLegibilityFade = (targetCtx: CanvasRenderingContext2D, w: number, h: number) => {
      // Soft matte attenuation behind headline & CTA copy so foreground typography remains crisp
      const isCompact = w < 640;
      const cx = isCompact ? w * 0.46 : w * 0.22;
      const cy = isCompact ? h * 0.26 : h * 0.43;
      const rx = isCompact ? w * 0.66 : Math.min(440, w * 0.32);
      const grad = targetCtx.createRadialGradient(cx, cy, rx * 0.14, cx, cy, rx);
      grad.addColorStop(0, isCompact ? 'rgba(243, 244, 246, 0.84)' : 'rgba(243, 244, 246, 0.72)');
      grad.addColorStop(0.58, isCompact ? 'rgba(243, 244, 246, 0.38)' : 'rgba(243, 244, 246, 0.28)');
      grad.addColorStop(1, 'rgba(243, 244, 246, 0)');
      targetCtx.fillStyle = grad;
      targetCtx.fillRect(0, 0, w, h);
    };

    const rebuildCaches = (w: number, h: number, dpr: number) => {
      staticCanvas.width = Math.round(w * dpr);
      staticCanvas.height = Math.round(h * dpr);
      if (staticCtx) {
        staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        staticCtx.clearRect(0, 0, w, h);
        drawStaticBlueprint(staticCtx, graph);
      }

      fadeCanvas.width = Math.round(w * dpr);
      fadeCanvas.height = Math.round(h * dpr);
      if (fadeCtx) {
        fadeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        fadeCtx.clearRect(0, 0, w, h);
        drawLegibilityFade(fadeCtx, w, h);
      }
    };

    const spawnPing = (node: SchematicNode, strength: number, kind: 'reticle' | 'diamond') => {
      if (pings.length >= MAX_PINGS) {
        pings.shift();
      }
      pings.push({
        x: node.x,
        y: node.y,
        age: 0,
        maxAge: kind === 'reticle' ? 0.95 : 0.72,
        strength,
        kind,
      });
    };

    const spawnPulse = (
      trace: SchematicTrace,
      direction: 1 | -1,
      source: 'ambient' | 'burst',
      hopsLeft: number,
    ) => {
      if (pulses.length >= MAX_PULSES) return;
      pulses.push({
        traceId: trace.id,
        progress: direction === 1 ? 0 : 1,
        speedPx: source === 'burst' ? 255 : 126 + Math.random() * 44,
        direction,
        tailPx: source === 'burst' ? 110 : 88,
        source,
        strength: source === 'burst' ? 1 : 0.88,
        hopsLeft,
      });
    };

    const seedAmbient = () => {
      if (graph.traces.length === 0) return;
      const majorTraces = graph.traces.filter((t) => t.major);
      const pool = majorTraces.length >= 2 ? majorTraces : graph.traces;
      const activeAmbient = pulses.filter((p) => p.source === 'ambient').length;
      if (activeAmbient >= TARGET_AMBIENT) return;
      const trace = pool[ambientCursor % pool.length];
      ambientCursor += 1;
      const direction: 1 | -1 = ambientCursor % 2 === 0 ? 1 : -1;
      spawnPulse(trace, direction, 'ambient', 1);
      const startNode = direction === 1 ? graph.nodeMap[trace.fromId] : graph.nodeMap[trace.toId];
      if (startNode) spawnPing(startNode, 0.72, 'diamond');
    };

    const renderStatic = () => {
      ctx.clearRect(0, 0, graph.width, graph.height);
      ctx.drawImage(staticCanvas, 0, 0, graph.width, graph.height);
      ctx.drawImage(fadeCanvas, 0, 0, graph.width, graph.height);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      graph = buildBlueprintGraph(w, h);
      rebuildCaches(w, h, dpr);
      pulses.length = 0;
      pings.length = 0;

      if (reducedMotion) {
        renderStatic();
      } else {
        // Seed calm initial pulses so hero feels immediately alive
        seedAmbient();
        seedAmbient();
        seedAmbient();
        seedAmbient();
      }
    };

    const drawPulseTrail = (trace: SchematicTrace, pulse: SignalPulse) => {
      const tailProgress = pulse.tailPx / Math.max(1, trace.totalLength);
      const head = pulse.progress;
      const tail = Math.max(0, Math.min(1, head - pulse.direction * tailProgress));
      const steps = 4;

      const pHead = sampleTracePoint(trace, head);
      for (let i = 0; i < steps; i++) {
        const t0 = tail + ((head - tail) * i) / steps;
        const t1 = tail + ((head - tail) * (i + 1)) / steps;
        const a = sampleTracePoint(trace, t0);
        const b = sampleTracePoint(trace, t1);
        const frac = (i + 1) / steps;
        const alpha = frac * frac * (pulse.source === 'burst' ? 0.86 : 0.62) * pulse.strength;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(${STEEL_BLUE_RGB}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = pulse.source === 'burst' ? 2.3 : 1.85;
        ctx.stroke();
      }

      // Crisp leading signal marker (aligned square node packet)
      const tipAlpha = (pulse.source === 'burst' ? 0.95 : 0.80) * pulse.strength;
      ctx.fillStyle = `rgba(${STEEL_TIP_RGB}, ${tipAlpha.toFixed(3)})`;
      ctx.fillRect(pHead.x - 2.5, pHead.y - 2.5, 5, 5);
      if (pulse.source === 'burst') {
        ctx.strokeStyle = `rgba(${STEEL_BLUE_RGB}, ${(0.55 * pulse.strength).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(pHead.x - 4.5, pHead.y - 4.5, 9, 9);
      }
    };

    const drawPing = (ping: NodePing) => {
      const t = ping.age / ping.maxAge;
      const ease = 1 - Math.pow(1 - t, 3);
      const alpha = (1 - t) * (1 - t * 0.25) * 0.68 * ping.strength;
      if (alpha <= 0.01) return;

      const half = 5 + ease * (ping.kind === 'reticle' ? 22 : 14);
      ctx.save();
      ctx.strokeStyle = `rgba(${STEEL_BLUE_RGB}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = ping.kind === 'reticle' ? 1.35 : 1.1;

      if (ping.kind === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(ping.x, ping.y - half);
        ctx.lineTo(ping.x + half, ping.y);
        ctx.lineTo(ping.x, ping.y + half);
        ctx.lineTo(ping.x - half, ping.y);
        ctx.closePath();
        ctx.stroke();
      } else {
        // Chamfered corner-bracket reticle ping expanding cleanly from triggered node
        const arm = 6;
        const l = ping.x - half;
        const r = ping.x + half;
        const tp = ping.y - half;
        const b = ping.y + half;
        ctx.beginPath();
        // TL
        ctx.moveTo(l, tp + arm);
        ctx.lineTo(l, tp);
        ctx.lineTo(l + arm, tp);
        // TR
        ctx.moveTo(r - arm, tp);
        ctx.lineTo(r, tp);
        ctx.lineTo(r, tp + arm);
        // BL
        ctx.moveTo(l, b - arm);
        ctx.lineTo(l, b);
        ctx.lineTo(l + arm, b);
        // BR
        ctx.moveTo(r - arm, b);
        ctx.lineTo(r, b);
        ctx.lineTo(r, b - arm);
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      if (reducedMotion || !isVisible || !isPageActive) {
        rafId = 0;
        return;
      }

      const dt = lastTime > 0 ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, graph.width, graph.height);
      ctx.drawImage(staticCanvas, 0, 0, graph.width, graph.height);

      // Update & draw traveling steel-blue signal pulses
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        const trace = graph.traceMap[p.traceId];
        if (!trace) {
          pulses.splice(i, 1);
          continue;
        }
        p.progress += (p.direction * p.speedPx * dt) / Math.max(1, trace.totalLength);
        drawPulseTrail(trace, p);

        if (p.progress >= 1 || p.progress <= 0) {
          const endNodeId = p.direction === 1 ? trace.toId : trace.fromId;
          const endNode = graph.nodeMap[endNodeId];
          pulses.splice(i, 1);
          if (endNode) {
            spawnPing(endNode, p.source === 'burst' ? 0.72 : 0.45, 'diamond');
            if (p.hopsLeft > 0) {
              const nextOptions = pickConnectedTraces(graph, endNode.id, 1, trace.id);
              if (nextOptions.length > 0) {
                spawnPulse(
                  nextOptions[0].trace,
                  nextOptions[0].direction,
                  p.source,
                  p.hopsLeft - 1,
                );
              }
            }
          }
        }
      }

      // Maintain calm ambient motion
      if (pulses.filter((p) => p.source === 'ambient').length < TARGET_AMBIENT) {
        seedAmbient();
      }

      // Update & draw expanding node pings
      for (let i = pings.length - 1; i >= 0; i--) {
        const ping = pings[i];
        ping.age += dt;
        if (ping.age >= ping.maxAge) {
          pings.splice(i, 1);
          continue;
        }
        drawPing(ping);
      }

      // Soften gently behind left headline/CTA text block
      ctx.drawImage(fadeCanvas, 0, 0, graph.width, graph.height);

      rafId = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!reducedMotion && isVisible && isPageActive && rafId === 0) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastBurstAt < BURST_COOLDOWN_MS) return;

      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const node = findNearestNode(graph.nodes, x, y, TRIGGER_RADIUS_PX);
      if (!node) return;
      if (node.id === lastBurstNodeId && now - lastBurstAt < 460) return;

      lastBurstAt = now;
      lastBurstNodeId = node.id;

      spawnPing(node, 0.95, 'reticle');
      const outgoing = pickConnectedTraces(graph, node.id, 3);
      for (const item of outgoing) {
        spawnPulse(item.trace, item.direction, 'burst', 0);
      }
      ensureLoop();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        pulses.length = 0;
        pings.length = 0;
        renderStatic();
      } else {
        seedAmbient();
        ensureLoop();
      }
    };

    const handleVisibilityChange = () => {
      isPageActive = document.visibilityState === 'visible';
      if (isPageActive) {
        ensureLoop();
      } else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          ensureLoop();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(host);

    motionQuery.addEventListener('change', handleMotionChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    host.addEventListener('pointermove', handlePointerMove, { passive: true });

    resize();
    ensureLoop();

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      host.removeEventListener('pointermove', handlePointerMove);
    };
  }, [hostRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-blueprint-ready="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
