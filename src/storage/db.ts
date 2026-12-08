import Dexie, { type Table } from 'dexie'
import type { Profile, SessionRecord, TestResult, WeeklyPlan } from '../domain/types'

export type ProfileRow = Profile & { id: 'me' }
export type PlanRow = WeeklyPlan & { id: 'current' }
export interface AvoidedRow {
  exerciseId: string
  since?: string
}

export class MouvanceDB extends Dexie {
  profile!: Table<ProfileRow, string>
  plan!: Table<PlanRow, string>
  testResults!: Table<TestResult, number>
  sessions!: Table<SessionRecord, number>
  avoided!: Table<AvoidedRow, string>

  constructor() {
    super('mouvance')
    // `since` (avoided) n'est pas indexé : pas de nouvelle version du schéma.
    this.version(1).stores({
      profile: 'id',
      plan: 'id',
      testResults: '++id, date',
      sessions: '++id, date, kind',
      avoided: 'exerciseId',
    })
  }
}
