import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import type { MemorySeed } from '../../storage/memory'
import { createMemoryRepositories } from '../../storage/memory'
import type { Profile, SessionRecord, TestResult, WeeklyPlan } from '../../domain/types'
import TodayPage from './TodayPage'

const profile: Profile = {
  sports: [],
  equipment: ['mat'],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: false,
  createdAt: '2026-12-01T08:00:00.000Z',
}

const result: TestResult = {
  date: '2026-12-02T09:00:00.000Z',
  answers: [],
  levels: {
    ankles: 2,
    hips: 2,
    legs: 2,
    back: 2,
    shoulders: 2,
    wrists: 2,
    core: 2,
    balance: 2,
    breathing: 2,
  },
}

const plan: WeeklyPlan = {
  days: [
    { weekday: 0, kind: 'core', durationMin: 10 },
    { weekday: 1, kind: 'mobility', durationMin: 10 },
    { weekday: 2, kind: 'mobility', zone: 'hips', durationMin: 10 },
  ],
}

const session = (date: string, complete = true): SessionRecord => ({
  date,
  kind: 'mobility',
  elapsedSec: 600,
  exerciseIds: [],
  complete,
})

function Where() {
  const loc = useLocation()
  return <p data-testid="where">{loc.pathname + loc.search}</p>
}

function setup(seed: MemorySeed = {}) {
  const repos = createMemoryRepositories({ profile, ...seed })
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={['/']}>
        <Where />
        <Routes>
          <Route path="/" element={<TodayPage />} />
          <Route path="*" element={<h1>Ailleurs</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
}

describe('TodayPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 20))
  })
  afterEach(() => vi.useRealTimers())

  it('sans résultat de test, propose le test de départ et ne plante pas', async () => {
    setup()
    expect(await screen.findByText('Test de départ')).toBeInTheDocument()
    expect(screen.getByText('Environ 10 minutes pour régler tes séances sur ton niveau.')).toBeInTheDocument()
    expect(screen.getByText('Mercredi 9 décembre')).toBeInTheDocument()
    expect(screen.getByText('Bonsoir')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Faire le test' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Autre routine/ })).toHaveAttribute('href', '/routine')
    expect(screen.getByLabelText("Mercredi, aujourd'hui : repos")).toBeInTheDocument()
    expect(screen.queryByText('Refaire le test')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Commencer' })).not.toBeInTheDocument()
  })

  it('affiche la routine prévue du jour', async () => {
    setup({ testResults: [result], plan })
    expect(await screen.findByText('Souplesse · hanches et bassin')).toBeInTheDocument()
    expect(screen.getByText('Au programme')).toBeInTheDocument()
    expect(await screen.findByText(/10 min · \d+ exercices/)).toBeInTheDocument()
    expect(screen.getByText('Soir · calme')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Profil' })).toHaveAttribute('href', '/profil')
  })

  it('un jour de repos, propose une routine libre de 5 min', async () => {
    setup({ testResults: [result], plan: { days: [] } })
    expect(await screen.findByText('Envie de bouger ?')).toBeInTheDocument()
    expect(screen.getByText('Jour de repos')).toBeInTheDocument()
    expect(await screen.findByText(/5 min · \d+ exercices/)).toBeInTheDocument()
  })

  it('une séance complète aujourd’hui affiche « Séance du jour faite »', async () => {
    setup({ testResults: [result], plan, sessions: [session(new Date(2026, 11, 9, 8).toISOString())] })
    expect(await screen.findByText('Séance du jour faite')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recommencer' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Commencer' })).not.toBeInTheDocument()
    expect(screen.getByText('1 / 3 faites')).toBeInTheDocument()
  })

  it('une séance partielle ne compte pas comme faite', async () => {
    setup({ testResults: [result], plan, sessions: [session(new Date(2026, 11, 9, 8).toISOString(), false)] })
    expect(await screen.findByRole('button', { name: 'Commencer' })).toBeInTheDocument()
    expect(screen.queryByText('Séance du jour faite')).not.toBeInTheDocument()
    expect(screen.getByText('0 / 3 faites')).toBeInTheDocument()
  })

  it('la semaine annonce l’état de chaque jour', async () => {
    setup({ testResults: [result], plan, sessions: [session(new Date(2026, 11, 7, 8).toISOString())] })
    expect(await screen.findByLabelText('Lundi : faite')).toBeInTheDocument()
    expect(screen.getByLabelText('Mardi : manquée')).toBeInTheDocument()
    const today = screen.getByLabelText("Mercredi, aujourd'hui : prévue, 10 minutes")
    expect(today).toHaveTextContent("10'")
    expect(screen.getByLabelText('Jeudi : repos')).toBeInTheDocument()
    for (const word of ['Faite', 'Prévue', 'Manquée', 'Repos']) {
      expect(screen.getByText(word)).toBeInTheDocument()
    }
  })

  it('au retour dans l’app le lendemain, la date, l’ambiance et la routine sont ceux du nouveau jour', async () => {
    setup({ testResults: [result], plan })
    expect(await screen.findByText('Mercredi 9 décembre')).toBeInTheDocument()
    expect(screen.getByText('Soir · calme')).toBeInTheDocument()
    vi.setSystemTime(new Date(2026, 11, 10, 8))
    fireEvent(document, new Event('visibilitychange'))
    expect(await screen.findByText('Jeudi 10 décembre')).toBeInTheDocument()
    expect(screen.getByText('Bonjour')).toBeInTheDocument()
    expect(screen.getByText('Matin · dynamique')).toBeInTheDocument()
    expect(screen.getByText('Jour de repos')).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Ailleurs' })).toBeInTheDocument())
    const url = new URL(screen.getByTestId('where').textContent ?? '', 'http://x')
    expect(url.searchParams.get('amb')).toBe('morning')
    expect(url.searchParams.get('kind')).not.toBe('core')
  })

  it('la première semaine, les jours prévus avant l’installation ne sont pas comptés', async () => {
    setup({
      testResults: [result],
      plan,
      profile: { ...profile, createdAt: new Date(2026, 11, 9, 7).toISOString() },
    })
    expect(await screen.findByText('0 / 1 faites')).toBeInTheDocument()
    expect(screen.getByLabelText('Lundi : repos')).toBeInTheDocument()
  })

  it('« Commencer » ouvre la séance avec la graine du jour', async () => {
    setup({ testResults: [result], plan })
    fireEvent.click(await screen.findByRole('button', { name: 'Commencer' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Ailleurs' })).toBeInTheDocument())
    const url = new URL(screen.getByTestId('where').textContent ?? '', 'http://x')
    expect(url.pathname).toBe('/seance')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      kind: 'mobility',
      zone: 'hips',
      min: '10',
      amb: 'evening',
      seed: '20261209',
    })
  })

  it('la puce d’ambiance bascule et « Commencer » en tient compte', async () => {
    setup({ testResults: [result], plan })
    fireEvent.click(await screen.findByRole('button', { name: /Soir · calme/ }))
    expect(screen.getByRole('button', { name: /Matin · dynamique/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('amb=morning'))
  })

  it('propose de refaire le test quand il est dû', async () => {
    vi.setSystemTime(new Date(2027, 0, 9, 20))
    setup({ testResults: [result], plan })
    expect(await screen.findByText('Refaire le test')).toBeInTheDocument()
    expect(screen.getByText('4 semaines depuis ton dernier test')).toBeInTheDocument()
  })

  it('ne propose pas de refaire le test quand il est récent', async () => {
    setup({ testResults: [result], plan })
    await screen.findByText('Au programme')
    expect(screen.queryByText('Refaire le test')).not.toBeInTheDocument()
  })
})
