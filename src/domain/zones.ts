import type { Axis, Equipment, Exercise, RoutineKind, Sport, Zone } from './types'

export const ZONES: Zone[] = ['ankles', 'hips', 'legs', 'back', 'shoulders', 'wrists', 'neck']

export const AXES: Axis[] = [
  'ankles',
  'hips',
  'legs',
  'back',
  'shoulders',
  'wrists',
  'core',
  'balance',
  'breathing',
]

export const ZONE_LABELS: Record<Zone, string> = {
  ankles: 'Chevilles et pieds',
  hips: 'Hanches et bassin',
  legs: 'Jambes',
  back: 'Dos',
  shoulders: 'Épaules',
  wrists: 'Poignets',
  neck: 'Cou',
}

export const AXIS_LABELS: Record<Axis, string> = {
  ankles: ZONE_LABELS.ankles,
  hips: ZONE_LABELS.hips,
  legs: ZONE_LABELS.legs,
  back: ZONE_LABELS.back,
  shoulders: ZONE_LABELS.shoulders,
  wrists: ZONE_LABELS.wrists,
  core: 'Gainage',
  balance: 'Équilibre',
  breathing: 'Respiration',
}

export const AXIS_SHORT_LABELS: Record<Axis, string> = {
  ankles: 'Chevilles',
  hips: 'Hanches',
  legs: 'Jambes',
  back: 'Dos',
  shoulders: 'Épaules',
  wrists: 'Poignets',
  core: 'Gainage',
  balance: 'Équilibre',
  breathing: 'Respiration',
}

export const KIND_LABELS: Record<RoutineKind, string> = {
  mobility: 'Souplesse',
  core: 'Gainage',
  balance: 'Proprioception',
  breathing: 'Respiration',
  mix: 'Mix',
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  mat: 'Tapis',
  band: 'Élastique',
  stick: 'Bâton / manche',
  foamRoller: 'Rouleau de massage',
  ball: 'Balle',
  yogaBlock: 'Brique de yoga',
  kettlebell: 'Kettlebell',
  pullupBar: 'Barre de traction',
  wall: 'Mur libre',
}

export const SPORT_LABELS: Record<Sport, string> = {
  running: 'Course à pied',
  trail: 'Trail',
  crossfit: 'CrossFit',
  cycling: 'Vélo',
  swimming: 'Natation',
  climbing: 'Escalade',
  racket: 'Sports de raquette',
  football: 'Football',
  skiing: 'Ski',
  yoga: 'Yoga',
  other: 'Autre',
}

export const NEIGHBORS: Record<Zone, Zone[]> = {
  ankles: ['legs'],
  hips: ['legs', 'back'],
  legs: ['hips', 'ankles'],
  back: ['hips', 'shoulders', 'neck'],
  shoulders: ['back', 'wrists', 'neck'],
  wrists: ['shoulders'],
  neck: ['back', 'shoulders'],
}

export const SPORT_WEIGHTS: Record<Sport, Partial<Record<Axis, 1 | 2>>> = {
  running: { ankles: 2, hips: 2, legs: 2 },
  trail: { ankles: 2, hips: 2, legs: 2, balance: 2 },
  crossfit: { shoulders: 2, wrists: 2, back: 2, hips: 2, ankles: 1, core: 1 },
  cycling: { hips: 2, legs: 2, back: 1 },
  swimming: { shoulders: 2, back: 1, breathing: 1 },
  climbing: { wrists: 2, shoulders: 2, hips: 1 },
  racket: { shoulders: 2, wrists: 1, ankles: 1, balance: 1 },
  football: { hips: 2, legs: 2, ankles: 1, balance: 1 },
  skiing: { legs: 1, hips: 1, balance: 2, core: 1 },
  yoga: { breathing: 1, balance: 1 },
  other: {},
}

export function axisOfZone(z: Zone): Axis {
  return z === 'neck' ? 'back' : z
}

export function axisOfExercise(e: Pick<Exercise, 'type' | 'zones'>): Axis {
  return e.type === 'mobility' ? axisOfZone(e.zones[0]) : e.type
}
