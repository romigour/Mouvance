import type { Ambiance } from './types'

/** Matin avant midi (heure locale), soir ensuite. */
export function ambianceAt(date: Date): Ambiance {
  return date.getHours() < 12 ? 'morning' : 'evening'
}
