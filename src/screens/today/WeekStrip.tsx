import type { DayStatus } from '../../domain/plan'
import type { PlanDay } from '../../domain/types'
import { IconCheck, IconMinus } from '../../ui/icons'

export interface WeekDay {
  date: Date
  weekday: number
  status: DayStatus
  planDay?: PlanDay
}

const NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const LETTERS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const STATUS_TEXT: Record<DayStatus, string> = {
  done: 'faite',
  planned: 'prévue',
  missed: 'manquée',
  rest: 'repos',
}

function label(day: WeekDay, isToday: boolean): string {
  const base = `${NAMES[day.weekday]}${isToday ? ", aujourd'hui" : ''} : ${STATUS_TEXT[day.status]}`
  return day.status === 'planned' && day.planDay ? `${base}, ${day.planDay.durationMin} minutes` : base
}

function Mark({ day }: { day: WeekDay }) {
  switch (day.status) {
    case 'done':
      return (
        <span className="week-mark week-mark--done">
          <IconCheck />
        </span>
      )
    case 'planned':
      return <span className="week-mark week-mark--planned">{day.planDay?.durationMin}'</span>
    case 'missed':
      return (
        <span className="week-mark week-mark--missed">
          <IconMinus />
        </span>
      )
    case 'rest':
      return (
        <span className="week-mark">
          <span className="week-dot" />
        </span>
      )
  }
}

export function WeekStrip({ days, todayWeekday }: { days: WeekDay[]; todayWeekday: number }) {
  return (
    <ol className="week-strip">
      {days.map((day) => {
        const isToday = day.weekday === todayWeekday
        return (
          <li
            key={day.weekday}
            className={isToday ? 'week-day week-day--today' : 'week-day'}
            aria-label={label(day, isToday)}
          >
            <span className="week-letter">{LETTERS[day.weekday]}</span>
            <Mark day={day} />
          </li>
        )
      })}
    </ol>
  )
}
