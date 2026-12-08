import { describe, expect, it } from 'vitest'
import {
  RETEST_DAYS,
  isTestDue,
  levelChanges,
  nextTestDate,
  sessionTotals,
  timedSeries,
  weekCompletion,
} from './progress'
import { defaultPlan } from './plan'
import { AXES } from './zones'
import type { Levels, SessionRecord, TestResult } from './types'

const levels = (over: Partial<Levels> = {}): Levels => ({
  ...(Object.fromEntries(AXES.map((a) => [a, 1])) as Levels),
  ...over,
})
const result = (d: Date, over: Partial<Levels> = {}, answers: TestResult['answers'] = []): TestResult => ({
  date: d.toISOString(),
  answers,
  levels: levels(over),
})
const session = (d: Date, complete = true, elapsedSec = 600): SessionRecord => ({
  date: d.toISOString(),
  kind: 'mobility',
  elapsedSec,
  exerciseIds: [],
  complete,
})

describe('sessionTotals', () => {
  it('vide', () => {
    expect(sessionTotals([])).toEqual({ count: 0, totalSec: 0 })
  })
  it('compte toutes les séances, complètes ou non', () => {
    const s = [session(new Date(2026, 11, 8), true, 600), session(new Date(2026, 11, 9), false, 120)]
    expect(sessionTotals(s)).toEqual({ count: 2, totalSec: 720 })
  })
})

describe('weekCompletion', () => {
  it('premier lancement', () => {
    expect(weekCompletion(undefined, [], new Date(2026, 11, 9))).toEqual({ done: 0, planned: 0 })
  })
  it('compte les jours prévus faits', () => {
    const plan = defaultPlan(['hips'])
    const s = [session(new Date(2026, 11, 7, 8)), session(new Date(2026, 11, 8, 8))]
    expect(weekCompletion(plan, s, new Date(2026, 11, 9))).toEqual({ done: 1, planned: 4 })
  })
  it('ne compte pas les jours prévus avant la date de départ', () => {
    const plan = defaultPlan(['hips'])
    expect(weekCompletion(plan, [], new Date(2026, 11, 10), new Date(2026, 11, 10, 9))).toEqual({
      done: 0,
      planned: 2,
    })
  })
})

describe('levelChanges', () => {
  it('null sans résultat', () => {
    expect(levelChanges([])).toBeNull()
  })
  it('un seul résultat : delta 0', () => {
    const c = levelChanges([result(new Date(2026, 10, 2), { hips: 2 })])!
    expect(c.hips).toEqual({ level: 2, delta: 0 })
  })
  it('compare le dernier au précédent, quel que soit l\'ordre du tableau', () => {
    const a = result(new Date(2026, 9, 5), { hips: 1 })
    const b = result(new Date(2026, 10, 2), { hips: 2 })
    const c = levelChanges([b, a])!
    expect(c.hips).toEqual({ level: 2, delta: 1 })
    expect(c.core).toEqual({ level: 1, delta: 0 })
  })
})

describe('nextTestDate / isTestDue', () => {
  const today = new Date(2026, 11, 9, 15, 30)
  it('RETEST_DAYS vaut 28', () => {
    expect(RETEST_DAYS).toBe(28)
  })
  it('aucun résultat : aujourd\'hui, test dû', () => {
    expect(nextTestDate([], today)).toEqual(today)
    expect(isTestDue([], today)).toBe(true)
  })
  it('dernier test le 2 novembre : 30 novembre', () => {
    const r = [result(new Date(2026, 10, 2, 18))]
    expect(nextTestDate(r, today)).toEqual(new Date(2026, 10, 30))
    expect(isTestDue(r, new Date(2026, 10, 29, 23, 59))).toBe(false)
    expect(isTestDue(r, new Date(2026, 10, 30, 0, 1))).toBe(true)
  })
  it('utilise le résultat le plus récent', () => {
    const r = [result(new Date(2026, 10, 2)), result(new Date(2026, 9, 1))]
    expect(nextTestDate(r, today)).toEqual(new Date(2026, 10, 30))
  })
})

describe('timedSeries', () => {
  const r1 = result(new Date(2026, 9, 5), {}, [{ itemId: 'side-plank-test', secondsLeft: 30, secondsRight: 20 }])
  const r2 = result(new Date(2026, 10, 2), {}, [{ itemId: 'side-plank-test', secondsLeft: 40, secondsRight: 50 }])
  it('côté le plus faible, par date croissante', () => {
    expect(timedSeries([r2, r1], 'side-plank-test')).toEqual([
      { date: r1.date, seconds: 20 },
      { date: r2.date, seconds: 40 },
    ])
  })
  it('un seul côté renseigné', () => {
    const r = result(new Date(2026, 9, 5), {}, [{ itemId: 'side-plank-test', secondsRight: 25 }])
    expect(timedSeries([r], 'side-plank-test')).toEqual([{ date: r.date, seconds: 25 }])
  })
  it('épreuve non bilatérale : seconds, ignore les résultats sans valeur', () => {
    const a = result(new Date(2026, 9, 5), {}, [{ itemId: 'plank', seconds: 50 }])
    const b = result(new Date(2026, 10, 2), {}, [{ itemId: 'plank' }])
    expect(timedSeries([a, b], 'plank')).toEqual([{ date: a.date, seconds: 50 }])
  })
  it('épreuve inconnue ou non chronométrée', () => {
    expect(timedSeries([r1], 'nope')).toEqual([])
    expect(timedSeries([r1], 'unknown-choice-item')).toEqual([])
  })
})
