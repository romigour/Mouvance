import { useState } from 'react'
import { useNavigate } from 'react-router'
import { equipmentText, exerciseCount, routineEquipment, sessionPath } from '../../app/routine'
import { useRoutine } from '../../app/useRoutine'
import { ambianceAt } from '../../domain/ambiance'
import type { Ambiance, DurationMin, RoutineKind, RoutineRequest, Zone } from '../../domain/types'
import { KIND_LABELS, ZONES, ZONE_LABELS } from '../../domain/zones'
import { unlockAudio } from '../../session/sharedAudio'
import { Button } from '../../ui/Button'
import { Chip } from '../../ui/Chip'
import { IconPlay } from '../../ui/icons'
import { TopBar } from '../../ui/TopBar'
import './routine.css'

const KINDS: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
const DURATIONS: DurationMin[] = [5, 10, 15]
const AMBIANCES: { value: Ambiance; label: string }[] = [
  { value: 'morning', label: 'Matin dynamique' },
  { value: 'evening', label: 'Soir calme' },
]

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
    <>
      <TopBar title="Autre routine" back={{ to: '/' }} />
      <div className="other">
        <section>
          <h2 className="t-etiquette other-title">Type</h2>
          <div className="other-chips">
            {KINDS.map((k) => (
              <Chip key={k} selected={kind === k} onClick={() => chooseKind(k)}>
                {k === 'mix' ? 'Mix · plusieurs types' : KIND_LABELS[k]}
              </Chip>
            ))}
          </div>
        </section>
        {kind !== 'breathing' && (
          <section>
            <h2 className="t-etiquette other-title">Zone (facultative)</h2>
            <div className="other-chips">
              <Chip selected={zone === undefined} onClick={() => setZone(undefined)}>
                Toutes
              </Chip>
              {ZONES.map((z) => (
                <Chip key={z} selected={zone === z} onClick={() => setZone(z)}>
                  {ZONE_LABELS[z]}
                </Chip>
              ))}
            </div>
          </section>
        )}
        <section>
          <h2 className="t-etiquette other-title">Durée</h2>
          <div className="other-chips">
            {DURATIONS.map((d) => (
              <Chip key={d} selected={durationMin === d} onClick={() => setDurationMin(d)}>
                {d} min
              </Chip>
            ))}
          </div>
        </section>
        <section>
          <h2 className="t-etiquette other-title">Ambiance (selon l'heure)</h2>
          <div className="other-chips">
            {AMBIANCES.map((a) => (
              <Chip key={a.value} selected={ambiance === a.value} onClick={() => setAmbiance(a.value)}>
                {a.label}
              </Chip>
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
    </>
  )
}
