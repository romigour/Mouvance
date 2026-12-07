import { describe, expect, it } from 'vitest';
import { CATALOG } from '../catalog';
import { TEST_PROTOCOL } from '../catalog/testProtocol';
import { figureBox, frameOf, FRAME_MARGIN, type FigureSpec } from './skeleton';

const specs: { name: string; spec: FigureSpec }[] = [
  ...CATALOG.map((e) => ({ name: e.id, spec: e.figure })),
  ...TEST_PROTOCOL.flatMap((t) => t.kind === 'choice'
    ? t.options.map((o, i) => ({ name: `${t.id}#${i + 1}`, spec: o.figure }))
    : [{ name: t.id, spec: t.figure }]),
];

describe('cadrage des figures', () => {
  it('couvre tout le catalogue et le protocole de test', () => {
    expect(specs.length).toBeGreaterThan(80);
  });

  it.each(specs)('$name tient dans son cadre avec la marge', ({ spec }) => {
    const b = figureBox(spec);
    const f = frameOf(spec);
    const eps = 1e-9;
    expect(b.minX - FRAME_MARGIN).toBeGreaterThanOrEqual(f.x - eps);
    expect(b.maxX + FRAME_MARGIN).toBeLessThanOrEqual(f.x + f.size + eps);
    expect(b.minY - FRAME_MARGIN).toBeGreaterThanOrEqual(f.y - eps);
    expect(b.maxY + FRAME_MARGIN).toBeLessThanOrEqual(f.y + f.size + eps);
  });
});
