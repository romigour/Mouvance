import { describe, it, expect } from 'vitest';
import {
  pose, bonePath, timeline, figureBox, frameOf, FRAME_MARGIN, GROUND_Y, VIEWBOX_SIZE,
  type PoseAngles, type Point, type Pose, type FigureSpec,
} from './skeleton';

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

const LOW_LUNGE: PoseAngles = { hipX: 88, torso: -87, upperArmNear: 50, forearmNear: 52, upperArmFar: 55, forearmFar: 60,
  thighNear: 2, shinNear: 87, footNear: 7, thighFar: 113, shinFar: 180, footFar: 153 };

describe('pose', () => {
  it('respecte la longueur des os', () => {
    const p = pose(LOW_LUNGE);
    expect(dist(p.hipNear, p.kneeNear)).toBeCloseTo(46, 5);
    expect(dist(p.kneeFar, p.ankleFar)).toBeCloseTo(44, 5);
    expect(dist(p.shoulderNear, p.elbowNear)).toBeCloseTo(28, 5);
  });
  it('pose le point le plus bas au sol (hors tête)', () => {
    const p = pose(LOW_LUNGE);
    const ys = Object.entries(p).filter(([j]) => j !== 'head').map(([, pt]) => pt.y);
    expect(Math.max(...ys)).toBeCloseTo(178, 5);
  });
  it('respecte hipY quand il est fourni', () => {
    expect(pose({ ...LOW_LUNGE, hipY: 100 }).hipNear.y).toBe(100);
  });
  it('écarte épaules et hanches en vue de face', () => {
    const p = pose({ ...LOW_LUNGE, shoulderWidth: 30, hipWidth: 20 });
    expect(p.shoulderFar.x - p.shoulderNear.x).toBeCloseTo(30, 5);
    expect(p.hipFar.x - p.hipNear.x).toBeCloseTo(20, 5);
  });
});

describe('bonePath', () => {
  it('trace une portion d’os', () => {
    const p = pose({ ...LOW_LUNGE, hipY: 134 });
    expect(bonePath(p, 'thighNear', 0, 0.5)).toMatch(/^M88(\.0)? 134(\.0)? L\d/);
  });
});

describe('timeline', () => {
  it('2 positions', () => {
    expect(timeline(2)).toEqual({ indices: [0, 1, 1, 0], keyTimes: [0, 0.4, 0.6, 1], durationSec: 4 });
  });
  it('3 positions', () => {
    expect(timeline(3)).toEqual({ indices: [0, 1, 1, 2, 2, 0], keyTimes: [0, 0.25, 0.375, 0.625, 0.75, 1], durationSec: 6.4 });
  });
  it('1 position', () => {
    expect(timeline(1)).toEqual({ indices: [0], keyTimes: [0], durationSec: 0 });
  });
});

describe('figureBox et frameOf', () => {
  const at = (x: number, y: number): Point => ({ x, y });
  const flat = (x: number, y: number): Pose => ({
    head: at(x, y), shoulderNear: at(x, y), shoulderFar: at(x, y), elbowNear: at(x, y), handNear: at(x, y),
    elbowFar: at(x, y), handFar: at(x, y), hipNear: at(x, y), hipFar: at(x, y), kneeNear: at(x, y),
    ankleNear: at(x, y), toeNear: at(x, y), kneeFar: at(x, y), ankleFar: at(x, y), toeFar: at(x, y),
  });
  const spec = (keyframes: Pose[], arrow?: FigureSpec['arrow']): FigureSpec =>
    ({ view: 'side', keyframes, targets: [], arrow });

  it('ajoute la moitié du trait aux articulations et le rayon à la tête', () => {
    const p = { ...flat(100, 100), head: at(100, 50), toeNear: at(150, 120) };
    const b = figureBox(spec([p]));
    expect(b.minX).toBeCloseTo(100 - 11, 5);
    expect(b.maxX).toBeCloseTo(150 + 6.5, 5);
    expect(b.minY).toBeCloseTo(50 - 11, 5);
    expect(b.maxY).toBeGreaterThanOrEqual(120 + 6.5);
  });
  it('réunit toutes les positions et les extrémités de la flèche', () => {
    const b = figureBox(spec([flat(20, 100), flat(180, 100)], { from: at(5, 30), to: at(190, 60) }));
    expect(b.minX).toBeLessThanOrEqual(5);
    expect(b.maxX).toBeGreaterThanOrEqual(190);
    expect(b.minY).toBeLessThanOrEqual(30);
  });
  it('inclut la ligne du sol', () => {
    expect(figureBox(spec([flat(100, 50)])).maxY).toBeGreaterThanOrEqual(GROUND_Y);
  });
  it('garde le cadre 200 × 200 quand la figure y tient déjà', () => {
    expect(frameOf(spec([flat(100, 100)]))).toEqual({ x: 0, y: 0, size: VIEWBOX_SIZE });
  });
  it('centre la figure quand un décalage suffit', () => {
    const f = frameOf(spec([flat(10, 100), flat(150, 100)]));
    expect(f.size).toBe(VIEWBOX_SIZE);
    const b = figureBox(spec([flat(10, 100), flat(150, 100)]));
    expect(f.x).toBeLessThan(0);
    expect(b.minX - FRAME_MARGIN).toBeGreaterThanOrEqual(f.x);
    expect(b.maxX + FRAME_MARGIN).toBeLessThanOrEqual(f.x + f.size);
  });
  it('agrandit uniformément le cadre quand la figure est trop large', () => {
    const s = spec([flat(-20, 100), flat(230, 100)]);
    const f = frameOf(s);
    const b = figureBox(s);
    expect(f.size).toBeGreaterThan(VIEWBOX_SIZE);
    expect(f.size).toBeCloseTo(b.maxX - b.minX + 2 * FRAME_MARGIN, 5);
    expect(b.minX - FRAME_MARGIN).toBeGreaterThanOrEqual(f.x - 1e-9);
    expect(b.maxX + FRAME_MARGIN).toBeLessThanOrEqual(f.x + f.size + 1e-9);
    expect(b.maxY + FRAME_MARGIN).toBeLessThanOrEqual(f.y + f.size + 1e-9);
  });
});
