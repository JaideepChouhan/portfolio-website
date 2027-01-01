export interface Point {
  x: number;
  y: number;
}

export type NodeKind = 'junction' | 'via' | 'anchor';

export interface SchematicNode {
  id: string;
  x: number;
  y: number;
  kind: NodeKind;
  traceIds: string[];
}

export interface SchematicTrace {
  id: string;
  fromId: string;
  toId: string;
  segments: Point[];
  segmentLengths: number[];
  totalLength: number;
  major: boolean;
}

export interface BlueprintGraph {
  width: number;
  height: number;
  nodes: SchematicNode[];
  traces: SchematicTrace[];
  nodeMap: Record<string, SchematicNode>;
  traceMap: Record<string, SchematicTrace>;
}

function makeChamferPath(a: Point, b: Point, mode: 'h-first' | 'v-first' | 'mid-z'): Point[] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);

  if (adx < 1 || ady < 1 || Math.abs(adx - ady) < 1) {
    return [{ x: a.x, y: a.y }, { x: b.x, y: b.y }];
  }

  const sx = dx >= 0 ? 1 : -1;
  const sy = dy >= 0 ? 1 : -1;

  if (mode === 'mid-z' && adx > ady * 1.1) {
    // Horizontal run -> 45-degree diagonal bend -> horizontal run
    const diag = ady;
    const lead = (adx - diag) * 0.5;
    return [
      { x: a.x, y: a.y },
      { x: a.x + sx * lead, y: a.y },
      { x: a.x + sx * (lead + diag), y: b.y },
      { x: b.x, y: b.y },
    ];
  }

  const diag = Math.min(adx, ady) * 0.45;
  if (mode === 'h-first') {
    const p1 = { x: b.x - sx * diag, y: a.y };
    const p2 = { x: b.x, y: a.y + sy * diag };
    return [{ x: a.x, y: a.y }, p1, p2, { x: b.x, y: b.y }];
  }

  const p1 = { x: a.x, y: b.y - sy * diag };
  const p2 = { x: a.x + sx * diag, y: b.y };
  return [{ x: a.x, y: a.y }, p1, p2, { x: b.x, y: b.y }];
}

function measureSegments(segments: Point[]): { segmentLengths: number[]; totalLength: number } {
  const segmentLengths: number[] = [];
  let totalLength = 0;
  for (let i = 0; i < segments.length - 1; i++) {
    const len = Math.hypot(segments[i + 1].x - segments[i].x, segments[i + 1].y - segments[i].y);
    segmentLengths.push(len);
    totalLength += len;
  }
  return { segmentLengths, totalLength };
}

/**
 * Generates a deterministic, responsive orthogonal + 45-degree blueprint schematic
 * tailored to the hero container dimensions.
 */
export function buildBlueprintGraph(width: number, height: number): BlueprintGraph {
  const w = Math.max(320, Math.round(width));
  const h = Math.max(320, Math.round(height));
  const isCompact = w < 640;

  const nodes: SchematicNode[] = [];
  const traces: SchematicTrace[] = [];
  const nodeMap: Record<string, SchematicNode> = {};
  const traceMap: Record<string, SchematicTrace> = {};

  const addNode = (id: string, nx: number, ny: number, kind: NodeKind): SchematicNode => {
    const node: SchematicNode = {
      id,
      x: Math.round(nx * w),
      y: Math.round(ny * h),
      kind,
      traceIds: [],
    };
    nodes.push(node);
    nodeMap[id] = node;
    return node;
  };

  const addTrace = (
    fromId: string,
    toId: string,
    mode: 'h-first' | 'v-first' | 'mid-z',
    major = false,
  ) => {
    const a = nodeMap[fromId];
    const b = nodeMap[toId];
    if (!a || !b) return;
    const id = `t_${fromId}_${toId}`;
    const segments = makeChamferPath(a, b, mode);
    const { segmentLengths, totalLength } = measureSegments(segments);
    if (totalLength < 4) return;
    const trace: SchematicTrace = {
      id,
      fromId,
      toId,
      segments,
      segmentLengths,
      totalLength,
      major,
    };
    traces.push(trace);
    traceMap[id] = trace;
    a.traceIds.push(id);
    b.traceIds.push(id);
  };

  if (isCompact) {
    // Clean perimeter-framed schematic tailored for narrow 390px mobile hero
    // Top rail sits strictly above eyebrow text; side feeders stay in the outer margins
    addNode('m_tl', 0.05, 0.022, 'anchor');
    addNode('m_tm', 0.54, 0.022, 'via');
    addNode('m_tr', 0.95, 0.06, 'anchor');
    addNode('m_l1', 0.035, 0.24, 'via');
    addNode('m_r1', 0.96, 0.22, 'junction');
    addNode('m_l2', 0.045, 0.42, 'via');
    addNode('m_r2', 0.955, 0.42, 'anchor');
    addNode('m_c1', 0.52, 0.535, 'junction');
    addNode('m_b1', 0.12, 0.59, 'anchor');
    addNode('m_b2', 0.88, 0.585, 'via');

    addTrace('m_tl', 'm_tm', 'h-first', true);
    addTrace('m_tm', 'm_tr', 'mid-z', false);
    addTrace('m_tl', 'm_l1', 'v-first', false);
    addTrace('m_tr', 'm_r1', 'v-first', true);
    addTrace('m_r1', 'm_r2', 'v-first', true);
    addTrace('m_l1', 'm_l2', 'v-first', false);
    addTrace('m_l2', 'm_b1', 'v-first', true);
    addTrace('m_b1', 'm_c1', 'mid-z', true);
    addTrace('m_r2', 'm_b2', 'v-first', false);
    addTrace('m_c1', 'm_b2', 'mid-z', false);
  } else {
    // Balanced full-bleed desktop circuit spanning left wing, center portrait corridor, and right wing
    // Top bus rail running evenly across the full hero width
    addNode('u0', 0.025, 0.09, 'anchor');
    addNode('u1', 0.14, 0.09, 'junction');
    addNode('u2', 0.27, 0.13, 'via');
    addNode('u3', 0.41, 0.09, 'junction');
    addNode('u4', 0.56, 0.09, 'via');
    addNode('u5', 0.71, 0.13, 'junction');
    addNode('u6', 0.85, 0.09, 'via');
    addNode('u7', 0.975, 0.09, 'anchor');

    // Left outer wing & feeder bus
    addNode('l0', 0.025, 0.30, 'via');
    addNode('l1', 0.055, 0.50, 'junction');
    addNode('l2', 0.03, 0.73, 'via');
    addNode('l3', 0.06, 0.91, 'anchor');
    addNode('lm1', 0.17, 0.28, 'via');
    addNode('lm2', 0.22, 0.44, 'junction');
    addNode('lm3', 0.16, 0.64, 'anchor');
    addNode('lm4', 0.24, 0.81, 'junction');

    // Center corridor weaving cleanly behind masthead & portrait
    addNode('c0', 0.34, 0.25, 'via');
    addNode('c1', 0.46, 0.25, 'junction');
    addNode('c2', 0.61, 0.25, 'junction');
    addNode('c3', 0.37, 0.46, 'junction');
    addNode('c4', 0.50, 0.42, 'via');
    addNode('c5', 0.63, 0.47, 'junction');
    addNode('c6', 0.41, 0.69, 'via');
    addNode('c7', 0.59, 0.69, 'via');
    addNode('c8', 0.49, 0.86, 'anchor');

    // Right outer wing & feeder bus (mirroring left balance with slight architectural asymmetry)
    addNode('rm1', 0.81, 0.27, 'via');
    addNode('rm2', 0.77, 0.46, 'junction');
    addNode('rm3', 0.84, 0.66, 'anchor');
    addNode('rm4', 0.75, 0.83, 'junction');
    addNode('r0', 0.975, 0.31, 'via');
    addNode('r1', 0.945, 0.52, 'junction');
    addNode('r2', 0.97, 0.74, 'via');
    addNode('r3', 0.94, 0.91, 'anchor');

    // Lower return rail tying left, center, and right wings cohesively
    addNode('b1', 0.35, 0.88, 'via');
    addNode('b2', 0.64, 0.88, 'via');

    // Upper horizontal & chamfered bus links
    addTrace('u0', 'u1', 'h-first', true);
    addTrace('u1', 'u2', 'mid-z', false);
    addTrace('u2', 'u3', 'mid-z', true);
    addTrace('u3', 'u4', 'h-first', true);
    addTrace('u4', 'u5', 'mid-z', true);
    addTrace('u5', 'u6', 'mid-z', false);
    addTrace('u6', 'u7', 'h-first', true);

    // Left outer feeders & internal cross-links
    addTrace('u0', 'l0', 'v-first', false);
    addTrace('l0', 'l1', 'v-first', true);
    addTrace('l1', 'l2', 'v-first', false);
    addTrace('l2', 'l3', 'v-first', false);
    addTrace('u1', 'lm1', 'v-first', true);
    addTrace('l0', 'lm1', 'h-first', false);
    addTrace('lm1', 'lm2', 'mid-z', false);
    addTrace('l1', 'lm2', 'h-first', true);
    addTrace('lm2', 'lm3', 'v-first', false);
    addTrace('l2', 'lm3', 'mid-z', true);
    addTrace('lm3', 'lm4', 'mid-z', false);
    addTrace('l3', 'lm4', 'h-first', true);

    // Left-to-center bridge
    addTrace('u2', 'c0', 'v-first', false);
    addTrace('lm1', 'c0', 'h-first', false);
    addTrace('lm2', 'c3', 'mid-z', true);
    addTrace('lm4', 'b1', 'mid-z', true);

    // Center corridor traces
    addTrace('c0', 'c1', 'h-first', true);
    addTrace('u3', 'c1', 'v-first', false);
    addTrace('u4', 'c2', 'v-first', true);
    addTrace('c1', 'c2', 'h-first', false);
    addTrace('c1', 'c3', 'v-first', false);
    addTrace('c1', 'c4', 'mid-z', true);
    addTrace('c2', 'c4', 'mid-z', false);
    addTrace('c2', 'c5', 'v-first', true);
    addTrace('c3', 'c4', 'h-first', false);
    addTrace('c4', 'c5', 'h-first', false);
    addTrace('c3', 'c6', 'v-first', true);
    addTrace('c5', 'c7', 'v-first', true);
    addTrace('c6', 'c7', 'h-first', false);
    addTrace('c6', 'c8', 'mid-z', false);
    addTrace('c7', 'c8', 'mid-z', true);

    // Center-to-right bridge
    addTrace('u5', 'rm1', 'v-first', false);
    addTrace('c2', 'rm1', 'h-first', false);
    addTrace('c5', 'rm2', 'mid-z', true);
    addTrace('b2', 'rm4', 'mid-z', true);

    // Right outer feeders & internal cross-links
    addTrace('u6', 'rm1', 'v-first', true);
    addTrace('u7', 'r0', 'v-first', false);
    addTrace('r0', 'rm1', 'h-first', false);
    addTrace('r0', 'r1', 'v-first', true);
    addTrace('r1', 'r2', 'v-first', false);
    addTrace('r2', 'r3', 'v-first', false);
    addTrace('rm1', 'rm2', 'mid-z', false);
    addTrace('r1', 'rm2', 'h-first', true);
    addTrace('rm2', 'rm3', 'v-first', false);
    addTrace('r2', 'rm3', 'mid-z', true);
    addTrace('rm3', 'rm4', 'mid-z', false);
    addTrace('r3', 'rm4', 'h-first', true);

    // Bottom rail connecting left, center & right
    addTrace('b1', 'c8', 'h-first', true);
    addTrace('c8', 'b2', 'h-first', false);
    addTrace('c6', 'b1', 'v-first', false);
    addTrace('c7', 'b2', 'v-first', false);
  }

  return { width: w, height: h, nodes, traces, nodeMap, traceMap };
}

/**
 * Samples position and unit direction tangent at normalized progress [0..1] along a trace.
 */
export function sampleTracePoint(
  trace: SchematicTrace,
  progress: number,
): { x: number; y: number; dx: number; dy: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  const target = clamped * trace.totalLength;
  let acc = 0;

  for (let i = 0; i < trace.segmentLengths.length; i++) {
    const segLen = trace.segmentLengths[i];
    const p0 = trace.segments[i];
    const p1 = trace.segments[i + 1];
    if (acc + segLen >= target || i === trace.segmentLengths.length - 1) {
      const localT = segLen > 0 ? Math.max(0, Math.min(1, (target - acc) / segLen)) : 0;
      const dx = segLen > 0 ? (p1.x - p0.x) / segLen : 1;
      const dy = segLen > 0 ? (p1.y - p0.y) / segLen : 0;
      return {
        x: p0.x + (p1.x - p0.x) * localT,
        y: p0.y + (p1.y - p0.y) * localT,
        dx,
        dy,
      };
    }
    acc += segLen;
  }

  const last = trace.segments[trace.segments.length - 1];
  return { x: last.x, y: last.y, dx: 1, dy: 0 };
}

/**
 * Finds the nearest schematic node within maxDist pixels of (x, y).
 */
export function findNearestNode(
  nodes: SchematicNode[],
  x: number,
  y: number,
  maxDist: number,
): SchematicNode | null {
  let best: SchematicNode | null = null;
  let bestSq = maxDist * maxDist;
  for (const node of nodes) {
    const dx = node.x - x;
    const dy = node.y - y;
    const sq = dx * dx + dy * dy;
    if (sq <= bestSq) {
      bestSq = sq;
      best = node;
    }
  }
  return best;
}

/**
 * Returns connected traces radiating outward from nodeId along with their travel direction.
 */
export function pickConnectedTraces(
  graph: BlueprintGraph,
  nodeId: string,
  maxCount: number,
  excludeTraceId?: string,
): Array<{ trace: SchematicTrace; direction: 1 | -1 }> {
  const node = graph.nodeMap[nodeId];
  if (!node || maxCount <= 0) return [];
  const candidates: Array<{ trace: SchematicTrace; direction: 1 | -1 }> = [];
  for (const tid of node.traceIds) {
    if (tid === excludeTraceId) continue;
    const trace = graph.traceMap[tid];
    if (!trace) continue;
    candidates.push({
      trace,
      direction: trace.fromId === nodeId ? 1 : -1,
    });
  }
  return candidates.slice(0, maxCount);
}
