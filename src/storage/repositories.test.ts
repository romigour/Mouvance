import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Profile, SessionRecord, TestResult, WeeklyPlan } from '../domain/types'
import { MouvanceDB } from './db'
import { createDexieRepositories, type Repositories } from './repositories'

const profile: Profile = {
  sports: ['running'],
  equipment: [],
  goals: ['mobility'],
  voiceEnabled: true,
  endWithBreathing: false,
  createdAt: '2026-12-07T08:00:00.000Z',
} as unknown as Profile

const plan = {
  days: [{ weekday: 'mon', kind: 'core', durationMin: 10 }],
} as unknown as WeeklyPlan

const result = (date: string): TestResult =>
  ({ date, answers: [], levels: {} }) as unknown as TestResult

const session = (date: string, kind: string): SessionRecord =>
  ({
    date,
    kind,
    elapsedSec: 600,
    exerciseIds: ['a'],
    complete: true,
  }) as unknown as SessionRecord

let db: MouvanceDB
let repos: Repositories

beforeEach(() => {
  db = new MouvanceDB()
  repos = createDexieRepositories(db)
})

afterEach(async () => {
  await db.delete()
})

describe('profile', () => {
  it('rend undefined quand vide', async () => {
    expect(await repos.profile.get()).toBeUndefined()
  })
  it('enregistre et relit à l’identique, un second save remplace', async () => {
    await repos.profile.save(profile)
    expect(await repos.profile.get()).toEqual(profile)
    const other = { ...profile, voiceEnabled: false }
    await repos.profile.save(other)
    expect(await repos.profile.get()).toEqual(other)
  })
})

describe('plan', () => {
  it('rend undefined quand vide', async () => {
    expect(await repos.plan.get()).toBeUndefined()
  })
  it('enregistre et relit à l’identique, un second save remplace', async () => {
    await repos.plan.save(plan)
    expect(await repos.plan.get()).toEqual(plan)
    const other = { days: [] } as WeeklyPlan
    await repos.plan.save(other)
    expect(await repos.plan.get()).toEqual(other)
  })
})

describe('testResults', () => {
  it('liste par date croissante', async () => {
    const late = result('2026-12-09T00:00:00.000Z')
    const id1 = await repos.testResults.add(late)
    await repos.testResults.add(result('2026-12-01T00:00:00.000Z'))
    expect(typeof id1).toBe('number')
    expect(late.id).toBeUndefined()
    const list = await repos.testResults.list()
    expect(list.map((r) => r.date)).toEqual([
      '2026-12-01T00:00:00.000Z',
      '2026-12-09T00:00:00.000Z',
    ])
  })
})

describe('sessions', () => {
  it('lastOfKind rend la plus récente du type, undefined sinon', async () => {
    expect(await repos.sessions.lastOfKind('core')).toBeUndefined()
    await repos.sessions.add(session('2026-12-05T00:00:00.000Z', 'core'))
    await repos.sessions.add(session('2026-12-07T00:00:00.000Z', 'core'))
    await repos.sessions.add(session('2026-12-08T00:00:00.000Z', 'mix'))
    await repos.sessions.add(session('2026-12-03T00:00:00.000Z', 'core'))
    const last = await repos.sessions.lastOfKind('core')
    expect(last?.date).toBe('2026-12-07T00:00:00.000Z')
    expect(await repos.sessions.lastOfKind('breathing')).toBeUndefined()
    expect((await repos.sessions.list()).map((s) => s.date)).toEqual([
      '2026-12-03T00:00:00.000Z',
      '2026-12-05T00:00:00.000Z',
      '2026-12-07T00:00:00.000Z',
      '2026-12-08T00:00:00.000Z',
    ])
  })
})

describe('avoided', () => {
  it('add est idempotent, list trié, remove retire', async () => {
    await repos.avoided.add('b')
    await repos.avoided.add('a')
    await repos.avoided.add('b')
    expect(await repos.avoided.list()).toEqual(['a', 'b'])
    await repos.avoided.remove('a')
    expect(await repos.avoided.list()).toEqual(['b'])
  })
})
