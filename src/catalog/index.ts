import type { Exercise } from '../domain/types'
import { BALANCE } from './exercises/balance'
import { BREATHING } from './exercises/breathing'
import { CORE } from './exercises/core'
import { MOBILITY } from './exercises/mobility'

export { MOBILITY, CORE, BALANCE, BREATHING }

export const CATALOG: Exercise[] = [...MOBILITY, ...CORE, ...BALANCE, ...BREATHING]

export function getExercise(id: string): Exercise {
  const exercise = CATALOG.find((e) => e.id === id)
  if (!exercise) throw new Error(`Exercice inconnu : ${id}`)
  return exercise
}

/** Pour les ids relus du stockage. Les ids du catalogue sont permanents : l'historique y fait référence. */
export function findExercise(id: string): Exercise | undefined {
  return CATALOG.find((e) => e.id === id)
}
