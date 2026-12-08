import type { Sport } from '../../domain/types'

export interface SportsValue {
  sports: Sport[]
  otherSport?: string
}

/** Un champ vide ou blanc n'est pas un sport ; « Autre » décoché non plus. */
export function cleanSports(value: SportsValue): SportsValue {
  const other = value.otherSport?.trim()
  return {
    sports: value.sports,
    otherSport: value.sports.includes('other') && other ? other : undefined,
  }
}
