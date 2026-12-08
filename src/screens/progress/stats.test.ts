import { describe, expect, it } from 'vitest'
import type { SessionRecord, TestResult } from '../../domain/types'
import { deltaText, historyStart } from './stats'

const sept7 = new Date(2026, 8, 7, 9).toISOString()
const nov30 = new Date(2026, 10, 30, 9).toISOString()

describe('deltaText', () => {
  it('annonce un gain', () => {
    expect(deltaText([{ date: sept7, seconds: 47 }, { date: nov30, seconds: 92 }])).toEqual({
      text: '+45 s depuis le 7 sept.',
      positive: true,
    })
  })
  it('passe en minutes au-delà d’une minute', () => {
    expect(deltaText([{ date: sept7, seconds: 10 }, { date: nov30, seconds: 100 }])?.text).toBe(
      '+1 min 30 depuis le 7 sept.',
    )
  })
  it('annonce une égalité et une baisse', () => {
    expect(deltaText([{ date: sept7, seconds: 50 }, { date: nov30, seconds: 50 }])).toEqual({
      text: '= depuis le 7 sept.',
      positive: false,
    })
    expect(deltaText([{ date: sept7, seconds: 60 }, { date: nov30, seconds: 50 }])).toEqual({
      text: '−10 s depuis le 7 sept.',
      positive: false,
    })
  })
  it('rend null avec moins de 2 points', () => {
    expect(deltaText([{ date: sept7, seconds: 47 }])).toBeNull()
    expect(deltaText([])).toBeNull()
  })
})

describe('historyStart', () => {
  const session = (date: string, complete: boolean) =>
    ({ date, kind: 'core', elapsedSec: 60, exerciseIds: [], complete }) as SessionRecord
  const result = (date: string) => ({ date, answers: [], levels: {} }) as unknown as TestResult

  it('prend la date la plus ancienne, séances partielles comprises', () => {
    expect(historyStart([session(nov30, true), session(sept7, false)], [result(nov30)])).toEqual(new Date(sept7))
    expect(historyStart([session(nov30, true)], [result(sept7)])).toEqual(new Date(sept7))
  })
  it('rend undefined sans historique', () => {
    expect(historyStart([], [])).toBeUndefined()
  })
})
