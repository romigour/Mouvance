import type { Profile, SessionRecord, TestResult, WeeklyPlan } from '../domain/types'
import type { Repositories } from './repositories'

export interface MemorySeed {
  profile?: Profile
  plan?: WeeklyPlan
  testResults?: TestResult[]
  sessions?: SessionRecord[]
  avoided?: { exerciseId: string; since?: string }[]
}

type Avoided = { exerciseId: string; since?: string }

const copy = <T>(v: T): T => structuredClone(v)
const byDate = <T extends { date: string }>(a: T, b: T) => a.date.localeCompare(b.date)

/** Table à clé numérique : ids de 1 en haut, après le plus grand id de la graine. */
function numbered<T extends { id?: number; date: string }>(seed: T[] = []) {
  const rows = new Map<number, T>()
  let last = 0
  for (const r of seed) {
    const id = r.id ?? ++last
    last = Math.max(last, id)
    rows.set(id, { ...copy(r), id })
  }
  return {
    insert(r: T): number {
      const id = ++last
      rows.set(id, { ...copy(r), id })
      return id
    },
    put(r: T): number {
      if (r.id === undefined) return this.insert(r)
      last = Math.max(last, r.id)
      rows.set(r.id, copy(r))
      return r.id
    },
    sorted(): T[] {
      return [...rows.values()].sort(byDate).map(copy)
    },
  }
}

export function createMemoryRepositories(seed: MemorySeed = {}): Repositories {
  let profile = seed.profile && copy(seed.profile)
  let plan = seed.plan && copy(seed.plan)
  const testResults = numbered(seed.testResults)
  const sessions = numbered(seed.sessions)
  const avoided = new Map<string, Avoided>((seed.avoided ?? []).map((a) => [a.exerciseId, copy(a)]))

  return {
    profile: {
      get: async () => profile && copy(profile),
      async save(p) {
        profile = copy(p)
      },
    },
    plan: {
      get: async () => plan && copy(plan),
      async save(p) {
        plan = copy(p)
      },
    },
    testResults: {
      add: async (r) => testResults.insert(r),
      list: async () => testResults.sorted(),
    },
    sessions: {
      add: async (s) => sessions.insert(s),
      save: async (s) => sessions.put(s),
      list: async () => sessions.sorted(),
      async lastOfKind(kind) {
        return sessions
          .sorted()
          .filter((s) => s.kind === kind)
          .at(-1)
      },
    },
    avoided: {
      list: async () => [...avoided.keys()].sort(),
      async get(id) {
        const row = avoided.get(id)
        return row && copy(row)
      },
      async add(id, since) {
        avoided.set(id, since === undefined ? { exerciseId: id } : { exerciseId: id, since })
      },
      async remove(id) {
        avoided.delete(id)
      },
    },
  }
}
