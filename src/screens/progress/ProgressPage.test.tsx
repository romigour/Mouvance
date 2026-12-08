import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import type { Levels, SessionRecord, TestAnswer, TestResult, WeeklyPlan } from '../../domain/types'
import { createMemoryRepositories } from '../../storage/memory'
import ProgressPage from './ProgressPage'

const at = (m: number, d: number) => new Date(2026, m, d, 9).toISOString()

const base: Levels = { ankles: 2, hips: 1, legs: 2, back: 2, shoulders: 3, wrists: 2, core: 2, balance: 2, breathing: 3 }
const plank = (seconds: number): TestAnswer => ({ itemId: 'plank', seconds })
const balance = (left: number, right: number): TestAnswer => ({ itemId: 'single-leg-balance', secondsLeft: left, secondsRight: right })

const earlier: TestResult = { date: at(10, 2), answers: [plank(47), balance(20, 30)], levels: base }
const later: TestResult = {
  date: at(10, 30),
  answers: [plank(92), balance(40, 35)],
  levels: { ...base, ankles: 3, hips: 2, core: 3, legs: 1 },
}

const session = (date: string, elapsedSec: number, complete: boolean): SessionRecord => ({
  date,
  kind: 'core',
  elapsedSec,
  exerciseIds: [],
  complete,
})

const plan: WeeklyPlan = {
  days: [
    { weekday: 0, kind: 'core', durationMin: 10 },
    { weekday: 2, kind: 'mobility', durationMin: 10 },
  ],
}

function setup(seed: Parameters<typeof createMemoryRepositories>[0] = {}) {
  render(
    <RepositoriesProvider repos={createMemoryRepositories(seed)}>
      <MemoryRouter initialEntries={['/progres']}>
        <Routes>
          <Route path="/progres" element={<ProgressPage />} />
          <Route path="/test" element={<h1>Page test</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
}

describe('ProgressPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 10)) // mercredi 9 décembre
  })
  afterEach(() => vi.useRealTimers())

  it('compte les séances complètes et tout le temps passé', async () => {
    setup({
      plan,
      sessions: [
        session(at(11, 7), 600, true), // lundi de cette semaine
        session(at(10, 20), 1200, true),
        session(at(10, 21), 900, false),
      ],
    })
    await screen.findByRole('heading', { name: 'Progrès' })
    expect(within(screen.getByText('séances').parentElement!).getByText('2')).toBeInTheDocument()
    expect(within(screen.getByText('au total').parentElement!).getByText('45 min')).toBeInTheDocument()
    expect(within(screen.getByText('cette semaine').parentElement!).getByText('1 / 2')).toBeInTheDocument()
    expect(screen.getByText('Depuis le 20 nov.')).toBeInTheDocument()
  })

  it('à la reprise de l’app une autre semaine, le compte de la semaine suit la date', async () => {
    setup({ plan, sessions: [session(at(11, 7), 600, true)] })
    const week = async () => within((await screen.findByText('cette semaine')).parentElement!)
    expect((await week()).getByText('1 / 2')).toBeInTheDocument()
    vi.setSystemTime(new Date(2026, 11, 16, 10))
    fireEvent(document, new Event('visibilitychange'))
    expect(await screen.findByText('0 / 2')).toBeInTheDocument()
  })

  it('annonce les niveaux gagnés, inchangés et perdus', async () => {
    setup({ testResults: [earlier, later] })
    expect(await screen.findByLabelText('Chevilles : niveau 3 sur 4, plus 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Hanches : niveau 2 sur 4, plus 1')).toBeInTheDocument()
    expect(screen.getByLabelText('Dos : niveau 2 sur 4, inchangé')).toBeInTheDocument()
    expect(screen.getByLabelText('Jambes : niveau 1 sur 4, moins 1')).toBeInTheDocument()
    expect(screen.getByText('Test du 30 nov., comparé à celui du 2 nov.')).toBeInTheDocument()
    expect(screen.getAllByText('+1')).toHaveLength(3)
    expect(screen.getByText('−1')).toBeInTheDocument()
    expect(screen.getByText('acquis')).toBeInTheDocument()
    expect(screen.getByText('gagné au dernier test')).toBeInTheDocument()
    expect(screen.getByText('Prochain test : lundi 28 déc.')).toBeInTheDocument()
  })

  it('avec un seul test, n’affiche aucune évolution', async () => {
    setup({ testResults: [earlier] })
    expect(await screen.findByLabelText('Chevilles : niveau 2 sur 4')).toBeInTheDocument()
    expect(screen.getByText('Test du 2 nov.')).toBeInTheDocument()
    expect(screen.queryByText('=')).not.toBeInTheDocument()
    expect(screen.queryByText('+1')).not.toBeInTheDocument()
  })

  it('trace la courbe de la planche puis change avec le menu Épreuve', async () => {
    setup({ testResults: [earlier, later] })
    expect(await screen.findByRole('heading', { name: 'Planche sur les avant-bras' })).toBeInTheDocument()
    expect(screen.getByText('+45 s depuis le 2 nov.')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Planche sur les avant-bras : 0:47 le 2 nov., 1:32 le 30 nov.' }),
    ).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Épreuve'), { target: { value: 'single-leg-balance' } })
    expect(screen.getByRole('heading', { name: 'Équilibre sur une jambe' })).toBeInTheDocument()
    expect(screen.getByText('+15 s depuis le 2 nov.')).toBeInTheDocument()
    expect(
      screen.getByRole('img', { name: 'Équilibre sur une jambe : 0:20 le 2 nov., 0:35 le 30 nov.' }),
    ).toBeInTheDocument()
  })

  it('sans historique, affiche des valeurs neutres et invite au test', async () => {
    setup({ plan })
    await screen.findByRole('heading', { name: 'Progrès' })
    expect(within(screen.getByText('séances').parentElement!).getByText('0')).toBeInTheDocument()
    expect(within(screen.getByText('au total').parentElement!).getByText('0 min')).toBeInTheDocument()
    expect(within(screen.getByText('cette semaine').parentElement!).getByText('0 / 2')).toBeInTheDocument()
    expect(screen.queryByText(/^Depuis le/)).not.toBeInTheDocument()
    expect(screen.getByText('Le graphique apparaît après ton premier test.')).toBeInTheDocument()
    expect(screen.getByText('Fais le test de départ pour voir tes niveaux.')).toBeInTheDocument()
    expect(screen.queryByText(/Prochain test/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Faire le test' }))
    expect(screen.getByRole('heading', { name: 'Page test' })).toBeInTheDocument()
  })
})
