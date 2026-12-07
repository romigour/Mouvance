import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Figure } from './Figure';
import { bonePath, pose, type FigureSpec } from './skeleton';

const standing = pose({
  hipX: 100, torso: -90,
  upperArmNear: 90, forearmNear: 90, upperArmFar: 90, forearmFar: 90,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
});
const lunge = pose({
  hipX: 100, torso: -80,
  upperArmNear: 60, forearmNear: 20, upperArmFar: 60, forearmFar: 20,
  thighNear: 20, shinNear: 100, footNear: 0, thighFar: 160, shinFar: 80, footFar: 0,
});

const spec: FigureSpec = {
  view: 'side',
  keyframes: [standing, lunge],
  targets: [{ bone: 'thighFar', from: 0, to: 0.4 }],
  arrow: { from: { x: 150, y: 40 }, to: { x: 150, y: 90 } },
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Figure', () => {
  it('expose une image nommée par son libellé', () => {
    render(<Figure spec={spec} mode="still" label="Fente basse" />);
    expect(screen.getByRole('img', { name: 'Fente basse' })).toBeInTheDocument();
  });

  it('animated : chaque os et chaque cible anime son tracé sur 4 valeurs', () => {
    const { container } = render(<Figure spec={spec} mode="animated" label="Fente basse" />);
    const animated = container.querySelectorAll('path:has(animate[attributeName="d"])');
    // 13 os + 1 cible
    expect(animated).toHaveLength(14);
    const anims = container.querySelectorAll('animate[attributeName="d"]');
    expect(anims).toHaveLength(14);
    anims.forEach((a) => {
      expect(a.getAttribute('values')!.split(';')).toHaveLength(4);
      expect(a.getAttribute('keyTimes')).toBe('0;0.4;0.6;1');
      expect(a.getAttribute('dur')).toBe('4s');
      expect(a.getAttribute('calcMode')).toBe('spline');
      expect(a.getAttribute('keySplines')).toBe('0.45 0 0.55 1;0 0 1 1;0.45 0 0.55 1');
    });
    const opacity = container.querySelector('animate[attributeName="opacity"]');
    expect(opacity!.getAttribute('values')).toBe('0.35;1;1;0.35');
    expect(container.querySelectorAll('circle.fig-head animate')).toHaveLength(2);
  });

  it('animated avec reduced-motion : aucune animation', () => {
    vi.stubGlobal('matchMedia', (q: string) => ({ matches: q.includes('reduce'), media: q }));
    const { container } = render(<Figure spec={spec} mode="animated" label="Fente basse" />);
    expect(container.querySelectorAll('animate')).toHaveLength(0);
  });

  it('steps : deux étapes légendées, une seule cible', () => {
    const { container } = render(<Figure spec={spec} mode="steps" label="Fente basse" />);
    expect(screen.getByText('1 · Départ')).toBeInTheDocument();
    expect(screen.getByText('2 · Arrivée')).toBeInTheDocument();
    expect(container.querySelectorAll('.fig-target')).toHaveLength(1);
    expect(container.querySelectorAll('.fig-arrow')).toHaveLength(1);
    expect(container.querySelectorAll('animate')).toHaveLength(0);
  });

  it('still : position demandée, sans animation', () => {
    const { container } = render(<Figure spec={spec} mode="still" frame={1} label="Fente basse" />);
    expect(container.querySelectorAll('animate')).toHaveLength(0);
    const torso = container.querySelector('path[data-bone="torso"]');
    expect(torso!.getAttribute('d')).toBe(bonePath(spec.keyframes[1], 'torso'));
  });
});
