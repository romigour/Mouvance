import { ZONES } from './zones'
import type { Axis, PlanDay, SessionRecord, Weekday, WeeklyPlan, Zone } from './types'

export type DayStatus = 'done' | 'planned' | 'missed' | 'rest'

/** Plan par défaut : 4 jours (lundi, mercredi, vendredi, dimanche). */
export function defaultPlan(priorities: Axis[]): WeeklyPlan {
  const zone = priorities.find((a) => (ZONES as string[]).includes(a)) as Zone | undefined
  const wednesday = priorities.find((a) => a === 'core' || a === 'balance')
  const monday: PlanDay = { weekday: 0, kind: 'mobility', durationMin: 10 }
  if (zone) monday.zone = zone
  return {
    days: [
      monday,
      { weekday: 2, kind: wednesday === 'balance' ? 'balance' : 'core', durationMin: 10 },
      { weekday: 4, kind: 'mix', durationMin: 15 },
      { weekday: 6, kind: 'breathing', durationMin: 5 },
    ],
  }
}

/** 0 = lundi, 6 = dimanche. */
export function weekdayOf(date: Date): Weekday {
  return ((date.getDay() + 6) % 7) as Weekday
}

function addDays(date: Date, n: number): Date {
  const d = new Date(date)
  d.setDate(d.getDate() + n)
  return d
}

/** Lundi 00:00, heure locale. */
export function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return addDays(d, -weekdayOf(d))
}

export function planDayFor(plan: WeeklyPlan, date: Date): PlanDay | undefined {
  const wd = weekdayOf(date)
  return plan.days.find((d) => d.weekday === wd)
}

function dayKey(d: Date): number {
  return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate()
}

export function weekStatus(
  plan: WeeklyPlan | undefined,
  sessions: SessionRecord[],
  today: Date,
  since?: Date,
): { date: Date; weekday: Weekday; status: DayStatus; planDay?: PlanDay }[] {
  const monday = startOfWeek(today)
  const todayKey = dayKey(today)
  const sinceKey = since ? dayKey(since) : undefined
  const doneKeys = new Set(sessions.map((s) => dayKey(new Date(s.date))))
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i)
    const weekday = i as Weekday
    const key = dayKey(date)
    const found = plan?.days.find((d) => d.weekday === weekday)
    // Avant l'installation de l'app, un jour prévu sans séance n'est ni manqué ni compté.
    const planDay = found && !(sinceKey !== undefined && key < sinceKey && !doneKeys.has(key)) ? found : undefined
    let status: DayStatus = 'rest'
    if (doneKeys.has(key)) status = 'done'
    else if (planDay) status = key >= todayKey ? 'planned' : 'missed'
    return planDay ? { date, weekday, status, planDay } : { date, weekday, status }
  })
}
