import type { PlanDay, Weekday, WeeklyPlan } from '../../domain/types'

const sorted = (days: PlanDay[]): PlanDay[] => [...days].sort((a, b) => a.weekday - b.weekday)

export function toggleDay(plan: WeeklyPlan, weekday: Weekday): WeeklyPlan {
  if (plan.days.some((d) => d.weekday === weekday)) {
    return { days: plan.days.filter((d) => d.weekday !== weekday) }
  }
  return { days: sorted([...plan.days, { weekday, kind: 'mobility', durationMin: 10 }]) }
}

export function updateDay(
  plan: WeeklyPlan,
  weekday: Weekday,
  patch: Partial<Omit<PlanDay, 'weekday'>>,
): WeeklyPlan {
  return {
    days: sorted(
      plan.days.map((d) => {
        if (d.weekday !== weekday) return d
        const { zone, ...rest } = { ...d, ...patch }
        return zone && rest.kind !== 'breathing' ? { ...rest, zone } : rest
      }),
    ),
  }
}
