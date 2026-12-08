import type { Equipment, Exercise, ExerciseType, Zone } from '../../domain/types'

export interface ExerciseFilter {
  type?: ExerciseType
  zone?: Zone
  equipment?: Equipment | 'none'
  avoidedOnly: boolean
}

export function filterExercises(catalog: Exercise[], f: ExerciseFilter, avoided: string[]): Exercise[] {
  return catalog.filter((e) => {
    if (f.type && e.type !== f.type) return false
    if (f.zone && !e.zones.includes(f.zone)) return false
    if (f.equipment === 'none' && e.equipment.some((q) => q !== 'mat')) return false
    if (f.equipment && f.equipment !== 'none' && !e.equipment.includes(f.equipment)) return false
    if (f.avoidedOnly && !avoided.includes(e.id)) return false
    return true
  })
}
