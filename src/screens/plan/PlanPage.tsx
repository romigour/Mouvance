import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useRepos } from '../../app/data'
import type { DurationMin, PlanDay, RoutineKind, Weekday, WeeklyPlan, Zone } from '../../domain/types'
import { KIND_LABELS, ZONES, ZONE_LABELS } from '../../domain/zones'
import { Segmented } from '../../ui/Segmented'
import { Toggle } from '../../ui/Toggle'
import { toggleDay, updateDay } from './planEdit'
import './plan.css'

const DAY_NAMES = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]
const KINDS = Object.keys(KIND_LABELS) as RoutineKind[]
const DURATION_OPTIONS: { value: DurationMin; label: string }[] = [
  { value: 5, label: "5'" },
  { value: 10, label: "10'" },
  { value: 15, label: "15'" },
]

function summary(day: PlanDay | undefined): string {
  if (!day) return 'Repos'
  const zone = day.zone ? ` · ${ZONE_LABELS[day.zone].toLowerCase()}` : ''
  return `${KIND_LABELS[day.kind]}${zone} · ${day.durationMin} min`
}

function Chevron() {
  return (
    <svg
      className="plan-select-chevron"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function SelectField({
  label,
  value,
  onChange,
  children,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="plan-field">
      <label className="plan-field-select">
        <span className="t-secondaire plan-field-label">{label}</span>
        <span className="plan-select">
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {children}
          </select>
          <Chevron />
        </span>
      </label>
    </div>
  )
}

export default function PlanPage() {
  const repos = useRepos()
  const [plan, setPlan] = useState<WeeklyPlan | undefined>()
  const [openDay, setOpenDay] = useState<Weekday | null>(null)

  useEffect(() => {
    let current = true
    repos.plan.get().then(
      (saved) => {
        if (current) setPlan(saved ?? { days: [] })
      },
      (error: unknown) => console.error('Chargement impossible', error),
    )
    return () => {
      current = false
    }
  }, [repos])

  const header = (activeCount: number) => (
    <header className="plan-head">
      <h1 className="t-titre-ecran">Plan</h1>
      <p className="t-secondaire">
        Se répète chaque semaine · {activeCount} {activeCount > 1 ? 'jours actifs' : 'jour actif'}
      </p>
    </header>
  )
  if (!plan) return header(0)

  const commit = (next: WeeklyPlan) => {
    setPlan(next)
    void repos.plan.save(next)
  }

  const onToggle = (weekday: Weekday, on: boolean) => {
    commit(toggleDay(plan, weekday))
    setOpenDay(on ? weekday : null)
  }

  return (
    <div className="plan-page">
      {header(plan.days.length)}
      <ol className="plan-list">
        {WEEKDAYS.map((weekday) => {
          const day = plan.days.find((d) => d.weekday === weekday)
          const open = !!day && openDay === weekday
          const name = DAY_NAMES[weekday]
          return (
            <li key={weekday} className={open ? 'plan-day plan-day--open' : 'plan-day'}>
              <div className="plan-row">
                <button
                  type="button"
                  className="plan-row-main"
                  aria-expanded={open}
                  onClick={() => day && setOpenDay(open ? null : weekday)}
                >
                  <span className="t-intitule">{name}</span>
                  <span className="t-secondaire">{summary(day)}</span>
                </button>
                <Toggle
                  checked={!!day}
                  label={`${name} actif`}
                  onChange={(on) => onToggle(weekday, on)}
                />
              </div>
              {open && day && (
                <div className="plan-edit">
                  <SelectField
                    label="Type"
                    value={day.kind}
                    onChange={(v) => commit(updateDay(plan, weekday, { kind: v as RoutineKind }))}
                  >
                    {KINDS.map((k) => (
                      <option key={k} value={k}>
                        {KIND_LABELS[k]}
                      </option>
                    ))}
                  </SelectField>
                  {day.kind !== 'breathing' && (
                    <SelectField
                      label="Zone"
                      value={day.zone ?? ''}
                      onChange={(v) =>
                        commit(updateDay(plan, weekday, { zone: v ? (v as Zone) : undefined }))
                      }
                    >
                      <option value="">Toutes</option>
                      {ZONES.map((z) => (
                        <option key={z} value={z}>
                          {ZONE_LABELS[z]}
                        </option>
                      ))}
                    </SelectField>
                  )}
                  <div className="plan-field">
                    <span className="t-secondaire plan-field-label">Durée</span>
                    <Segmented
                      label="Durée"
                      options={DURATION_OPTIONS}
                      value={day.durationMin}
                      onChange={(v) => commit(updateDay(plan, weekday, { durationMin: v }))}
                    />
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
