import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { TEST_PROTOCOL } from '../../catalog/testProtocol'
import { computeLevels } from '../../domain/levels'
import type { Profile, TestAnswer, TestResult, WeeklyPlan } from '../../domain/types'
import { createMemoryRepositories } from '../../storage/memory'
import TestPage from './TestPage'

const release = vi.fn(async () => {})
const keepScreenOn = vi.hoisted(() => vi.fn())
vi.mock('../../session/wakeLock', () => ({ keepScreenOn }))

const profile: Profile = {
  sports: ['trail'],
  equipment: [],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: true,
  createdAt: '2026-11-01T09:00:00.000Z',
}

const previous = (answers: TestAnswer[]): TestResult => ({
  date: '2026-11-30T09:00:00.000Z',
  answers,
  levels: {
    ankles: 2, hips: 2, legs: 2, back: 2, shoulders: 2, wrists: 2, core: 2, balance: 2, breathing: 2,
  },
})

function History() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      historique
    </button>
  )
}

function setup(testResults: TestResult[] = [], entries = ['/test'], plan?: WeeklyPlan) {
  const repos = createMemoryRepositories({ profile, testResults, ...(plan ? { plan } : {}) })
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
        <History />
        <Routes>
          <Route path="/test" element={<TestPage />} />
          <Route path="/test/resultat" element={<h1>Page résultat</h1>} />
          <Route path="/" element={<h1>Accueil</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  return repos
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

/** Fait les 5 épreuves à images (première carte) et rend les réponses attendues. */
async function doChoices() {
  const answers: TestAnswer[] = []
  for (const item of TEST_PROTOCOL.filter((i) => i.kind === 'choice')) {
    await screen.findByRole('heading', { name: item.name })
    click(item.options[0].label)
    click('Suivant')
    answers.push({ itemId: item.id, choice: 1 })
  }
  return answers
}

/** Chronomètre une épreuve chronométrée : démarre, laisse passer `sec`, arrête. */
function timeOnce(sec: number) {
  click('Démarrer')
  advance(sec * 1000)
  click('Stop, je lâche')
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] })
  release.mockClear()
  keepScreenOn.mockReset()
  keepScreenOn.mockResolvedValue(release)
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('TestPage', () => {
  it('titre « Test de départ » au premier test, « Nouveau test » ensuite', async () => {
    setup()
    expect(await screen.findByText('Test de départ')).toBeInTheDocument()
    expect(screen.getByText('1 / 9')).toBeInTheDocument()
  })

  it('« Nouveau test » quand un résultat existe', async () => {
    setup([previous([])])
    expect(await screen.findByText('Nouveau test')).toBeInTheDocument()
  })

  it('« Suivant » reste désactivé tant qu’aucune image n’est choisie', async () => {
    setup()
    const first = TEST_PROTOCOL[0]
    if (first.kind !== 'choice') throw new Error('première épreuve à images attendue')
    await screen.findByRole('heading', { name: first.name })
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled()
    const card = screen.getByRole('button', { name: first.options[2].label })
    expect(card).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(card)
    expect(card).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeEnabled()
    click('Suivant')
    expect(await screen.findByText('2 / 9')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeDisabled()
  })

  it('le chrono compte, s’arrête et garde le temps', async () => {
    setup()
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    expect(screen.getByText('0:00')).toBeInTheDocument()
    click('Démarrer')
    advance(47_000)
    expect(screen.getByText('0:47')).toBeInTheDocument()
    click('Stop, je lâche')
    advance(5_000)
    expect(screen.getByText('0:47')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Refaire' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Refaire' }))
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Démarrer' })).toBeInTheDocument()
  })

  it('une épreuve bilatérale enregistre les deux côtés, puis passe à la suivante', async () => {
    const repos = setup()
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    timeOnce(70)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Planche latérale' })
    expect(screen.getByText('CÔTÉ GAUCHE')).toBeInTheDocument()
    timeOnce(30)
    click('Suivant')
    expect(screen.getByText('CÔTÉ DROIT')).toBeInTheDocument()
    expect(screen.getByText('0:00')).toBeInTheDocument()
    expect(screen.getByText('7 / 9')).toBeInTheDocument()
    timeOnce(25)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Équilibre sur une jambe' })
    expect(screen.getByText('8 / 9')).toBeInTheDocument()
    expect(await repos.testResults.list()).toHaveLength(0)
  })

  it('neuf épreuves enregistrent un résultat avec les niveaux calculés', async () => {
    const repos = setup()
    const answers = await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    timeOnce(65)
    click('Suivant')
    answers.push({ itemId: 'plank', seconds: 65 })
    await screen.findByRole('heading', { name: 'Planche latérale' })
    timeOnce(30)
    click('Suivant')
    timeOnce(25)
    click('Suivant')
    answers.push({ itemId: 'side-plank-test', secondsLeft: 30, secondsRight: 25 })
    await screen.findByRole('heading', { name: 'Équilibre sur une jambe' })
    timeOnce(12)
    click('Suivant')
    timeOnce(8)
    click('Suivant')
    answers.push({ itemId: 'single-leg-balance', secondsLeft: 12, secondsRight: 8 })
    await screen.findByRole('heading', { name: 'Pause respiratoire' })
    timeOnce(21)
    expect(screen.getByRole('button', { name: 'Suivant' })).toBeEnabled()
    click('Suivant')
    answers.push({ itemId: 'breath-hold', seconds: 21 })

    await screen.findByRole('heading', { name: 'Page résultat' })
    const saved = await repos.testResults.list()
    expect(saved).toHaveLength(1)
    expect(saved[0].answers).toEqual(answers)
    expect(saved[0].levels).toEqual(computeLevels(answers))
    expect(Number.isNaN(Date.parse(saved[0].date))).toBe(false)
  })

  /** Les neuf épreuves, réponses quelconques, jusqu'à la page résultat. */
  async function finishTest() {
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    for (let i = 0; i < 5; i++) {
      timeOnce(20)
      click('Suivant')
    }
    await screen.findByRole('heading', { name: 'Pause respiratoire' })
    timeOnce(20)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Page résultat' })
  }

  it('le premier résultat enregistre aussi le plan par défaut', async () => {
    const repos = setup()
    expect(await repos.plan.get()).toBeUndefined()
    await finishTest()
    const plan = await repos.plan.get()
    expect(plan?.days).toHaveLength(4)
    expect(plan?.days[0]).toMatchObject({ weekday: 0, kind: 'mobility' })
  })

  it('un plan existant n’est jamais écrasé par un nouveau test', async () => {
    const existing: WeeklyPlan = { days: [{ weekday: 1, kind: 'breathing', durationMin: 5 }] }
    const repos = setup([previous([])], ['/test'], existing)
    await finishTest()
    expect(await repos.plan.get()).toEqual(existing)
  })

  it('enregistre une seule fois même sur un double toucher', async () => {
    const repos = setup()
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    timeOnce(65)
    click('Suivant')
    timeOnce(30)
    click('Suivant')
    timeOnce(25)
    click('Suivant')
    timeOnce(12)
    click('Suivant')
    timeOnce(8)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Pause respiratoire' })
    timeOnce(21)
    const next = screen.getByRole('button', { name: 'Suivant' })
    fireEvent.click(next)
    fireEvent.click(next)
    await screen.findByRole('heading', { name: 'Page résultat' })
    expect(await repos.testResults.list()).toHaveLength(1)
  })

  it('affiche le record précédent de l’épreuve', async () => {
    setup([
      previous([
        { itemId: 'plank', seconds: 65 },
        { itemId: 'side-plank-test', secondsLeft: 40, secondsRight: 33 },
      ]),
    ])
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    expect(screen.getByText('Record précédent : 1:05')).toBeInTheDocument()
    timeOnce(10)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Planche latérale' })
    expect(screen.getByText('Record précédent : 0:33')).toBeInTheDocument()
    timeOnce(10)
    click('Suivant')
    timeOnce(10)
    click('Suivant')
    await screen.findByRole('heading', { name: 'Équilibre sur une jambe' })
    expect(screen.getByText('Record précédent : —')).toBeInTheDocument()
  })

  it('sans résultat précédent, le record est « — »', async () => {
    setup()
    await doChoices()
    await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })
    expect(screen.getByText('Record précédent : —')).toBeInTheDocument()
  })

  it('la croix demande confirmation puis renvoie à l’accueil', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    setup()
    await screen.findByText('Test de départ')
    click('Fermer')
    expect(confirm).toHaveBeenCalledWith('Arrêter le test ? Tes réponses ne seront pas gardées.')
    expect(screen.getByText('Test de départ')).toBeInTheDocument()
    confirm.mockReturnValue(true)
    click('Fermer')
    expect(await screen.findByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('fermer remplace l’entrée : le retour système ne relance pas le test', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    setup([], ['/', '/test'])
    await screen.findByText('Test de départ')
    click('Fermer')
    await screen.findByRole('heading', { name: 'Accueil' })
    click('historique')
    await act(async () => {})
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
    expect(screen.queryByText('Test de départ')).not.toBeInTheDocument()
  })

  it('garde l’écran allumé et le libère au démontage', async () => {
    setup()
    await screen.findByText('Test de départ')
    await waitFor(() => expect(keepScreenOn).toHaveBeenCalledTimes(1))
    expect(release).not.toHaveBeenCalled()
    screen.getByRole('button', { name: 'Fermer' })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    click('Fermer')
    await screen.findByRole('heading', { name: 'Accueil' })
    await waitFor(() => expect(release).toHaveBeenCalledTimes(1))
  })

  it('libère l’écran dès que le verrou arrive si la page est déjà démontée', async () => {
    let resolve!: (r: () => Promise<void>) => void
    keepScreenOn.mockReturnValue(new Promise((r) => (resolve = r)))
    setup()
    await screen.findByText('Test de départ')
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    click('Fermer')
    await screen.findByRole('heading', { name: 'Accueil' })
    expect(release).not.toHaveBeenCalled()
    await act(async () => resolve(release))
    expect(release).toHaveBeenCalledTimes(1)
  })
})
