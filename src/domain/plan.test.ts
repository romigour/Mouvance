import { describe, expect, it } from 'vitest'
import { defaultPlan, planDayFor, startOfWeek, weekdayOf, weekStatus } from './plan'
import type { SessionRecord, WeeklyPlan } from './types'

const session = (d: Date): SessionRecord => ({
  date: d.toISOString(),
  kind: 'mobility',
  elapsedSec: 600,
  exerciseIds: [],
  complete: true,
})

describe('defaultPlan', () => {
  it('propose 4 jours, lundi souplesse sur la première zone prioritaire', () => {
    const plan = defaultPlan(['hips', 'core', 'balance'])
    expect(plan.days.map((d) => d.weekday)).toEqual([0, 2, 4, 6])
    expect(plan.days[0]).toEqual({ weekday: 0, kind: 'mobility', zone: 'hips', durationMin: 10 })
    expect(plan.days[1]).toEqual({ weekday: 2, kind: 'core', durationMin: 10 })
    expect(plan.days[2]).toEqual({ weekday: 4, kind: 'mix', durationMin: 15 })
    expect(plan.days[3]).toEqual({ weekday: 6, kind: 'breathing', durationMin: 5 })
  })

  it('saute les axes qui ne sont pas des zones pour le lundi', () => {
    expect(defaultPlan(['balance', 'core', 'legs']).days[0].zone).toBe('legs')
  })

  it('mercredi : équilibre s\'il passe avant le gainage', () => {
    expect(defaultPlan(['balance', 'core']).days[1].kind).toBe('balance')
  })

  it('sans priorité utile : lundi sans zone, mercredi gainage', () => {
    const plan = defaultPlan([])
    expect(plan.days[0].zone).toBeUndefined()
    expect(plan.days[1].kind).toBe('core')
  })
})

describe('dates', () => {
  it('weekdayOf : lundi = 0, dimanche = 6', () => {
    expect(weekdayOf(new Date(2026, 11, 14))).toBe(0)
    expect(weekdayOf(new Date(2026, 11, 13))).toBe(6)
  })

  it('startOfWeek : lundi 00:00 local', () => {
    expect(startOfWeek(new Date(2026, 11, 13, 23, 59))).toEqual(new Date(2026, 11, 7))
    expect(startOfWeek(new Date(2026, 11, 14, 8))).toEqual(new Date(2026, 11, 14))
  })

  it('planDayFor retrouve le jour prévu', () => {
    const plan = defaultPlan(['hips'])
    expect(planDayFor(plan, new Date(2026, 11, 14))?.kind).toBe('mobility')
    expect(planDayFor(plan, new Date(2026, 11, 15))).toBeUndefined()
  })
})

describe('weekStatus', () => {
  const plan: WeeklyPlan = defaultPlan(['hips'])

  it('premier lancement : 7 jours de repos', () => {
    const w = weekStatus(undefined, [], new Date(2026, 11, 9))
    expect(w).toHaveLength(7)
    expect(w.every((d) => d.status === 'rest')).toBe(true)
  })

  it('séance du dimanche 23 h 59 : done ce dimanche, absente de la semaine suivante', () => {
    const s = session(new Date(2026, 11, 13, 23, 59))
    const sunday = weekStatus(plan, [s], new Date(2026, 11, 13))
    expect(sunday[6].status).toBe('done')
    expect(sunday[6].date).toEqual(new Date(2026, 11, 13))
    const monday = weekStatus(plan, [s], new Date(2026, 11, 14))
    expect(monday[0].date).toEqual(new Date(2026, 11, 14))
    expect(monday.some((d) => d.status === 'done')).toBe(false)
  })

  it('avant la date de départ, un jour prévu sans séance est du repos, pas une séance manquée', () => {
    const w = weekStatus(plan, [], new Date(2026, 11, 10), new Date(2026, 11, 9, 15)) // jeudi, départ mercredi
    expect(w[0].status).toBe('rest') // lundi, avant le départ
    expect(w[0].planDay).toBeUndefined()
    expect(w[2].status).toBe('missed') // mercredi, jour du départ : compte
    expect(w[4].status).toBe('planned')
  })

  it('une séance faite avant la date de départ reste faite', () => {
    const w = weekStatus(plan, [session(new Date(2026, 11, 7, 8))], new Date(2026, 11, 10), new Date(2026, 11, 9))
    expect(w[0].status).toBe('done')
  })

  it('missed pour un jour prévu passé, planned pour aujourd\'hui non fait', () => {
    const w = weekStatus(plan, [], new Date(2026, 11, 9)) // mercredi
    expect(w[0].status).toBe('missed')
    expect(w[1].status).toBe('rest')
    expect(w[2].status).toBe('planned')
    expect(w[4].status).toBe('planned')
    expect(w[0].planDay?.kind).toBe('mobility')
  })

  it('une séance un jour non prévu compte comme done', () => {
    const w = weekStatus(plan, [session(new Date(2026, 11, 8, 7))], new Date(2026, 11, 9))
    expect(w[1].status).toBe('done')
    expect(w[1].planDay).toBeUndefined()
  })

  it('sans plan : done ou rest', () => {
    const w = weekStatus(undefined, [session(new Date(2026, 11, 8, 7))], new Date(2026, 11, 9))
    expect(w.map((d) => d.status)).toEqual(['rest', 'done', 'rest', 'rest', 'rest', 'rest', 'rest'])
  })

  it('utilise le premier jour prévu en cas de doublon', () => {
    const dup: WeeklyPlan = {
      days: [
        { weekday: 0, kind: 'core', durationMin: 5 },
        { weekday: 0, kind: 'mix', durationMin: 15 },
      ],
    }
    expect(weekStatus(dup, [], new Date(2026, 11, 14))[0].planDay?.kind).toBe('core')
  })
})
