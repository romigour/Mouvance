import { describe, expect, it } from 'vitest'
import type { Routine, RoutineItem } from '../domain/types'
import {
  announcementsFor,
  initialAnnouncements,
  sessionReducer,
  startSession,
  type SessionEvent,
  type SessionState,
} from './engine'

function routineOf(items: RoutineItem[]): Routine {
  return {
    request: { kind: 'mobility', durationMin: 5, ambiance: 'morning' },
    items,
    totalSec: items.reduce((s, i) => s + i.durationSec, 0),
  }
}

function run(s: SessionState, e: SessionEvent, n = 1): SessionState {
  let cur = s
  for (let i = 0; i < n; i++) cur = sessionReducer(cur, e)
  return cur
}

const tick: SessionEvent = { type: 'tick' }
const A: RoutineItem = { exerciseId: 'a', durationSec: 10 }
const B: RoutineItem = { exerciseId: 'b', durationSec: 5 }
const AL: RoutineItem = { exerciseId: 'a', side: 'left', durationSec: 10 }
const AR: RoutineItem = { exerciseId: 'a', side: 'right', durationSec: 10 }

describe('startSession', () => {
  it('starts in transition on the first item', () => {
    const s = startSession(routineOf([A, B]))
    expect(s).toMatchObject({ index: 0, phase: 'transition', remainingSec: 5, paused: false, elapsedSec: 0, doneIds: [] })
  })
  it('finishes immediately on an empty routine', () => {
    expect(startSession(routineOf([])).phase).toBe('finished')
  })
})

describe('sessionReducer', () => {
  it('runs a full 2-item routine', () => {
    let s = startSession(routineOf([A, B]))
    s = run(s, tick, 4)
    expect(s).toMatchObject({ phase: 'transition', remainingSec: 1 })
    s = run(s, tick)
    expect(s).toMatchObject({ phase: 'exercise', index: 0, remainingSec: 10 })
    s = run(s, tick, 10)
    expect(s).toMatchObject({ phase: 'transition', index: 1, remainingSec: 5, doneIds: ['a'] })
    s = run(s, tick, 5)
    expect(s).toMatchObject({ phase: 'exercise', index: 1, remainingSec: 5 })
    s = run(s, tick, 5)
    expect(s.phase).toBe('finished')
    expect(s.elapsedSec).toBe(25)
    expect(s.doneIds).toEqual(['a', 'b'])
  })

  it('records an id only once', () => {
    let s = startSession(routineOf([AL, AR]))
    s = run(s, tick, 5 + 10 + 5 + 10)
    expect(s.phase).toBe('finished')
    expect(s.doneIds).toEqual(['a'])
  })

  it('ignores ticks while paused and resumes', () => {
    const s0 = run(startSession(routineOf([A, B])), tick, 2)
    const paused = run(s0, { type: 'pause' })
    expect(paused.paused).toBe(true)
    expect(run(paused, tick, 3)).toEqual(paused)
    const resumed = run(paused, { type: 'resume' })
    expect(run(resumed, tick).remainingSec).toBe(s0.remainingSec - 1)
  })

  it('returns the same state on any event once finished', () => {
    const s = startSession(routineOf([]))
    for (const e of [tick, { type: 'pause' }, { type: 'resume' }, { type: 'skip' }, { type: 'replace', items: [A] }] as SessionEvent[]) {
      expect(sessionReducer(s, e)).toBe(s)
    }
  })

  it('skip during an exercise moves to the next transition without marking done', () => {
    let s = run(startSession(routineOf([A, B])), tick, 5 + 3)
    expect(s.phase).toBe('exercise')
    s = run(s, { type: 'skip' })
    expect(s).toMatchObject({ phase: 'transition', index: 1, remainingSec: 5, doneIds: [] })
  })

  it('skip during a transition skips the upcoming item', () => {
    const s = run(startSession(routineOf([A, B])), { type: 'skip' })
    expect(s).toMatchObject({ phase: 'transition', index: 1, remainingSec: 5 })
  })

  it('skip on the last item finishes, and keeps paused', () => {
    let s = startSession(routineOf([A]))
    s = run(run(s, { type: 'pause' }), { type: 'skip' })
    expect(s.phase).toBe('finished')
    expect(s.paused).toBe(true)
  })

  it('replace at the second side keeps the first side and swaps the rest', () => {
    let s = startSession(routineOf([AL, AR, B]))
    s = run(s, tick, 5 + 10)
    expect(s).toMatchObject({ index: 1, phase: 'transition' })
    const CL: RoutineItem = { exerciseId: 'c', side: 'left', durationSec: 10 }
    const CR: RoutineItem = { exerciseId: 'c', side: 'right', durationSec: 10 }
    s = run(s, { type: 'replace', items: [CL, CR] })
    expect(s.items).toEqual([AL, CL, CR, B])
    expect(s).toMatchObject({ index: 1, phase: 'transition', remainingSec: 5 })
  })

  it('replace on the first side removes the other side too', () => {
    let s = startSession(routineOf([AL, AR, B]))
    const D: RoutineItem = { exerciseId: 'd', durationSec: 8 }
    s = run(s, { type: 'replace', items: [D] })
    expect(s.items).toEqual([D, B])
    expect(s).toMatchObject({ index: 0, phase: 'transition', remainingSec: 5 })
  })

  it('replace mid-exercise restarts in transition and keeps paused', () => {
    let s = run(startSession(routineOf([A, B])), tick, 8)
    s = run(run(s, { type: 'pause' }), { type: 'replace', items: [{ exerciseId: 'x', durationSec: 7 }] })
    expect(s.items.map((i) => i.exerciseId)).toEqual(['x', 'b'])
    expect(s).toMatchObject({ phase: 'transition', remainingSec: 5, paused: true })
  })

  it('replace with nothing removes the whole run of the exercise', () => {
    const s = run(startSession(routineOf([AL, AR, B])), { type: 'replace', items: [] })
    expect(s.items).toEqual([B])
    expect(s).toMatchObject({ index: 0, phase: 'transition', remainingSec: 5 })
  })

  it('replace with nothing on the last exercise finishes', () => {
    const s = run(startSession(routineOf([A])), { type: 'replace', items: [] })
    expect(s.items).toEqual([])
    expect(s.phase).toBe('finished')
  })
})

describe('announcementsFor', () => {
  it('announces next on entering a transition, with the side', () => {
    const s = startSession(routineOf([AL, AR]))
    expect(initialAnnouncements(s)).toEqual([{ kind: 'next', exerciseId: 'a', side: 'left' }])
    const exercise = run(s, tick, 5)
    const after = run(exercise, tick, 10)
    expect(announcementsFor(exercise, after)).toEqual([{ kind: 'switchSide', side: 'right' }])
  })

  it('announces next for a different exercise', () => {
    const s = run(startSession(routineOf([A, B])), tick, 15)
    const prev = run(startSession(routineOf([A, B])), tick, 14)
    expect(announcementsFor(prev, s)).toEqual([{ kind: 'next', exerciseId: 'b' }])
  })

  it('announces the countdown 3, 2, 1 only, once each', () => {
    let s = startSession(routineOf([A]))
    const got: unknown[] = []
    for (let i = 0; i < 5; i++) {
      const next = sessionReducer(s, tick)
      got.push(...announcementsFor(s, next))
      s = next
    }
    expect(got).toEqual([
      { kind: 'countdown', n: 3 },
      { kind: 'countdown', n: 2 },
      { kind: 'countdown', n: 1 },
      { kind: 'go' },
    ])
  })

  it('announces finished', () => {
    const prev = run(startSession(routineOf([A])), tick, 5 + 9)
    expect(announcementsFor(prev, sessionReducer(prev, tick))).toEqual([{ kind: 'finished' }])
  })

  it('announces nothing on pause and resume', () => {
    const s = startSession(routineOf([A]))
    const p = run(s, { type: 'pause' })
    expect(announcementsFor(s, p)).toEqual([])
    expect(announcementsFor(p, run(p, { type: 'resume' }))).toEqual([])
  })

  it('announces next after a replace in the same slot', () => {
    const s = run(startSession(routineOf([A, B])), tick, 7)
    const r = run(s, { type: 'replace', items: [{ exerciseId: 'x', durationSec: 7 }] })
    expect(announcementsFor(s, r)).toEqual([{ kind: 'next', exerciseId: 'x' }])
  })

  it('initialAnnouncements is empty for a finished session', () => {
    expect(initialAnnouncements(startSession(routineOf([])))).toEqual([])
  })
})
