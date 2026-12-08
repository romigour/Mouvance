import { TEST_PROTOCOL } from '../catalog/testProtocol'
import { weekStatus } from './plan'
import { AXES } from './zones'
import type { Axis, Level, SessionRecord, TestResult, WeeklyPlan } from './types'

export const RETEST_DAYS = 28

export function sessionTotals(sessions: SessionRecord[]): { count: number; totalSec: number } {
  return {
    count: sessions.length,
    totalSec: sessions.reduce((sum, s) => sum + s.elapsedSec, 0),
  }
}

export function weekCompletion(
  plan: WeeklyPlan | undefined,
  sessions: SessionRecord[],
  today: Date,
  since?: Date,
): { done: number; planned: number } {
  const planned = weekStatus(plan, sessions, today, since).filter((d) => d.planDay)
  return { planned: planned.length, done: planned.filter((d) => d.status === 'done').length }
}

function byDate(results: TestResult[]): TestResult[] {
  return [...results].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
}

export function levelChanges(
  results: TestResult[],
): Record<Axis, { level: Level; delta: number }> | null {
  if (results.length === 0) return null
  const sorted = byDate(results)
  const last = sorted[sorted.length - 1]
  const previous = sorted.length > 1 ? sorted[sorted.length - 2] : undefined
  return Object.fromEntries(
    AXES.map((axis) => [
      axis,
      { level: last.levels[axis], delta: previous ? last.levels[axis] - previous.levels[axis] : 0 },
    ]),
  ) as Record<Axis, { level: Level; delta: number }>
}

export function nextTestDate(results: TestResult[], today: Date): Date {
  if (results.length === 0) return new Date(today)
  const sorted = byDate(results)
  const last = new Date(sorted[sorted.length - 1].date)
  return new Date(last.getFullYear(), last.getMonth(), last.getDate() + RETEST_DAYS)
}

export function isTestDue(results: TestResult[], today: Date): boolean {
  const next = nextTestDate(results, today)
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const n = new Date(next.getFullYear(), next.getMonth(), next.getDate()).getTime()
  return t >= n
}

export function timedSeries(
  results: TestResult[],
  itemId: string,
): { date: string; seconds: number }[] {
  const item = TEST_PROTOCOL.find((i) => i.id === itemId)
  if (!item || item.kind !== 'timed') return []
  const series: { date: string; seconds: number }[] = []
  for (const result of byDate(results)) {
    const answer = result.answers.find((a) => a.itemId === itemId)
    if (!answer) continue
    const sides = item.bilateral
      ? [answer.secondsLeft, answer.secondsRight].filter((s): s is number => s !== undefined)
      : answer.seconds !== undefined
        ? [answer.seconds]
        : []
    if (sides.length === 0) continue
    series.push({ date: result.date, seconds: Math.min(...sides) })
  }
  return series
}
