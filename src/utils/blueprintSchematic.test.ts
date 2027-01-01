import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildBlueprintGraph,
  findNearestNode,
  pickConnectedTraces,
  sampleTracePoint,
} from './blueprintSchematic';

describe('blueprintSchematic pure helpers', () => {
  it('builds bounded, non-empty responsive graphs across mobile and desktop viewports', () => {
    for (const [w, h] of [
      [390, 780],
      [1440, 760],
      [1920, 820],
    ]) {
      const g = buildBlueprintGraph(w, h);
      assert.ok(g.nodes.length >= 8, `Expected nodes for ${w}x${h}`);
      assert.ok(g.traces.length >= 8, `Expected traces for ${w}x${h}`);
      for (const n of g.nodes) {
        assert.ok(n.x >= 0 && n.x <= w, `Node ${n.id} x out of bounds: ${n.x}`);
        assert.ok(n.y >= 0 && n.y <= h, `Node ${n.id} y out of bounds: ${n.y}`);
        assert.ok(n.traceIds.length >= 1, `Node ${n.id} should connect to at least one trace`);
      }
      for (const t of g.traces) {
        assert.ok(t.totalLength > 0, `Trace ${t.id} should have positive length`);
        assert.ok(g.nodeMap[t.fromId] && g.nodeMap[t.toId], `Trace ${t.id} must link valid nodes`);
      }
    }
  });

  it('samples orthogonal and 45-degree chamfered traces cleanly from start to end', () => {
    const g = buildBlueprintGraph(1440, 760);
    const trace = g.traces.find((t) => t.segments.length > 2) ?? g.traces[0];
    const start = sampleTracePoint(trace, 0);
    const mid = sampleTracePoint(trace, 0.5);
    const end = sampleTracePoint(trace, 1);

    const firstPt = trace.segments[0];
    const lastPt = trace.segments[trace.segments.length - 1];
    assert.ok(Math.hypot(start.x - firstPt.x, start.y - firstPt.y) < 0.01);
    assert.ok(Math.hypot(end.x - lastPt.x, end.y - lastPt.y) < 0.01);
    assert.ok(Number.isFinite(mid.x) && Number.isFinite(mid.y));
    assert.ok(Math.abs(Math.hypot(mid.dx, mid.dy) - 1) < 0.01);
  });

  it('finds nearest node within radius and respects maxDist', () => {
    const g = buildBlueprintGraph(1440, 760);
    const sample = g.nodes[0];
    const hit = findNearestNode(g.nodes, sample.x + 8, sample.y - 6, 40);
    assert.equal(hit?.id, sample.id);

    const miss = findNearestNode(g.nodes, -500, -500, 40);
    assert.equal(miss, null);
  });

  it('picks outward connected traces and excludes incoming trace id', () => {
    const g = buildBlueprintGraph(1440, 760);
    const hub = g.nodes.find((n) => n.traceIds.length >= 3);
    assert.ok(hub, 'Expected at least one multi-branch hub node on desktop');
    const excluded = hub.traceIds[0];
    const outgoing = pickConnectedTraces(g, hub.id, 3, excluded);
    assert.ok(outgoing.length >= 1 && outgoing.length <= 3);
    for (const item of outgoing) {
      assert.notEqual(item.trace.id, excluded);
      assert.ok(item.direction === 1 || item.direction === -1);
    }
  });
});
