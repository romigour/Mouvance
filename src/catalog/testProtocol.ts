import type { Axis } from '../domain/types'
import { pose, type FigureSpec, type Pose, type PoseAngles, type Target } from '../figure/skeleton'

export type TestItem =
  | {
      id: string
      kind: 'choice'
      name: string
      instruction: string
      axes: Axis[]
      /** options[i] correspond au niveau i + 1 */
      options: { label: string; figure: FigureSpec }[]
    }
  | {
      id: string
      kind: 'timed'
      name: string
      instruction: string
      axes: Axis[]
      bilateral: boolean
      thresholdsSec: [number, number, number]
      figure: FigureSpec
    }

const still = (p: Pose, targets: Target[], view: FigureSpec['view'] = 'side'): FigureSpec => ({
  view,
  keyframes: [p],
  targets,
})

// 1. Squat profond : de plus en plus bas, puis talons au sol et buste droit.
const SQUAT: PoseAngles = {
  hipX: 70, torso: -60, upperArmNear: 0, forearmNear: 0, upperArmFar: 5, forearmFar: 5,
  thighNear: 5, shinNear: 95, footNear: 0, thighFar: 8, shinFar: 95, footFar: 0,
}
const squatOptions = [
  pose({ ...SQUAT, torso: -42, thighNear: 28, shinNear: 118, footNear: 65, thighFar: 31, shinFar: 118, footFar: 65 }),
  pose({ ...SQUAT, torso: -40, thighNear: 5, shinNear: 100, thighFar: 8, shinFar: 100 }),
  pose({ ...SQUAT, torso: -45, thighNear: -28, shinNear: 101, thighFar: -25, shinFar: 101 }),
  pose({ ...SQUAT, torso: -80, thighNear: -32, shinNear: 100, thighFar: -29, shinFar: 100, upperArmNear: -10, upperArmFar: -5 }),
]
const squatLabels = ['Talons décollés', 'Cuisses à l’horizontale', 'Squat bas, buste penché', 'Squat complet, dos droit']
const squatTargets: Target[] = [{ bone: 'shinNear' }, { bone: 'footNear' }]

// 2. Flexion avant, jambes tendues : où arrivent les mains.
const FOLD: PoseAngles = {
  hipX: 70, torso: 0, upperArmNear: 90, forearmNear: 90, upperArmFar: 92, forearmFar: 92,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
}
const foldOptions = [
  pose({ ...FOLD, torso: -22, head: -22 }),
  pose({ ...FOLD, torso: 10, head: 20 }),
  pose({ ...FOLD, torso: 40, head: 60, upperArmNear: 100, forearmNear: 100, upperArmFar: 102, forearmFar: 102 }),
  pose({ ...FOLD, hipX: 62, torso: 62, head: 85, upperArmNear: 108, forearmNear: 105, upperArmFar: 110, forearmFar: 107 }),
]
const foldLabels = ['Genoux', 'Mi-tibias', 'Chevilles', 'Paumes au sol']
const foldTargets: Target[] = [{ bone: 'thighNear' }, { bone: 'thighFar' }]

// 3. Fente basse : le genou arrière au sol, le bassin s’ouvre de plus en plus.
const LUNGE: PoseAngles = {
  hipX: 88, torso: -87, upperArmNear: 50, forearmNear: 52, upperArmFar: 55, forearmFar: 60,
  thighNear: 2, shinNear: 87, footNear: 7, thighFar: 113, shinFar: 180, footFar: 153,
}
const lungeOptions = [
  pose({ ...LUNGE, hipX: 80, torso: -35, upperArmNear: 70, forearmNear: 70, upperArmFar: 75, forearmFar: 75, thighFar: 92 }),
  pose({ ...LUNGE, hipX: 84, torso: -62, thighFar: 100 }),
  pose(LUNGE),
  pose({ ...LUNGE, hipX: 100, thighNear: 12, shinNear: 100, thighFar: 128, upperArmNear: -90, forearmNear: -90, upperArmFar: -90, forearmFar: -90 }),
]
const lungeLabels = ['Buste très penché', 'Buste mi-penché', 'Buste droit', 'Bassin avancé, bras haut']
const lungeTargets: Target[] = [{ bone: 'thighFar' }]

// 4. Bras levés, dos au mur (le mur est à gauche, derrière le dos).
const WALL: PoseAngles = {
  hipX: 70, torso: -90, upperArmNear: 0, forearmNear: 0, upperArmFar: 0, forearmFar: 0,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
}
const armsAt = (deg: number, torso = -90): Pose =>
  pose({ ...WALL, torso, head: -90, upperArmNear: deg, forearmNear: deg, upperArmFar: deg + 3, forearmFar: deg + 3 })
const wallOptions = [armsAt(45, -84), armsAt(0, -87), armsAt(-45), armsAt(-97)]
const wallLabels = ['Bras à 45°', 'Bras à l’horizontale', 'Bras à 135°', 'Bras collés au mur']
const wallTargets: Target[] = [{ bone: 'upperArmNear' }, { bone: 'forearmNear' }]

// 5. Poignets en extension, mains à plat au sol, à quatre pattes : l’avant-bras se redresse.
const FOURS: PoseAngles = {
  hipX: 70, torso: -10, upperArmNear: 90, forearmNear: 90, upperArmFar: 92, forearmFar: 92,
  thighNear: 90, shinNear: 180, footNear: 160, thighFar: 92, shinFar: 180, footFar: 155,
}
const wristAt = (torso: number, arm: number): Pose =>
  pose({ ...FOURS, torso, upperArmNear: arm, forearmNear: arm, upperArmFar: arm + 2, forearmFar: arm + 2 })
const wristOptions = [wristAt(17, 35), wristAt(-2, 60), wristAt(-10, 90), wristAt(-2, 120)]
const wristLabels = ['Mains loin devant', 'Avant-bras à 60°', 'Avant-bras vertical', 'Épaules devant les mains']
const wristTargets: Target[] = [{ bone: 'forearmNear' }]

// 6. Planche sur les avant-bras.
const PLANK = pose({
  hipX: 108, torso: -9, upperArmNear: 90, forearmNear: 0, upperArmFar: 90, forearmFar: 0,
  thighNear: 174, shinNear: 174, footNear: 70, thighFar: 175, shinFar: 175, footFar: 72,
})

// 7. Planche latérale (vue de face).
const SIDE_PLANK = pose({
  hipX: 116, torso: -11, upperArmNear: 90, forearmNear: 0, upperArmFar: -90, forearmFar: -90,
  thighNear: 168, shinNear: 168, footNear: 180, thighFar: 168, shinFar: 168, footFar: 180,
})

// 8. Équilibre sur une jambe, jambe libre genou levé.
const BALANCE = pose({
  hipX: 100, torso: -90, upperArmNear: 60, forearmNear: 30, upperArmFar: 120, forearmFar: 150,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 25, shinFar: 95, footFar: 65,
})

// 9. Assis, dos droit, mains sur les genoux.
const SEATED = pose({
  hipX: 90, torso: -90, upperArmNear: 70, forearmNear: 30, upperArmFar: 72, forearmFar: 32,
  thighNear: 8, shinNear: 172, footNear: 0, thighFar: 12, shinFar: 168, footFar: 0,
})

function choice(
  id: string, name: string, instruction: string, axes: Axis[],
  labels: string[], poses: Pose[], targets: Target[],
): TestItem {
  return { id, kind: 'choice', name, instruction, axes, options: labels.map((label, i) => ({ label, figure: still(poses[i], targets) })) }
}

export const TEST_PROTOCOL: TestItem[] = [
  choice('deep-squat', 'Squat profond', 'Descends en squat, talons au sol si tu peux. Touche l’image qui te ressemble.', ['ankles', 'hips'], squatLabels, squatOptions, squatTargets),
  choice('forward-fold', 'Flexion avant', 'Jambes tendues, penche-toi sans forcer. Jusqu’où vont tes mains ?', ['legs', 'back'], foldLabels, foldOptions, foldTargets),
  choice('low-lunge-test', 'Fente basse', 'Genou arrière au sol, avance le bassin. Touche l’image qui te ressemble.', ['hips'], lungeLabels, lungeOptions, lungeTargets),
  choice('wall-arms', 'Bras levés, dos au mur', 'Dos et bassin contre le mur, lève les bras sans cambrer.', ['shoulders', 'back'], wallLabels, wallOptions, wallTargets),
  choice('wrist-extension', 'Poignets en extension', 'À quatre pattes, mains à plat, doigts vers l’avant. Avance les épaules.', ['wrists'], wristLabels, wristOptions, wristTargets),
  {
    id: 'plank', kind: 'timed', name: 'Planche sur les avant-bras',
    instruction: 'Corps bien droit. Arrête dès que les hanches tombent.',
    axes: ['core'], bilateral: false, thresholdsSec: [30, 60, 120],
    figure: still(PLANK, [{ bone: 'torso' }]),
  },
  {
    id: 'side-plank-test', kind: 'timed', name: 'Planche latérale',
    instruction: 'Sur l’avant-bras, corps aligné. Fais chaque côté, arrête si les hanches tombent.',
    axes: ['core'], bilateral: true, thresholdsSec: [20, 45, 90],
    figure: still(SIDE_PLANK, [{ bone: 'torso' }, { bone: 'thighNear', from: 0, to: 0.5 }], 'front'),
  },
  {
    id: 'single-leg-balance', kind: 'timed', name: 'Équilibre sur une jambe',
    instruction: 'Yeux fermés, un pied levé. Fais chaque côté, arrête si tu poses le pied.',
    axes: ['balance'], bilateral: true, thresholdsSec: [10, 20, 40],
    figure: still(BALANCE, [{ bone: 'shinNear' }, { bone: 'footNear' }]),
  },
  {
    id: 'breath-hold', kind: 'timed', name: 'Pause respiratoire',
    instruction: 'Après une expiration normale, bloque jusqu’à la première envie de respirer.',
    axes: ['breathing'], bilateral: false, thresholdsSec: [10, 20, 30],
    figure: still(SEATED, [{ bone: 'torso' }]),
  },
]
