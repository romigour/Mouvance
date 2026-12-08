import { formatShortDate, secondsText } from '../../app/format'
import type { SessionRecord, TestResult } from '../../domain/types'

export type SeriesPoint = { date: string; seconds: number }

export function historyStart(sessions: SessionRecord[], results: TestResult[]): Date | undefined {
  const times = [...sessions, ...results].map((r) => new Date(r.date).getTime())
  return times.length === 0 ? undefined : new Date(Math.min(...times))
}

export function deltaText(series: SeriesPoint[]): { text: string; positive: boolean } | null {
  if (series.length < 2) return null
  const first = series[0]
  const d = series[series.length - 1].seconds - first.seconds
  const since = `depuis le ${formatShortDate(new Date(first.date))}`
  if (d > 0) return { text: `+${secondsText(d)} ${since}`, positive: true }
  if (d === 0) return { text: `= ${since}`, positive: false }
  return { text: `−${secondsText(-d)} ${since}`, positive: false }
}
