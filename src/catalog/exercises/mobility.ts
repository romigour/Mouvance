import type { Exercise } from '../../domain/types'
import { pose, type PoseAngles } from '../../figure/skeleton'

const LOW_LUNGE: PoseAngles = {
  hipX: 88, torso: -87, upperArmNear: 50, forearmNear: 52, upperArmFar: 55, forearmFar: 60,
  thighNear: 2, shinNear: 87, footNear: 7, thighFar: 113, shinFar: 180, footFar: 153,
}
// Même fente, bassin avancé : le genou avant passe au-dessus du pied, la hanche arrière s'ouvre.
const LOW_LUNGE_FORWARD: PoseAngles = { ...LOW_LUNGE, hipX: 100, thighNear: 12, shinNear: 100, thighFar: 120 }

const lungeStart = pose(LOW_LUNGE)
const lungeEnd = pose(LOW_LUNGE_FORWARD)
const hipY = lungeStart.hipNear.y

export const MOBILITY: Exercise[] = [
  {
    id: 'low-lunge',
    name: 'Fente basse',
    type: 'mobility',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Genou arrière au sol', 'Bassin vers l’avant', 'Buste droit, ventre serré'],
    mistakes: ['Cambrer le bas du dos', 'Pencher le buste en avant'],
    easier: { text: 'Coussin sous le genou' },
    harder: { text: 'Bras levé côté genou au sol' },
    figure: {
      view: 'side',
      keyframes: [lungeStart, lungeEnd],
      targets: [{ bone: 'thighFar', from: 0, to: 0.4 }],
      arrow: {
        from: { x: lungeStart.hipFar.x - 40, y: hipY - 16 },
        to: { x: lungeStart.hipFar.x - 12, y: hipY - 16 },
      },
    },
  },
]
