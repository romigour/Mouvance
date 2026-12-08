import { describe, expect, it } from 'vitest'
import type { SessionRecord } from '../domain/types'
import { createMemoryRepositories } from './memory'
import { describeRepositories } from './repositories.contract'

describeRepositories('mémoire', () => createMemoryRepositories())

const session = (date: string, id?: number): SessionRecord =>
  ({
    id,
    date,
    kind: 'core',
    elapsedSec: 60,
    exerciseIds: ['a'],
    complete: true,
  }) as SessionRecord

describe('createMemoryRepositories(graine)', () => {
  it('relit la graine triée et continue les ids après le plus grand', async () => {
    const repos = createMemoryRepositories({
      sessions: [session('2026-12-08T00:00:00.000Z', 7), session('2026-12-01T00:00:00.000Z', 3)],
      avoided: [{ exerciseId: 'b' }, { exerciseId: 'a', since: '2026-12-02T00:00:00.000Z' }],
    })
    expect((await repos.sessions.list()).map((s) => s.id)).toEqual([3, 7])
    expect(await repos.avoided.list()).toEqual(['a', 'b'])
    expect(await repos.sessions.add(session('2026-12-09T00:00:00.000Z'))).toBe(8)
  })
  it('ne partage aucun état avec la graine ni avec les valeurs rendues', async () => {
    const seed = { sessions: [session('2026-12-01T00:00:00.000Z', 1)] }
    const repos = createMemoryRepositories(seed)
    seed.sessions[0].elapsedSec = 999
    const [read] = await repos.sessions.list()
    expect(read.elapsedSec).toBe(60)
    read.elapsedSec = 1
    expect((await repos.sessions.list())[0].elapsedSec).toBe(60)
  })
})
