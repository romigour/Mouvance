import type {
  Profile,
  RoutineKind,
  SessionRecord,
  TestResult,
  WeeklyPlan,
} from '../domain/types'
import { MouvanceDB } from './db'

export interface ProfileRepository {
  get(): Promise<Profile | undefined>
  save(p: Profile): Promise<void>
}

export interface PlanRepository {
  get(): Promise<WeeklyPlan | undefined>
  save(p: WeeklyPlan): Promise<void>
}

export interface TestResultRepository {
  add(r: TestResult): Promise<number>
  /** Par date croissante. */
  list(): Promise<TestResult[]>
}

export interface SessionRepository {
  add(s: SessionRecord): Promise<number>
  /** Insère quand `s.id` est absent, remplace sinon. Rend l'id. */
  save(s: SessionRecord): Promise<number>
  /** Par date croissante. */
  list(): Promise<SessionRecord[]>
  lastOfKind(kind: RoutineKind): Promise<SessionRecord | undefined>
}

export interface AvoidedRepository {
  list(): Promise<string[]>
  get(id: string): Promise<{ exerciseId: string; since?: string } | undefined>
  /** `since` (date ISO) remplace toute date précédente. */
  add(id: string, since?: string): Promise<void>
  remove(id: string): Promise<void>
}

export interface Repositories {
  profile: ProfileRepository
  plan: PlanRepository
  testResults: TestResultRepository
  sessions: SessionRepository
  avoided: AvoidedRepository
}

export function createDexieRepositories(db: MouvanceDB = new MouvanceDB()): Repositories {
  return {
    profile: {
      async get() {
        const row = await db.profile.get('me')
        if (!row) return undefined
        const { id: _id, ...profile } = row
        return profile
      },
      async save(p) {
        await db.profile.put({ ...p, id: 'me' })
      },
    },
    plan: {
      async get() {
        const row = await db.plan.get('current')
        if (!row) return undefined
        const { id: _id, ...plan } = row
        return plan
      },
      async save(p) {
        await db.plan.put({ ...p, id: 'current' })
      },
    },
    testResults: {
      // Copie : Dexie écrit la clé générée sur l'objet passé.
      add: (r) => db.testResults.add({ ...r }),
      list: () => db.testResults.orderBy('date').toArray(),
    },
    sessions: {
      add: (s) => db.sessions.add({ ...s }),
      save: (s) => db.sessions.put({ ...s }),
      list: () => db.sessions.orderBy('date').toArray(),
      async lastOfKind(kind) {
        const rows = await db.sessions.where('kind').equals(kind).sortBy('date')
        return rows[rows.length - 1]
      },
    },
    avoided: {
      async list() {
        const rows = await db.avoided.toArray()
        return rows.map((r) => r.exerciseId).sort()
      },
      get: (id) => db.avoided.get(id),
      async add(id, since) {
        await db.avoided.put(since === undefined ? { exerciseId: id } : { exerciseId: id, since })
      },
      async remove(id) {
        await db.avoided.delete(id)
      },
    },
  }
}
