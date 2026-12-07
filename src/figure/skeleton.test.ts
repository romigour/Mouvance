import { describe, it, expect } from 'vitest';
import { pose, bonePath, timeline, type PoseAngles, type Point } from './skeleton';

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
