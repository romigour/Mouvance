import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useRepos } from '../../app/data'
import { formatClock, secondsText } from '../../app/format'
import { exerciseCount, exerciseNumber, parseSessionParams } from '../../app/routine'
import { useRoutine } from '../../app/useRoutine'
import { findExercise } from '../../catalog'
import type { GeneratorContext } from '../../domain/generator'
import type { Profile, Routine, SessionRecord } from '../../domain/types'
import { KIND_LABELS, ZONE_LABELS } from '../../domain/zones'
import { Figure } from '../../figure/Figure'
import { announcementsFor, initialAnnouncements, sessionReducer, startSession } from '../../session/engine'
import type { Announcement, SessionEvent, SessionState } from '../../session/engine'
import { sharedAudioContext } from '../../session/sharedAudio'
import { createVoice, phrase } from '../../session/voice'
import type { Voice } from '../../session/voice'
import { keepScreenOn } from '../../session/wakeLock'
import { Button } from '../../ui/Button'
import { ProgressSegments } from '../../ui/ProgressSegments'
import { IconClose, IconPause, IconPlay, IconReplace, IconSkip } from '../../ui/icons'
import { replacementFor } from './replacement'
import type { SessionSummary } from './SessionEndPage'
import { useSessionClock } from './useSessionClock'
import './session.css'

const nameOf = (id: string) => findExercise(id)?.name ?? ''

export default function SessionPage() {
  const [params] = useSearchParams()
  const parsed = parseSessionParams(params)
  const loaded = useRoutine(parsed?.request ?? null, parsed?.seed ?? 0)
  if (!parsed) return <Navigate to="/" replace />
  if (loaded.status === 'loading') return <p className="session-loading t-corps">Préparation…</p>
  if (loaded.value.routine.items.length === 0) return <EmptyRoutine />
  return <ActiveSession {...loaded.value} />
}

function ActiveSession({
  routine,
  ctx,
  profile,
}: {
  routine: Routine
  ctx: GeneratorContext
  profile: Profile
}) {
  const repos = useRepos()
  const navigate = useNavigate()
  const { request } = routine

  const [state, setState] = useState(() => startSession(routine))
  const stateRef = useRef(state)
  const [startIso] = useState(() => new Date().toISOString())
  const [replacedHere, setReplacedHere] = useState<string[]>([])
  // Même liste que `replacedHere`, lisible sans attendre le rendu (voir replace).
  const replacedRef = useRef<string[]>([])
  // Dernier état annoncé hors pause : après « Passer » ou « Remplacer » en pause, la reprise annonce la suite.
  const lastAnnouncedRef = useRef(state)
  const voiceRef = useRef<Voice | null>(null)
  const completedRuns = useRef(new Set<number>())
  const savedId = useRef<number | undefined>(undefined)
  const saveChain = useRef<Promise<void>>(Promise.resolve())

  const announce = (list: Announcement[]) => {
    for (const a of list) {
      if (a.kind === 'countdown') voiceRef.current?.beep()
      else {
        const text = phrase(a, nameOf)
        if (text) voiceRef.current?.speak(text)
      }
    }
  }

  /** Écritures sérialisées ; l'id de la première sert à toutes les suivantes. */
  const persist = (snapshot: SessionState, complete: boolean): Promise<void> => {
    saveChain.current = saveChain.current
      .then(async () => {
        const record: SessionRecord = {
          date: startIso,
          kind: request.kind,
          elapsedSec: snapshot.elapsedSec,
          exerciseIds: snapshot.doneIds,
          complete,
        }
        if (request.zone) record.zone = request.zone
        if (savedId.current !== undefined) record.id = savedId.current
        savedId.current = await repos.sessions.save(record)
      })
      .catch((error: unknown) => console.error('Enregistrement de la séance impossible', error))
    return saveChain.current
  }

  const finish = async (final: SessionState) => {
    const done = completedRuns.current.size
    if (done > 0) await persist(final, true)
    const summary: SessionSummary = {
      elapsedSec: final.elapsedSec,
      done,
      total: exerciseCount(final.items),
      kind: request.kind,
      ambiance: request.ambiance,
    }
    if (request.zone) summary.zone = request.zone
    navigate('/seance/fin', { replace: true, state: summary })
  }

  const step = useCallback((event: SessionEvent) => {
    const prev = stateRef.current
    const next = sessionReducer(prev, event)
    if (next === prev) return
    stateRef.current = next
    setState(next)

    if (next.paused) voiceRef.current?.cancel()
    else {
      announce(announcementsFor(lastAnnouncedRef.current, next))
      lastAnnouncedRef.current = next
    }

    const endedRun = event.type === 'tick' && prev.phase === 'exercise' && next.phase !== 'exercise'
    if (endedRun) completedRuns.current.add(exerciseNumber(prev.items, prev.index))
    if (next.phase === 'finished') void finish(next)
    else if (endedRun) void persist(next, false)
    // announce, persist et finish ne lisent que des refs et des valeurs stables de la page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const voice = createVoice(profile.voiceEnabled, {
      audio: sharedAudioContext,
    })
    voiceRef.current = voice
    const initial = stateRef.current
    if (initial.index === 0 && initial.elapsedSec === 0) announce(initialAnnouncements(initial))
    let cancelled = false
    let release: (() => Promise<void>) | undefined
    void keepScreenOn().then((fn) => {
      if (cancelled) void fn()
      else release = fn
    })
    return () => {
      cancelled = true
      if (release) void release()
      // La fin de séance se prononce pendant la navigation : on ne la coupe pas.
      if (stateRef.current.phase !== 'finished') voice.cancel()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.voiceEnabled])

  useSessionClock(() => step({ type: 'tick' }), !state.paused && state.phase !== 'finished')

  const finished = state.phase === 'finished'
  const replacement = useMemo(
    () =>
      replacementFor(state, request, {
        ...ctx,
        avoided: [...ctx.avoided, ...replacedHere],
      }),
    // seuls les éléments, l'index et la phase changent la réponse
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.items, state.index, finished, request, ctx, replacedHere],
  )

  const item = state.items[Math.min(state.index, state.items.length - 1)]
  const exercise = findExercise(item.exerciseId)
  const nextItem = state.items[state.index + 1]
  const total = exerciseCount(state.items)
  const number = exerciseNumber(state.items, Math.min(state.index, state.items.length - 1))
  const title = [
    KIND_LABELS[request.kind],
    ...(request.zone ? [ZONE_LABELS[request.zone].toLowerCase()] : []),
    `${request.durationMin} min`,
  ].join(' · ')

  const close = () => {
    if (window.confirm('Arrêter la séance ?')) navigate('/', { replace: true })
  }
  const replace = () => {
    // L'état courant peut avoir avancé depuis le dernier rendu : on le relit et on recalcule.
    const current = stateRef.current
    const items = replacementFor(current, request, {
      ...ctx,
      avoided: [...ctx.avoided, ...replacedRef.current],
    })
    if (!items) return
    const replacedId = current.items[current.index].exerciseId
    repos.avoided
      .add(replacedId, new Date().toISOString())
      .catch((error: unknown) => console.error('Enregistrement de l’exercice évité impossible', error))
    replacedRef.current = [...replacedRef.current, replacedId]
    setReplacedHere(replacedRef.current)
    step({ type: 'replace', items })
  }

  const sideText = (side: 'left' | 'right') => (side === 'left' ? 'côté gauche' : 'côté droit')
  const sameExercise = nextItem && nextItem.exerciseId === item.exerciseId

  return (
    <div className="session">
      <header className="session-head">
        <button type="button" className="session-close" aria-label="Fermer" onClick={close}>
          <IconClose />
        </button>
        <p className="session-title">{title}</p>
        <p className="session-count">
          {number} / {total}
        </p>
      </header>
      <div className="session-progress">
        <ProgressSegments total={total} current={number} label={`Exercice ${number} sur ${total}`} />
      </div>

      <div className="session-heading">
        <div>
          {state.phase === 'transition' && <p className="session-prepare t-intitule">Prépare-toi</p>}
          <h1 className="t-titre-ecran">{exercise?.name ?? ''}</h1>
        </div>
        {item.side && <p className="session-badge">{item.side === 'left' ? 'Côté gauche' : 'Côté droit'}</p>}
      </div>

      <div className="session-figure">
        {exercise && (
          <Figure
            spec={exercise.figure}
            mode="animated"
            label={item.side ? `${exercise.name}, ${sideText(item.side)}` : exercise.name}
          />
        )}
      </div>

      <p className="t-chrono session-clock" role="timer" aria-live="off">
        {formatClock(state.remainingSec)}
      </p>

      <ul className="session-cues">
        {(exercise?.cues ?? []).slice(0, 2).map((cue) => (
          <li key={cue}>{cue}</li>
        ))}
      </ul>

      <div className="session-controls">
        <button type="button" className="session-control" disabled={!replacement} onClick={replace}>
          <span className="session-control-slot">
            <span className="session-control-icon">
              <IconReplace />
            </span>
          </span>
          Remplacer
        </button>
        <button
          type="button"
          className="session-control session-control--main"
          onClick={() => step({ type: state.paused ? 'resume' : 'pause' })}
        >
          <span className="session-control-icon">
            {state.paused ? <IconPlay size={30} /> : <IconPause />}
          </span>
          {state.paused ? 'Reprendre' : 'Pause'}
        </button>
        <button type="button" className="session-control" onClick={() => step({ type: 'skip' })}>
          <span className="session-control-slot">
            <span className="session-control-icon">
              <IconSkip />
            </span>
          </span>
          Passer
        </button>
      </div>

      <div className="session-next">
        {!nextItem ? (
          <p>Ensuite : fin de la séance</p>
        ) : sameExercise && nextItem.side ? (
          <p>
            Ensuite : <strong>{nameOf(nextItem.exerciseId)}</strong>, {sideText(nextItem.side)}
          </p>
        ) : (
          <>
            <p>
              Ensuite : <strong>{nameOf(nextItem.exerciseId)}</strong>
            </p>
            <p>{secondsText(nextItem.durationSec)}</p>
          </>
        )}
      </div>
    </div>
  )
}

function EmptyRoutine() {
  const navigate = useNavigate()
  return (
    <div className="session-empty">
      <p className="t-corps">Aucun exercice ne correspond à ce choix.</p>
      <Button onClick={() => navigate('/', { replace: true })}>Retour à l'accueil</Button>
    </div>
  )
}
