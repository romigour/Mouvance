import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { equipmentText, exerciseCount, routineEquipment, sessionPath } from '../../app/routine'
import { useRoutine } from '../../app/useRoutine'
import { ambianceAt } from '../../domain/ambiance'
import type { Ambiance, DurationMin, RoutineKind, RoutineRequest, Zone } from '../../domain/types'
import { KIND_LABELS, ZONES, ZONE_LABELS } from '../../domain/zones'
import { unlockAudio } from '../../session/sharedAudio'
import { Button } from '../../ui/Button'
import { IconCheck, IconMoon, IconPlay, IconSun } from '../../ui/icons'
import { TopBar } from '../../ui/TopBar'
import './routine.css'

const KINDS: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
const DURATIONS: DurationMin[] = [5, 10, 15]
const AMBIANCES: { value: Ambiance; label: string; title: string; hint: string; icon: ReactNode }[] = [
  { value: 'morning', label: 'Matin dynamique', title: 'Matin', hint: 'dynamique', icon: <IconSun /> },
  { value: 'evening', label: 'Soir calme', title: 'Soir', hint: 'calme', icon: <IconMoon size={22} /> },
]

function Tile({
  selected,
  onClick,
  variant,
  label,
  wide,
  children,
}: {
  selected: boolean
  onClick: () => void
  variant: 'tile' | 'pill' | 'ambiance'
  label?: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={`tile tile--${variant}${wide ? ' tile--wide' : ''}`}
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
    >
      {selected && variant !== 'ambiance' && <IconCheck size={variant === 'tile' ? 18 : 16} />}
      {children}
    </button>
  )
}

export default function OtherRoutinePage() {
  const navigate = useNavigate()
  const [kind, setKind] = useState<RoutineKind>('mobility')
  const [zone, setZone] = useState<Zone | undefined>()
  const [durationMin, setDurationMin] = useState<DurationMin>(10)
  const [ambiance, setAmbiance] = useState<Ambiance>(() => ambianceAt(new Date()))
  const [seed] = useState(() => Date.now() % 2147483647)

  const request: RoutineRequest = { kind, durationMin, ambiance }
  if (zone) request.zone = zone
  const routine = useRoutine(request, seed)

  const chooseKind = (next: RoutineKind) => {
    setKind(next)
    if (next === 'breathing') setZone(undefined)
  }
  const start = () => {
    unlockAudio()
    navigate(sessionPath(request, seed))
  }

  return (
    <div className="other-page">
      <TopBar title="Autre routine" back={{ to: '/' }} />
      <div className="other">
        <section>
          <h2 className="t-etiquette other-title">Type</h2>
          <div className="other-grid other-grid--2">
            {KINDS.map((k) => (
              <Tile key={k} variant="tile" wide={k === 'mix'} selected={kind === k} onClick={() => chooseKind(k)}>
                {k === 'mix' ? 'Mix · plusieurs types' : KIND_LABELS[k]}
              </Tile>
            ))}
          </div>
        </section>
        {kind !== 'breathing' && (
          <section>
            <h2 className="t-etiquette other-title">Zone (facultative)</h2>
            <div className="other-chips">
              <Tile variant="pill" selected={zone === undefined} onClick={() => setZone(undefined)}>
                Toutes
              </Tile>
              {ZONES.map((z) => (
                <Tile key={z} variant="pill" selected={zone === z} onClick={() => setZone(z)}>
                  {ZONE_LABELS[z]}
                </Tile>
              ))}
            </div>
          </section>
        )}
        <section>
          <h2 className="t-etiquette other-title">Durée</h2>
          <div className="other-grid other-grid--3">
            {DURATIONS.map((d) => (
              <Tile key={d} variant="tile" selected={durationMin === d} onClick={() => setDurationMin(d)}>
                {d} min
              </Tile>
            ))}
          </div>
        </section>
        <section>
          <h2 className="t-etiquette other-title">Ambiance (selon l'heure)</h2>
          <div className="other-grid other-grid--2">
            {AMBIANCES.map((a) => (
              <Tile
                key={a.value}
                variant="ambiance"
                label={a.label}
                selected={ambiance === a.value}
                onClick={() => setAmbiance(a.value)}
              >
                {a.icon}
                <span className="tile-text">
                  <span className="tile-title">{a.title}</span>
                  <span className="tile-hint">{a.hint}</span>
                </span>
              </Tile>
            ))}
          </div>
        </section>
      </div>
      <footer className="other-footer">
        <p className="t-secondaire other-summary">
          {routine.status === 'ready'
            ? `${durationMin} min · ${exerciseCount(routine.value.routine.items)} exercices · ${equipmentText(routineEquipment(routine.value.routine.items))}`
            : ' '}
        </p>
        <Button icon={<IconPlay />} onClick={start}>
          Commencer
        </Button>
      </footer>
    </div>
  )
}
