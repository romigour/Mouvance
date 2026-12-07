import { useId } from 'react';
import './figure.css';
import {
  FAR_BONES, GROUND_Y, HEAD_RADIUS, VIEWBOX_SIZE, bonePath, frameOf, timeline,
  type Frame,
  type Bone, type FigureSpec, type Pose, type Target,
} from './skeleton';

export type FigureMode = 'animated' | 'steps' | 'still';

interface FigureProps {
  spec: FigureSpec;
  mode: FigureMode;
  frame?: number;
  label: string;
  className?: string;
}

const NEAR_BONES: Bone[] = ['upperArmNear', 'forearmNear', 'thighNear', 'shinNear', 'footNear'];
const DRAW_ORDER: Bone[] = [...FAR_BONES, 'torso', 'shoulders', 'hips', ...NEAR_BONES];

const SPLINE_TRANSITION = '0.45 0 0.55 1';
const SPLINE_HOLD = '0 0 1 1';

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface Anim {
  indices: number[];
  keyTimes: string;
  dur: string;
  keySplines: string;
}

function buildAnim(n: number): Anim {
  const t = timeline(n);
  const splines = t.indices.slice(1).map((idx, i) => (idx === t.indices[i] ? SPLINE_HOLD : SPLINE_TRANSITION));
  return {
    indices: t.indices,
    keyTimes: t.keyTimes.join(';'),
    dur: `${t.durationSec}s`,
    keySplines: splines.join(';'),
  };
}

function Animate({ attr, values, anim }: { attr: string; values: string[]; anim: Anim }) {
  return (
    <animate
      attributeName={attr}
      values={values.join(';')}
      keyTimes={anim.keyTimes}
      dur={anim.dur}
      repeatCount="indefinite"
      calcMode="spline"
      keySplines={anim.keySplines}
    />
  );
}

interface BodyProps {
  keyframes: Pose[];
  targets: Target[];
  /** Position fixe à dessiner ; sinon animation sur toutes les positions. */
  still?: number;
}

function Body({ keyframes, targets, still }: BodyProps) {
  const anim = still === undefined && keyframes.length >= 2 ? buildAnim(keyframes.length) : null;
  const fixed = keyframes[still ?? 0];

  const pathFor = (bone: Bone, from = 0, to = 1) => {
    const d = bonePath(fixed, bone, from, to);
    return { d, anim: anim && (
      <Animate attr="d" anim={anim} values={anim.indices.map((i) => bonePath(keyframes[i], bone, from, to))} />
    ) };
  };

  return (
    <g>
      {DRAW_ORDER.map((bone) => {
        const p = pathFor(bone);
        return (
          <path key={bone} data-bone={bone} className={FAR_BONES.includes(bone) ? 'fig-far' : 'fig-body'} d={p.d}>
            {p.anim}
          </path>
        );
      })}
      <circle className="fig-head" r={HEAD_RADIUS} cx={fixed.head.x} cy={fixed.head.y}>
        {anim && <Animate attr="cx" anim={anim} values={anim.indices.map((i) => String(keyframes[i].head.x))} />}
        {anim && <Animate attr="cy" anim={anim} values={anim.indices.map((i) => String(keyframes[i].head.y))} />}
      </circle>
      {targets.map((t, k) => {
        const p = pathFor(t.bone, t.from ?? 0, t.to ?? 1);
        return (
          <path key={`target-${k}`} className="fig-target" d={p.d}>
            {p.anim}
            {anim && <Animate attr="opacity" anim={anim} values={anim.indices.map((i) => (i === 0 ? '0.35' : '1'))} />}
          </path>
        );
      })}
    </g>
  );
}

function Ground({ frame }: { frame: Frame }) {
  return <line className="fig-ground" x1={frame.x} y1={GROUND_Y} x2={frame.x + frame.size} y2={GROUND_Y} />;
}

function MovementArrow({ arrow, markerId }: { arrow: NonNullable<FigureSpec['arrow']>; markerId: string }) {
  return (
    <line
      className="fig-arrow"
      x1={arrow.from.x} y1={arrow.from.y} x2={arrow.to.x} y2={arrow.to.y}
      markerEnd={`url(#${markerId})`}
    />
  );
}

export function Figure({ spec, mode, frame, label, className }: FigureProps) {
  const uid = useId();
  const targetMarker = `${uid}-target`;
  const mutedMarker = `${uid}-muted`;
  const { keyframes, targets, arrow } = spec;
  const last = keyframes.length - 1;

  const defs = (
    <defs>
      <marker id={targetMarker} className="fig-marker-target" viewBox="0 0 10 10" refX="8" refY="5"
        markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" />
      </marker>
      <marker id={mutedMarker} className="fig-marker-muted" viewBox="0 0 10 10" refX="8" refY="5"
        markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" />
      </marker>
    </defs>
  );

  const cls = `fig${className ? ` ${className}` : ''}`;

  const box = frameOf(spec);
  const viewBox = `${box.x} ${box.y} ${box.size} ${box.size}`;

  if (mode === 'steps') {
    // Chaque moitié est un <svg> imbriqué : elle est rognée à son propre cadre.
    return (
      <svg className={cls} role="img" aria-label={label} viewBox="0 0 400 220" xmlns="http://www.w3.org/2000/svg">
        {defs}
        <svg x={0} y={0} width={VIEWBOX_SIZE} height={VIEWBOX_SIZE} viewBox={viewBox}>
          <Ground frame={box} />
          <Body keyframes={keyframes} targets={[]} still={0} />
        </svg>
        <svg x={VIEWBOX_SIZE} y={0} width={VIEWBOX_SIZE} height={VIEWBOX_SIZE} viewBox={viewBox}>
          <Ground frame={box} />
          {arrow && <MovementArrow arrow={arrow} markerId={targetMarker} />}
          <Body keyframes={keyframes} targets={targets} still={last} />
        </svg>
        <text className="fig-caption" x={100} y={214} textAnchor="middle">1 · Départ</text>
        <text className="fig-caption" x={300} y={214} textAnchor="middle">2 · Arrivée</text>
        <line className="fig-step-arrow" x1={170} y1={100} x2={230} y2={100} markerEnd={`url(#${mutedMarker})`} />
      </svg>
    );
  }

  const stillIndex = mode === 'still'
    ? Math.min(Math.max(frame ?? 0, 0), last)
    : (prefersReducedMotion() || keyframes.length < 2 ? (keyframes.length < 2 ? 0 : last) : undefined);

  return (
    <svg className={cls} role="img" aria-label={label} viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg">
      {defs}
      <Ground frame={box} />
      {arrow && <MovementArrow arrow={arrow} markerId={targetMarker} />}
      <Body keyframes={keyframes} targets={targets} still={stillIndex} />
    </svg>
  );
}
