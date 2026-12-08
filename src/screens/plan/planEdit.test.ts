import { describe, expect, it } from 'vitest'
import type { WeeklyPlan } from '../../domain/types'
import { toggleDay, updateDay } from './planEdit'

const withWed: WeeklyPlan = { days: [{ weekday: 2, kind: 'mobility', durationMin: 10 }] }
const withWedHips: WeeklyPlan = {
  days: [{ weekday: 2, kind: 'mobility', zone: 'hips', durationMin: 10 }],
}

describe('toggleDay', () => {
  it('ajoute un jour inactif en souplesse de 10 minutes', () => {
    expect(toggleDay({ days: [] }, 2).days).toEqual([
      { weekday: 2, kind: 'mobility', durationMin: 10 },
    ])
  })

  it('retire un jour actif', () => {
    expect(toggleDay(withWed, 2).days).toEqual([])
  })

  it('garde les jours triés par jour de la semaine', () => {
    const plan = toggleDay(toggleDay(toggleDay({ days: [] }, 4), 0), 2)
    expect(plan.days.map((d) => d.weekday)).toEqual([0, 2, 4])
  })
})

describe('updateDay', () => {
  it('modifie la durée sans toucher aux autres jours', () => {
    const plan: WeeklyPlan = { days: [...withWed.days, { weekday: 4, kind: 'core', durationMin: 5 }] }
    expect(updateDay(plan, 2, { durationMin: 15 }).days).toEqual([
      { weekday: 2, kind: 'mobility', durationMin: 15 },
      { weekday: 4, kind: 'core', durationMin: 5 },
    ])
  })

  it('retire la zone en passant à la respiration', () => {
    const day = updateDay(withWedHips, 2, { kind: 'breathing' }).days[0]
    expect(day.kind).toBe('breathing')
    expect(day).not.toHaveProperty('zone')
  })

  it('retire la clé zone quand la zone devient indéfinie', () => {
    expect(updateDay(withWedHips, 2, { zone: undefined }).days[0]).not.toHaveProperty('zone')
  })

  it('ignore un jour inactif', () => {
    expect(updateDay(withWed, 5, { kind: 'core' })).toEqual(withWed)
  })
})
