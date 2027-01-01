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
    // Full desktop architectural schematic framing the headline and bridging into the portrait plate
    // Upper bus rail (sweeping gracefully above the title and feeding the portrait)
    addNode('u0', 0.03, 0.08, 'anchor');
    addNode('u1', 0.18, 0.08, 'junction');
    addNode('u2', 0.36, 0.12, 'via');
    addNode('u3', 0.49, 0.12, 'junction');
    addNode('u4', 0.62, 0.07, 'via');
    addNode('u5', 0.82, 0.07, 'anchor');
    addNode('u6', 0.96, 0.14, 'anchor');

    // Left perimeter engineering feeder
    addNode('l1', 0.03, 0.28, 'via');
    addNode('l2', 0.06, 0.48, 'junction');
    addNode('l3', 0.04, 0.72, 'via');
    addNode('l4', 0.08, 0.90, 'anchor');

    // Central schematic corridor bridging the hero text column into the midnight-slate plate
    addNode('c0', 0.31, 0.26, 'via');
    addNode('c1', 0.44, 0.26, 'junction');
    addNode('c2', 0.54, 0.21, 'anchor');
    addNode('c3', 0.47, 0.41, 'junction');
    addNode('c4', 0.57, 0.41, 'via');
    addNode('c5', 0.43, 0.59, 'junction');
    addNode('c6', 0.53, 0.64, 'anchor');
    addNode('c7', 0.48, 0.80, 'junction');
    addNode('c8', 0.57, 0.86, 'anchor');

    // Lower return bus under the coordinates row
    addNode('b1', 0.19, 0.82, 'junction');
    addNode('b2', 0.33, 0.88, 'via');
    addNode('b3', 0.25, 0.94, 'anchor');

    // Subtle right outer flank framing the portrait stage
    addNode('r1', 0.96, 0.38, 'via');
    addNode('r2', 0.94, 0.66, 'junction');
    addNode('r3', 0.96, 0.89, 'anchor');

    // Upper horizontal & chamfered bus links
    addTrace('u0', 'u1', 'h-first', true);
    addTrace('u1', 'u2', 'mid-z', true);
    addTrace('u2', 'u3', 'h-first', true);
    addTrace('u3', 'u4', 'mid-z', true);
    addTrace('u4', 'u5', 'h-first', false);
    addTrace('u5', 'u6', 'h-first', false);

    // Left vertical feeders
    addTrace('u0', 'l1', 'v-first', false);
    addTrace('l1', 'l2', 'v-first', false);
    addTrace('l2', 'l3', 'v-first', true);
    addTrace('l3', 'l4', 'v-first', false);

    // Upper-center branch toward portrait top edge
    addTrace('u1', 'c0', 'v-first', false);
    addTrace('u2', 'c0', 'v-first', false);
    addTrace('c0', 'c1', 'h-first', false);
    addTrace('u3', 'c1', 'v-first', true);
    addTrace('c1', 'c2', 'mid-z', true);
    addTrace('u4', 'c2', 'v-first', false);

    // Central active bus feeding straight toward the portrait's chamfered edge
    addTrace('c1', 'c3', 'v-first', true);
    addTrace('c3', 'c4', 'h-first', true);
    addTrace('c3', 'c5', 'v-first', false);
    addTrace('c5', 'c6', 'mid-z', true);
    addTrace('c4', 'c6', 'v-first', false);

    // Lower return corridor bridging coordinates to portrait base
    addTrace('c5', 'c7', 'v-first', true);
    addTrace('c7', 'c8', 'mid-z', true);
    addTrace('l4', 'b1', 'mid-z', false);
    addTrace('b1', 'c7', 'mid-z', true);
    addTrace('b1', 'b2', 'h-first', false);
    addTrace('b2', 'c8', 'h-first', false);
    addTrace('l4', 'b3', 'h-first', false);
    addTrace('b3', 'b2', 'mid-z', false);

    // Quiet right edge vertical rail
    addTrace('u6', 'r1', 'v-first', false);
    addTrace('r1', 'r2', 'v-first', true);
    addTrace('r2', 'r3', 'v-first', false);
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
