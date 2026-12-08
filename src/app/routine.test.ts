import { describe, expect, it } from 'vitest'
import { CATALOG } from '../catalog'
import type { Profile, RoutineItem, RoutineRequest, TestResult, WeeklyPlan } from '../domain/types'
import {
  BASE_LEVELS,
  daySeed,
  equipmentText,
  exerciseCount,
  exerciseNumber,
  makeGeneratorContext,
  parseSessionParams,
  routineEquipment,
  sessionPath,
  todayRequest,
} from './routine'

const it_ = (exerciseId: string, side?: 'left' | 'right'): RoutineItem =>
  side ? { exerciseId, side, durationSec: 30 } : { exerciseId, durationSec: 30 }
const profile: Profile = {
  sports: ['running'],
  equipment: ['mat'],
  goals: ['hips'],
  voiceEnabled: false,
  endWithBreathing: true,
  createdAt: '2026-12-01T00:00:00.000Z',
}
const wed = new Date(2026, 11, 9)

describe('routine', () => {
  it('calcule la graine du jour', () => {
    expect(daySeed(new Date(2026, 11, 9, 21))).toBe(20261209)
  })

  it('choisit la routine du jour', () => {
    expect(todayRequest(undefined, wed, 'evening')).toEqual({
      request: { kind: 'mix', durationMin: 5, ambiance: 'evening' },
      planned: false,
    })
    const plan: WeeklyPlan = {
      days: [{ weekday: 2, kind: 'mobility', zone: 'hips', durationMin: 10 }],
    }
    expect(todayRequest(plan, wed, 'morning')).toEqual({
      request: { kind: 'mobility', zone: 'hips', durationMin: 10, ambiance: 'morning' },
      planned: true,
    })
    expect(todayRequest(plan, new Date(2026, 11, 10), 'morning').planned).toBe(false)
  })

  it('compte et numérote les exercices', () => {
    const items = [it_('a'), it_('lunge', 'left'), it_('lunge', 'right'), it_('b')]
    expect(exerciseCount(items)).toBe(3)
    expect(exerciseNumber(items, 0)).toBe(1)
    expect(exerciseNumber(items, 2)).toBe(2)
    expect(exerciseNumber(items, 3)).toBe(3)
  })

  it('liste le matériel dans l\'ordre des libellés', () => {
    const withEq = (eq: string) => CATALOG.find((e) => e.equipment.includes(eq as never))!
    const ball = withEq('ball')
    const stick = withEq('stick')
    const result = routineEquipment([it_(ball.id), it_(stick.id), it_('inconnu')])
    expect(result).toEqual(expect.arrayContaining(['stick', 'ball']))
    expect(result.indexOf('stick')).toBeLessThan(result.indexOf('ball'))
    expect(routineEquipment([it_('inconnu')])).toEqual([])
    expect(equipmentText([])).toBe('sans matériel')
    expect(equipmentText(['band', 'stick'])).toBe('élastique, bâton / manche')
  })

  it('écrit et relit l\'adresse de séance', () => {
    const req: RoutineRequest = { kind: 'mobility', zone: 'hips', durationMin: 10, ambiance: 'evening' }
    expect(sessionPath(req, 42)).toBe('/seance?kind=mobility&zone=hips&min=10&amb=evening&seed=42')
    expect(parseSessionParams(new URLSearchParams(sessionPath(req, 42).split('?')[1]))).toEqual({
      request: req,
      seed: 42,
    })
    const noZone: RoutineRequest = { kind: 'mix', durationMin: 5, ambiance: 'morning' }
    expect(sessionPath(noZone, 1)).toBe('/seance?kind=mix&min=5&amb=morning&seed=1')
    expect(
      parseSessionParams(new URLSearchParams('seed=3&amb=morning&min=5&kind=mix')),
    ).toEqual({ request: noZone, seed: 3 })
  })

  it('refuse les paramètres invalides', () => {
    const bad = (q: string) => parseSessionParams(new URLSearchParams(q))
    expect(bad('kind=yoga&min=10&amb=evening&seed=1')).toBeNull()
    expect(bad('kind=mobility&min=7&amb=evening&seed=1')).toBeNull()
    expect(bad('kind=mobility&zone=foot&min=10&amb=evening&seed=1')).toBeNull()
    expect(bad('kind=mobility&min=10&amb=noon&seed=1')).toBeNull()
    expect(bad('kind=mobility&min=10&amb=evening&seed=1.5')).toBeNull()
    expect(bad('kind=mobility&min=10&amb=evening&seed=-1')).toBeNull()
    expect(bad('kind=mobility&min=10&amb=evening')).toBeNull()
    expect(bad('')).toBeNull()
  })

  it('construit le contexte du générateur', () => {
    const base = makeGeneratorContext({ profile, avoided: [], seed: 1 })
    expect(base.levels).toEqual(BASE_LEVELS)
    expect(base.priorities).toEqual([])
    expect(base.lastSessionExerciseIds).toEqual([])
    expect(base.catalog).toBe(CATALOG)
    expect(base.endWithBreathing).toBe(true)

    const levels = { ...BASE_LEVELS, hips: 3 as const }
    const lastResult: TestResult = { date: '2026-12-05T00:00:00.000Z', answers: [], levels }
    const ctx = makeGeneratorContext({
      profile,
      lastResult,
      avoided: ['x'],
      lastSession: {
        date: '2026-12-08T00:00:00.000Z',
        kind: 'mix',
        elapsedSec: 10,
        exerciseIds: ['a', 'b'],
        complete: true,
      },
      seed: 7,
    })
    expect(ctx.levels).toEqual(levels)
    expect(ctx.priorities).toHaveLength(9)
    expect(ctx.avoided).toEqual(['x'])
    expect(ctx.lastSessionExerciseIds).toEqual(['a', 'b'])
    expect(ctx.seed).toBe(7)
  })
})
