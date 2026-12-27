import * as THREE from 'three';
import { BeadKind } from '../types/rosary';

export interface BeadLayoutNode {
  id: string;
  kind: BeadKind;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  radius: number;
  decadeIndex: number; // 0 = pendant, 1..5 = decades, 6 = medallion
  orderIndex: number;
}

export interface ChainSegment {
  from: THREE.Vector3;
  to: THREE.Vector3;
}

export interface RosaryLayoutData {
  nodes: BeadLayoutNode[];
  nodeMap: Map<string, BeadLayoutNode>;
  chains: ChainSegment[];
}

/**
 * Generates an authentic, gracefully proportioned 3D Santo Rosario geometry:
 * - Sculpted Crucifix at the base of the pendant
 * - Pendant beads: Padre Nuestro -> 3 Avemarías -> Gloria bead
 * - Ornate Central Medallion joining the pendant and the 5-decade garland
 * - Smooth pear/oval 5-decade crown (55 beads: 5 large Mystery beads + 50 Ave María beads)
 *   arranged with realistic spacing between decades and subtle 3D organic wave depth.
 */
export function generateRosaryLayout(): RosaryLayoutData {
  const nodes: BeadLayoutNode[] = [];
  const nodeMap = new Map<string, BeadLayoutNode>();
  const chains: ChainSegment[] = [];

  const register = (node: BeadLayoutNode) => {
    nodes.push(node);
    nodeMap.set(node.id, node);
  };

  let order = 0;

  // --- 1. PENDANT (vertical drop below medallion at y = -2.1) ---
  const medallionPos = new THREE.Vector3(0, -2.15, 0.25);

  const crucifixPos = new THREE.Vector3(0, -6.55, 0.05);
  register({
    id: 'crucifix',
    kind: 'crucifix',
    position: crucifixPos,
    tangent: new THREE.Vector3(0, 1, 0),
    radius: 0.72,
    decadeIndex: 0,
    orderIndex: order++,
  });

  const introOfPos = new THREE.Vector3(0, -5.1, 0.12);
  register({
    id: 'intro-of',
    kind: 'large',
    position: introOfPos,
    tangent: new THREE.Vector3(0, 1, 0),
    radius: 0.31,
    decadeIndex: 0,
    orderIndex: order++,
  });

  const introHm1Pos = new THREE.Vector3(0, -4.35, 0.16);
  const introHm2Pos = new THREE.Vector3(0, -3.82, 0.19);
  const introHm3Pos = new THREE.Vector3(0, -3.29, 0.21);

  [introHm1Pos, introHm2Pos, introHm3Pos].forEach((pos, i) => {
    register({
      id: `intro-hm-${i + 1}`,
      kind: 'small',
      position: pos,
      tangent: new THREE.Vector3(0, 1, 0),
      radius: 0.22,
      decadeIndex: 0,
      orderIndex: order++,
    });
  });

  const introGloryPos = new THREE.Vector3(0, -2.72, 0.23);
  register({
    id: 'intro-glory',
    kind: 'large',
    position: introGloryPos,
    tangent: new THREE.Vector3(0, 1, 0),
    radius: 0.28,
    decadeIndex: 0,
    orderIndex: order++,
  });

  // Pendant chains
  chains.push(
    { from: new THREE.Vector3(0, -5.85, 0.08), to: introOfPos },
    { from: introOfPos, to: introHm1Pos },
    { from: introHm1Pos, to: introHm2Pos },
    { from: introHm2Pos, to: introHm3Pos },
    { from: introHm3Pos, to: introGloryPos },
    { from: introGloryPos, to: medallionPos }
  );

  // --- 2. CENTRAL MEDALLION ---
  register({
    id: 'medallion',
    kind: 'medallion',
    position: medallionPos,
    tangent: new THREE.Vector3(0, 1, 0),
    radius: 0.48,
    decadeIndex: 6,
    orderIndex: order++,
  });

  // --- 3. 5-DECADE CROWN LOOP ---
  // Parametric smooth teardrop/cathedral oval starting at bottom (medallion) and going counter-clockwise
  // t in [0, 1], where t=0 and t=1 meet at medallionPos.
  const evaluateLoop = (t: number): THREE.Vector3 => {
    // Angle starts at -PI/2 (bottom/medallion) and sweeps full 2*PI counter-clockwise
    const theta = -Math.PI / 2 + t * Math.PI * 2;
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);

    // Slightly wider at the top shoulders, gently tapering toward the medallion at bottom
    const taper = 1.0 + 0.14 * sinT;
    const rx = 5.45 * taper;
    const ry = 4.95;

    const x = rx * cosT;
    // Shift center upward so bottom point (theta = -PI/2, sinT = -1) lands cleanly at medallionPos.y
    const y = medallionPos.y + ry + ry * sinT;
    // Graceful subtle 3D organic wave for depth
    const z = 0.25 * Math.cos(t * Math.PI * 2) + 0.35 * Math.sin(t * Math.PI * 4) * Math.sin(t * Math.PI);

    return new THREE.Vector3(x, y, z);
  };

  // Compute arc-length lookup table so beads have uniform physical spacing along the curve
  const SAMPLES = 1200;
  const arcLengths: number[] = [0];
  let prevPt = evaluateLoop(0);
  for (let i = 1; i <= SAMPLES; i++) {
    const pt = evaluateLoop(i / SAMPLES);
    arcLengths.push(arcLengths[i - 1] + pt.distanceTo(prevPt));
    prevPt = pt;
  }
  const totalLength = arcLengths[SAMPLES];

  const pointAtFraction = (u: number): { pos: THREE.Vector3; tangent: THREE.Vector3 } => {
    const targetLen = THREE.MathUtils.clamp(u, 0, 1) * totalLength;
    let lo = 0;
    let hi = SAMPLES;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (arcLengths[mid] < targetLen) lo = mid + 1;
      else hi = mid;
    }
    const t = lo / SAMPLES;
    const pos = evaluateLoop(t);
    const ahead = evaluateLoop(Math.min(1, t + 0.002));
    const behind = evaluateLoop(Math.max(0, t - 0.002));
    const tangent = ahead.sub(behind).normalize();
    return { pos, tangent };
  };

  // Weighted spacing units around the loop so decades are visibly grouped with clear gaps around large Mystery beads:
  // Margin from medallion -> [gap, Large Bead, gap, 10 small beads tightly spaced] x 5 -> margin back to medallion
  interface LoopSlot {
    id: string;
    kind: 'large' | 'small';
    decadeIndex: number;
    weightBefore: number;
  }

  const slots: LoopSlot[] = [];
  for (let d = 1; d <= 5; d++) {
    slots.push({
      id: `d${d}-of`,
      kind: 'large',
      decadeIndex: d,
      weightBefore: d === 1 ? 2.5 : 1.95,
    });
    for (let h = 1; h <= 10; h++) {
      slots.push({
        id: `d${d}-hm-${h}`,
        kind: 'small',
        decadeIndex: d,
        weightBefore: h === 1 ? 1.85 : 0.96,
      });
    }
  }

  const trailingWeight = 2.5;
  const totalWeight = slots.reduce((acc, s) => acc + s.weightBefore, 0) + trailingWeight;

  let accumWeight = 0;
  let prevChainAnchor = medallionPos;

  for (const slot of slots) {
    accumWeight += slot.weightBefore;
    const u = accumWeight / totalWeight;
    const { pos, tangent } = pointAtFraction(u);

    register({
      id: slot.id,
      kind: slot.kind,
      position: pos,
      tangent,
      radius: slot.kind === 'large' ? 0.34 : 0.225,
      decadeIndex: slot.decadeIndex,
      orderIndex: order++,
    });

    chains.push({ from: prevChainAnchor, to: pos });
    prevChainAnchor = pos;
  }

  // Close the loop back into the central medallion
  chains.push({ from: prevChainAnchor, to: medallionPos });

  return { nodes, nodeMap, chains };
}
