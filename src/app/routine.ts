import { CATALOG } from '../catalog'
import { computePriorities } from '../domain/levels'
import type { GeneratorContext } from '../domain/generator'
import { planDayFor } from '../domain/plan'
import type {
  Ambiance,
  DurationMin,
  Equipment,
  Levels,
  Profile,
  RoutineItem,
  RoutineKind,
  RoutineRequest,
  SessionRecord,
  TestResult,
  WeeklyPlan,
  Zone,
} from '../domain/types'
import { AXES, EQUIPMENT_LABELS, ZONES } from '../domain/zones'

export const BASE_LEVELS: Levels = Object.fromEntries(AXES.map((a) => [a, 1])) as Levels

const KINDS: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
const DURATIONS: DurationMin[] = [5, 10, 15]
const AMBIANCES: Ambiance[] = ['morning', 'evening']

export function daySeed(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

export function todayRequest(
  plan: WeeklyPlan | undefined,
  date: Date,
  ambiance: Ambiance,
): { request: RoutineRequest; planned: boolean } {
  const day = plan ? planDayFor(plan, date) : undefined
  if (!day) return { request: { kind: 'mix', durationMin: 5, ambiance }, planned: false }
  const request: RoutineRequest = { kind: day.kind, durationMin: day.durationMin, ambiance }
  if (day.zone) request.zone = day.zone
  return { request, planned: true }
}

export function makeGeneratorContext(input: {
  profile: Profile
  lastResult?: TestResult
  avoided: string[]
  lastSession?: SessionRecord
  seed: number
}): GeneratorContext {
  const { profile, lastResult } = input
  const levels = lastResult?.levels ?? BASE_LEVELS
  return {
    catalog: CATALOG,
    levels,
    priorities: lastResult ? computePriorities(levels, profile) : [],
    equipment: profile.equipment,
    avoided: input.avoided,
    lastSessionExerciseIds: input.lastSession?.exerciseIds ?? [],
    endWithBreathing: profile.endWithBreathing,
    seed: input.seed,
  }
}

/** Début de chaque suite d'éléments consécutifs de même exercice. */
function runStarts(items: RoutineItem[]): number[] {
  const starts: number[] = []
  items.forEach((item, i) => {
    if (i === 0 || items[i - 1].exerciseId !== item.exerciseId) starts.push(i)
  })
  return starts
}

export const exerciseCount = (items: RoutineItem[]): number => runStarts(items).length

export function exerciseNumber(items: RoutineItem[], index: number): number {
  return runStarts(items).filter((start) => start <= index).length
}

export function routineEquipment(items: RoutineItem[]): Equipment[] {
  const used = new Set<Equipment>()
  for (const item of items) {
    CATALOG.find((e) => e.id === item.exerciseId)?.equipment.forEach((eq) => used.add(eq))
  }
  return (Object.keys(EQUIPMENT_LABELS) as Equipment[]).filter((eq) => used.has(eq))
}

export function equipmentText(eq: Equipment[]): string {
  if (eq.length === 0) return 'sans matériel'
  return eq.map((e) => EQUIPMENT_LABELS[e].toLowerCase()).join(', ')
}

export function sessionPath(request: RoutineRequest, seed: number): string {
  const params = new URLSearchParams()
  params.set('kind', request.kind)
  if (request.zone !== undefined) params.set('zone', request.zone)
  params.set('min', String(request.durationMin))
  params.set('amb', request.ambiance)
  params.set('seed', String(seed))
  return `/seance?${params.toString()}`
}

export function parseSessionParams(
  search: URLSearchParams,
): { request: RoutineRequest; seed: number } | null {
  const kind = search.get('kind') as RoutineKind | null
  const zone = search.get('zone') as Zone | null
  const min = Number(search.get('min'))
  const amb = search.get('amb') as Ambiance | null
  const seedText = search.get('seed')
  if (!kind || !KINDS.includes(kind)) return null
  if (zone !== null && !ZONES.includes(zone)) return null
  if (!DURATIONS.includes(min as DurationMin)) return null
  if (!amb || !AMBIANCES.includes(amb)) return null
  if (seedText === null || !/^\d+$/.test(seedText)) return null
  const request: RoutineRequest = { kind, durationMin: min as DurationMin, ambiance: amb }
  if (zone) request.zone = zone
  return { request, seed: Number(seedText) }
}
