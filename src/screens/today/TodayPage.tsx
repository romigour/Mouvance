import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLoad } from '../../app/data'
import { formatLongDate, greeting } from '../../app/format'
import {
  daySeed,
  equipmentText,
  exerciseCount,
  routineEquipment,
  sessionPath,
  todayRequest,
} from '../../app/routine'
import { useRoutine } from '../../app/useRoutine'
import { useToday } from '../../app/useToday'
import { getExercise } from '../../catalog'
import { ambianceAt } from '../../domain/ambiance'
import { weekStatus, weekdayOf } from '../../domain/plan'
import { isTestDue, weekCompletion } from '../../domain/progress'
import type { Ambiance } from '../../domain/types'
import { KIND_LABELS, ZONE_LABELS } from '../../domain/zones'
import { Figure } from '../../figure/Figure'
import { unlockAudio } from '../../session/sharedAudio'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { IconCheck, IconChevron, IconClock, IconMoon, IconPlay, IconProfile, IconSettings } from '../../ui/icons'
import { WeekStrip } from './WeekStrip'
import './today.css'

export default function TodayPage() {
  const navigate = useNavigate()
  const now = useToday()
  // Le choix d'ambiance ne vaut que pour le jour où il a été fait.
  const [choice, setChoice] = useState<{ day: Date; value: Ambiance }>()
  const ambiance = choice?.day === now ? choice.value : ambianceAt(now)
  const data = useLoad(
    async (r) => ({
      plan: await r.plan.get(),
      sessions: await r.sessions.list(),
      results: await r.testResults.list(),
      profile: await r.profile.get(),
    }),
    [now],
  )
  const loaded = data.status === 'ready' ? data.value : undefined
  const planned = loaded ? todayRequest(loaded.plan, now, ambiance) : undefined
  const hasResult = (loaded?.results.length ?? 0) > 0
  const routine = useRoutine(hasResult && planned ? planned.request : null, daySeed(now))

  const header = (
    <header className="today-head">
      <div>
        <p className="t-secondaire today-date">{formatLongDate(now)}</p>
        <h1 className="t-titre-ecran">{greeting(now)}</h1>
      </div>
      <Link to="/profil" className="today-profile" aria-label="Profil">
        <IconProfile />
      </Link>
    </header>
  )
  if (!loaded || !planned) return header

  const { plan, sessions, results, profile } = loaded
  const since = profile ? new Date(profile.createdAt) : undefined
  const complete = sessions.filter((s) => s.complete)
  const week = weekStatus(plan, complete, now, since)
  const todayWeekday = weekdayOf(now)
  const doneToday = week[todayWeekday].status === 'done'
  const completion = weekCompletion(plan, complete, now, since)
  const { request } = planned

  const start = () => {
    unlockAudio()
    navigate(sessionPath(request, daySeed(now)))
  }

  const title = planned.planned
    ? `${KIND_LABELS[request.kind]}${request.zone ? ` · ${ZONE_LABELS[request.zone].toLowerCase()}` : ''}`
    : 'Envie de bouger ?'
  const ready = routine.status === 'ready' ? routine.value.routine : undefined
  const first = ready?.items[0] && getExercise(ready.items[0].exerciseId)

  return (
    <>
      {header}
      <div className="today">
        {hasResult ? (
          <Card className="day-card">
            <div className="day-figure">
              {first && <Figure spec={first.figure} mode="still" label={first.name} />}
            </div>
            <div className="day-text">
              <div className="day-row">
                {doneToday ? (
                  <p className="t-etiquette day-done">
                    <IconCheck size={16} />
                    Séance du jour faite
                  </p>
                ) : (
                  <p className="t-etiquette day-label">{planned.planned ? 'Au programme' : 'Jour de repos'}</p>
                )}
                <button
                  type="button"
                  className="day-ambiance t-secondaire"
                  onClick={() => setChoice({ day: now, value: ambiance === 'morning' ? 'evening' : 'morning' })}
                >
                  {ambiance === 'evening' && <IconMoon />}
                  {ambiance === 'evening' ? 'Soir · calme' : 'Matin · dynamique'}
                </button>
              </div>
              <h2 className="t-titre-carte">{title}</h2>
              <p className="t-corps day-meta">
                {ready
                  ? `${request.durationMin} min · ${exerciseCount(ready.items)} exercices · ${equipmentText(routineEquipment(ready.items))}`
                  : ' '}
              </p>
            </div>
            <Button variant={doneToday ? 'secondary' : 'primary'} icon={<IconPlay />} onClick={start}>
              {doneToday ? 'Recommencer' : 'Commencer'}
            </Button>
          </Card>
        ) : (
          <Card className="day-card">
            <h2 className="t-titre-carte">Test de départ</h2>
            <p className="t-corps">Environ 10 minutes pour régler tes séances sur ton niveau.</p>
            <Button onClick={() => navigate('/test')}>Faire le test</Button>
          </Card>
        )}

        <Link to="/routine" className="row row--card today-other">
          <span className="row-icon">
            <IconSettings />
          </span>
          <span className="row-text">
            <span className="t-intitule">Autre routine</span>
            <span className="t-secondaire">Type, zone, durée au choix</span>
          </span>
          <IconChevron />
        </Link>

        <section className="week" aria-labelledby="week-title">
          <div className="week-head">
            <h2 id="week-title" className="t-etiquette">
              Cette semaine
            </h2>
            <p className="week-count">
              {completion.done} / {completion.planned} faites
            </p>
          </div>
          <WeekStrip days={week} todayWeekday={todayWeekday} />
          <ul className="t-secondaire week-legend">
            <li>
              <span className="week-mark week-mark--done week-swatch" aria-hidden="true" />
              Faite
            </li>
            <li>
              <span className="week-mark week-mark--planned week-swatch" aria-hidden="true" />
              Prévue
            </li>
            <li>
              <span className="week-mark week-mark--missed week-swatch" aria-hidden="true" />
              Manquée
            </li>
            <li>
              <span className="week-swatch week-swatch--rest" aria-hidden="true">
                <span className="week-dot" />
              </span>
              Repos
            </li>
          </ul>
        </section>

        {hasResult && isTestDue(results, now) && (
          <Link to="/test" className="row row--card">
            <span className="row-icon">
              <IconClock />
            </span>
            <span className="row-text">
              <span className="t-intitule">Refaire le test</span>
              <span className="t-secondaire">4 semaines depuis ton dernier test</span>
            </span>
            <IconChevron />
          </Link>
        )}
      </div>
    </>
  )
}
