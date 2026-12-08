import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Fragment, StrictMode } from 'react'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { exerciseCount, makeGeneratorContext } from '../../app/routine'
import { findExercise } from '../../catalog'
import { generateRoutine } from '../../domain/generator'
import type { Profile, RoutineRequest } from '../../domain/types'
import { BREATHING } from '../../catalog'
import { createMemoryRepositories } from '../../storage/memory'
import type { MemorySeed } from '../../storage/memory'
import SessionPage from './SessionPage'
import type { SessionSummary } from './SessionEndPage'
import * as replacement from './replacement'

vi.mock('./replacement', async (original) => {
  const actual = await original<typeof import('./replacement')>()
  return { replacementFor: vi.fn(actual.replacementFor) }
})

const profile: Profile = {
  sports: [],
  equipment: ['mat'],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: false,
  createdAt: '2026-12-01T08:00:00.000Z',
}
const request: RoutineRequest = {
  kind: 'mobility',
  durationMin: 5,
  ambiance: 'morning',
}
const SEED = 4
const routine = generateRoutine(request, makeGeneratorContext({ profile, avoided: [], seed: SEED }))
const first = findExercise(routine.items[0].exerciseId)!
const PATH = `/seance?kind=mobility&min=5&amb=morning&seed=${SEED}`

const speak = vi.fn()
const cancel = vi.fn()

class FakeUtterance {
  lang = ''
  voice: unknown
  text: string
  constructor(text: string) {
    this.text = text
  }
}

function End() {
  const state = useLocation().state as SessionSummary | null
  return (
    <div>
      <h1>Fin</h1>
      <p data-testid="summary">{state ? `${state.done}/${state.total}` : ''}</p>
    </div>
  )
}

function History() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      historique
    </button>
  )
}

function setup(path: string | string[] = PATH, strict = false, seed: MemorySeed = {}) {
  const repos = createMemoryRepositories({ profile, ...seed })
  const Wrap = strict ? StrictMode : Fragment
  render(
    <Wrap>
      <RepositoriesProvider repos={repos}>
        <MemoryRouter initialEntries={Array.isArray(path) ? path : [path]} initialIndex={Array.isArray(path) ? path.length - 1 : 0}>
          <History />
          <Routes>
            <Route path="/seance" element={<SessionPage />} />
            <Route path="/seance/fin" element={<End />} />
            <Route path="/" element={<h1>Accueil</h1>} />
          </Routes>
        </MemoryRouter>
      </RepositoriesProvider>
    </Wrap>,
  )
  return repos
}

const advance = (sec: number) =>
  act(async () => {
    for (let i = 0; i < sec; i++) await vi.advanceTimersByTimeAsync(1000)
  })

async function ready() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

const spoken = () => speak.mock.calls.map(([u]) => (u as FakeUtterance).text)

describe('SessionPage', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    speak.mockClear()
    cancel.mockClear()
    vi.stubGlobal('speechSynthesis', { speak, cancel, getVoices: () => [] })
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    vi.mocked(replacement.replacementFor).mockClear()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('des paramètres invalides ramènent à l’accueil', () => {
    setup('/seance?kind=nimporte')
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('annonce le premier exercice puis le lance après 5 s', async () => {
    setup()
    expect(screen.getByText('Préparation…')).toBeInTheDocument()
    await ready()
    expect(screen.getByText('Prépare-toi')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: first.name })).toBeInTheDocument()
    expect(screen.getByText('0:05')).toBeInTheDocument()
    expect(spoken()[0]).toMatch(new RegExp(`^Ensuite : ${first.name}`))
    await advance(5)
    expect(screen.queryByText('Prépare-toi')).not.toBeInTheDocument()
    expect(spoken()).toContain("C'est parti")
    expect(screen.getByText(formatSec(routine.items[0].durationSec))).toBeInTheDocument()
    expect(screen.getByRole('img', { name: new RegExp(first.name) })).toBeInTheDocument()
    for (const cue of first.cues.slice(0, 2)) expect(screen.getByText(cue)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Fermer' })).toBeInTheDocument()
    expect(screen.getByText(`1 / ${exerciseCount(routine.items)}`)).toBeInTheDocument()
  })

  it('écrit une séance partielle dès le premier exercice fait', async () => {
    const repos = setup()
    await ready()
    await advance(5 + routine.items[0].durationSec - 1)
    expect(await repos.sessions.list()).toHaveLength(0)
    await advance(1)
    const [record] = await repos.sessions.list()
    expect(await repos.sessions.list()).toHaveLength(1)
    expect(record).toMatchObject({
      kind: 'mobility',
      complete: false,
      exerciseIds: [first.id],
    })
    expect(record.elapsedSec).toBe(5 + routine.items[0].durationSec)
  })

  it('fermer avant le premier exercice n’enregistre rien', async () => {
    const repos = setup()
    await ready()
    await advance(8)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    cancel.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
    expect(await repos.sessions.list()).toHaveLength(0)
    expect(cancel).toHaveBeenCalled()
  })

  it('fermer remplace l’entrée d’historique : le retour système ne rouvre pas la séance', async () => {
    setup(['/', PATH])
    await ready()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'historique' }))
    await ready()
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
    expect(screen.queryByText('Prépare-toi')).not.toBeInTheDocument()
  })

  it('refuser la confirmation garde la séance', async () => {
    setup()
    await ready()
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByRole('heading', { name: first.name })).toBeInTheDocument()
  })

  it('la pause arrête le chrono et coupe les annonces', async () => {
    setup()
    await ready()
    await advance(2)
    expect(screen.getByText('0:03')).toBeInTheDocument()
    cancel.mockClear()
    speak.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    expect(cancel).toHaveBeenCalled()
    await advance(10)
    expect(screen.getByText('0:03')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    expect(speak).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    await advance(1)
    expect(screen.getByText('0:04')).toBeInTheDocument()
  })

  it('« Passer » pendant la pause : la reprise annonce l’exercice suivant', async () => {
    setup()
    await ready()
    await advance(2)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    speak.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    const target = routine.items[2]
    const side = target.side === 'left' ? ', côté gauche' : target.side === 'right' ? ', côté droit' : ''
    expect(spoken()).toEqual([`Ensuite : ${findExercise(target.exerciseId)!.name}${side}`])
  })

  it('pause puis reprise sans changement n’annonce aucun « Ensuite »', async () => {
    setup()
    await ready()
    await advance(1)
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    speak.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    expect(spoken().filter((t) => t.startsWith('Ensuite'))).toEqual([])
    expect(spoken()).toEqual([])
  })

  it('« Passer » ne compte pas l’exercice comme fait', async () => {
    const repos = setup()
    await ready()
    await advance(6)
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    await advance(5 + 1)
    expect(await repos.sessions.list()).toHaveLength(0)
  })

  it('la ligne « Ensuite » décrit la suite', async () => {
    setup()
    await ready()
    const next = routine.items[1]
    const nextName = findExercise(next.exerciseId)!.name
    const line = screen.getByText(/Ensuite :/, { selector: '.session-next p' }).closest('.session-next')!
    if (next.exerciseId === routine.items[0].exerciseId) {
      expect(line).toHaveTextContent(`Ensuite : ${nextName}, côté`)
    } else {
      expect(line).toHaveTextContent(new RegExp(`Ensuite : ${nextName}\\s*\\d+ (s|min)`))
    }
  })

  it('une séance menée au bout est complète et ouvre la fin de séance', async () => {
    const repos = setup()
    await ready()
    await advance(routine.items.reduce((s, i) => s + i.durationSec + 5, 0))
    expect(screen.getByRole('heading', { name: 'Fin' })).toBeInTheDocument()
    const total = exerciseCount(routine.items)
    expect(screen.getByTestId('summary')).toHaveTextContent(`${total}/${total}`)
    const sessions = await repos.sessions.list()
    expect(sessions).toHaveLength(1)
    expect(sessions[0]).toMatchObject({ complete: true })
    expect(sessions[0].elapsedSec).toBe(routine.items.reduce((s, i) => s + i.durationSec + 5, 0))
    expect(spoken().at(-1)).toBe('Séance terminée, bravo !')
  })

  it('une séance passée en entier sans rien faire n’est pas enregistrée', async () => {
    const repos = setup()
    await ready()
    for (let i = 0; i < routine.items.length; i++) {
      fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    }
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(screen.getByTestId('summary')).toHaveTextContent(`0/${exerciseCount(routine.items)}`)
    expect(await repos.sessions.list()).toHaveLength(0)
  })

  it('« Remplacer » retient l’exercice remplacé comme évité', async () => {
    const repos = setup()
    await ready()
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer' }))
    expect(await repos.avoided.list()).toEqual([first.id])
    expect(screen.queryByRole('heading', { name: first.name })).not.toBeInTheDocument()
    expect(screen.getByText('Prépare-toi')).toBeInTheDocument()
  })

  it('« Remplacer » pendant la pause : la reprise annonce le remplaçant', async () => {
    setup()
    await ready()
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    fireEvent.click(screen.getByRole('button', { name: 'Remplacer' }))
    speak.mockClear()
    fireEvent.click(screen.getByRole('button', { name: 'Reprendre' }))
    expect(spoken()).toHaveLength(1)
    expect(spoken()[0]).toMatch(/^Ensuite : /)
    expect(spoken()[0]).not.toContain(first.name)
  })

  it('en mode strict, la séance démarre une seule fois', async () => {
    setup(PATH, true)
    await ready()
    await advance(2)
    expect(screen.getByText('0:03')).toBeInTheDocument()
    expect(spoken().filter((t) => t.startsWith('Ensuite'))).toHaveLength(2)
  })

  it('une routine vide affiche un message sans rien démarrer', async () => {
    const repos = setup(`/seance?kind=breathing&min=5&amb=morning&seed=${SEED}`, false, {
      avoided: BREATHING.map((e) => ({ exerciseId: e.id })),
    })
    await ready()
    expect(screen.getByText('Aucun exercice ne correspond à ce choix.')).toBeInTheDocument()
    await advance(10)
    expect(speak).not.toHaveBeenCalled()
    expect(await repos.sessions.list()).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: "Retour à l'accueil" }))
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('« Remplacer » est désactivé sans remplaçant', async () => {
    vi.mocked(replacement.replacementFor).mockReturnValue(null)
    setup()
    await ready()
    expect(screen.getByRole('button', { name: 'Remplacer' })).toBeDisabled()
  })
})

function formatSec(sec: number): string {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`
}
