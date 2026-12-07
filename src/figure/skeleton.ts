export interface Point { x: number; y: number }

export type Joint =
  | 'head' | 'shoulderNear' | 'shoulderFar'
  | 'elbowNear' | 'handNear' | 'elbowFar' | 'handFar'
  | 'hipNear' | 'hipFar'
  | 'kneeNear' | 'ankleNear' | 'toeNear'
  | 'kneeFar' | 'ankleFar' | 'toeFar';

export type Pose = Record<Joint, Point>;

export type Bone =
  | 'torso' | 'shoulders' | 'hips'
  | 'upperArmNear' | 'forearmNear' | 'upperArmFar' | 'forearmFar'
  | 'thighNear' | 'shinNear' | 'footNear'
  | 'thighFar' | 'shinFar' | 'footFar';

export const FAR_BONES: Bone[] = ['upperArmFar', 'forearmFar', 'thighFar', 'shinFar', 'footFar'];

export const VIEWBOX_SIZE = 200;
export const GROUND_Y = 185;
export const FOOT_CLEARANCE = 7;
export const HEAD_RADIUS = 11;

export const BONE_LENGTHS = { torso: 50, neck: 16, upperArm: 28, forearm: 27, thigh: 46, shin: 44, foot: 14 };

export interface PoseAngles {
  hipX: number;
  hipY?: number;
  torso: number;
  head?: number;
  upperArmNear: number;
  forearmNear: number;
  upperArmFar: number;
  forearmFar: number;
  thighNear: number;
  shinNear: number;
  footNear: number;
  thighFar: number;
  shinFar: number;
  footFar: number;
  shoulderWidth?: number;
  hipWidth?: number;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

function extend(from: Point, angleDeg: number, length: number): Point {
  return { x: from.x + length * Math.cos(toRad(angleDeg)), y: from.y + length * Math.sin(toRad(angleDeg)) };
}

export function pose(a: PoseAngles): Pose {
  const L = BONE_LENGTHS;
  const hipMid: Point = { x: a.hipX, y: a.hipY ?? 0 };
  const shoulderMid = extend(hipMid, a.torso, L.torso);
  const head = extend(shoulderMid, a.head ?? a.torso, L.neck);
  const sw = (a.shoulderWidth ?? 0) / 2;
  const hw = (a.hipWidth ?? 0) / 2;

  const shoulderNear = { x: shoulderMid.x - sw, y: shoulderMid.y };
  const shoulderFar = { x: shoulderMid.x + sw, y: shoulderMid.y };
  const hipNear = { x: hipMid.x - hw, y: hipMid.y };
  const hipFar = { x: hipMid.x + hw, y: hipMid.y };

  const elbowNear = extend(shoulderNear, a.upperArmNear, L.upperArm);
  const handNear = extend(elbowNear, a.forearmNear, L.forearm);
  const elbowFar = extend(shoulderFar, a.upperArmFar, L.upperArm);
  const handFar = extend(elbowFar, a.forearmFar, L.forearm);

  const kneeNear = extend(hipNear, a.thighNear, L.thigh);
  const ankleNear = extend(kneeNear, a.shinNear, L.shin);
  const toeNear = extend(ankleNear, a.footNear, L.foot);
  const kneeFar = extend(hipFar, a.thighFar, L.thigh);
  const ankleFar = extend(kneeFar, a.shinFar, L.shin);
  const toeFar = extend(ankleFar, a.footFar, L.foot);

  const p: Pose = {
    head, shoulderNear, shoulderFar, elbowNear, handNear, elbowFar, handFar,
    hipNear, hipFar, kneeNear, ankleNear, toeNear, kneeFar, ankleFar, toeFar,
  };

  if (a.hipY !== undefined) return p;

  let maxY = -Infinity;
  for (const [joint, pt] of Object.entries(p) as [Joint, Point][]) {
    if (joint !== 'head') maxY = Math.max(maxY, pt.y);
  }
  const dy = GROUND_Y - FOOT_CLEARANCE - maxY;
  const grounded = {} as Pose;
  for (const [joint, pt] of Object.entries(p) as [Joint, Point][]) {
    grounded[joint] = { x: pt.x, y: pt.y + dy };
  }
  return grounded;
}

const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function boneEnds(p: Pose, bone: Bone): [Point, Point] {
  switch (bone) {
    case 'torso': return [mid(p.hipNear, p.hipFar), mid(p.shoulderNear, p.shoulderFar)];
    case 'shoulders': return [p.shoulderNear, p.shoulderFar];
    case 'hips': return [p.hipNear, p.hipFar];
    case 'upperArmNear': return [p.shoulderNear, p.elbowNear];
    case 'forearmNear': return [p.elbowNear, p.handNear];
    case 'upperArmFar': return [p.shoulderFar, p.elbowFar];
    case 'forearmFar': return [p.elbowFar, p.handFar];
    case 'thighNear': return [p.hipNear, p.kneeNear];
    case 'shinNear': return [p.kneeNear, p.ankleNear];
    case 'footNear': return [p.ankleNear, p.toeNear];
    case 'thighFar': return [p.hipFar, p.kneeFar];
    case 'shinFar': return [p.kneeFar, p.ankleFar];
    case 'footFar': return [p.ankleFar, p.toeFar];
  }
}

const fmt = (n: number) => String(Number(n.toFixed(1)));

export function bonePath(p: Pose, bone: Bone, from = 0, to = 1): string {
  const [a, b] = boneEnds(p, bone);
  const at = (t: number): Point => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const s = at(from);
  const e = at(to);
  return `M${fmt(s.x)} ${fmt(s.y)} L${fmt(e.x)} ${fmt(e.y)}`;
}

export interface Target { bone: Bone; from?: number; to?: number }

export interface FigureSpec {
  view: 'side' | 'front';
  keyframes: Pose[];
  targets: Target[];
  arrow?: { from: Point; to: Point };
}

const TRANSITION_SEC = 1.6;
const HOLD_SEC = 0.8;

export function timeline(n: number): { indices: number[]; keyTimes: number[]; durationSec: number } {
  if (n <= 1) return { indices: [0], keyTimes: [0], durationSec: 0 };
  const indices = [0];
  const times = [0];
  let t = 0;
  for (let i = 1; i <= n; i++) {
    const target = i % n;
    t += TRANSITION_SEC;
    indices.push(target);
    times.push(t);
    if (i < n) {
      t += HOLD_SEC;
      indices.push(target);
      times.push(t);
    }
  }
  return { indices, keyTimes: times.map((x) => Number((x / t).toFixed(4))), durationSec: Number(t.toFixed(4)) };
}

/** Épaisseur du trait des os (figure.css) et rayon de demi-flèche du marqueur. */
export const STROKE_WIDTH = 13;
export const ARROW_PAD = 8;
export const FRAME_MARGIN = 4;

export interface Box { minX: number; minY: number; maxX: number; maxY: number }
export interface Frame { x: number; y: number; size: number }

/** Boîte englobante de tout ce que la figure dessine, sur toutes les positions, avec la ligne du sol. */
export function figureBox(spec: FigureSpec): Box {
  const half = STROKE_WIDTH / 2;
  const box: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: GROUND_Y };
  const grow = (p: Point, r: number) => {
    box.minX = Math.min(box.minX, p.x - r);
    box.maxX = Math.max(box.maxX, p.x + r);
    box.minY = Math.min(box.minY, p.y - r);
    box.maxY = Math.max(box.maxY, p.y + r);
  };
  for (const kf of spec.keyframes) {
    for (const [joint, pt] of Object.entries(kf) as [Joint, Point][]) {
      grow(pt, joint === 'head' ? HEAD_RADIUS : half);
    }
  }
  if (spec.arrow) {
    grow(spec.arrow.from, ARROW_PAD);
    grow(spec.arrow.to, ARROW_PAD);
  }
  return box;
}

/**
 * Cadre carré (viewBox) de la figure : 200 × 200 tant qu'elle y tient, en la
 * décalant au besoin ; sinon agrandi uniformément, ce qui réduit la figure.
 */
export function frameOf(spec: FigureSpec): Frame {
  const b = figureBox(spec);
  const lo = (v: number) => v - FRAME_MARGIN;
  const hi = (v: number) => v + FRAME_MARGIN;
  const size = Math.max(VIEWBOX_SIZE, hi(b.maxX) - lo(b.minX), hi(b.maxY) - lo(b.minY));
  const place = (min: number, max: number) =>
    lo(min) >= 0 && hi(max) <= size ? 0 : (min + max) / 2 - size / 2;
  return { x: place(b.minX, b.maxX), y: place(b.minY, b.maxY), size };
}
