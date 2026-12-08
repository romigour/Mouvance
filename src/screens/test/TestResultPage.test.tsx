import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import type { Level, Profile, TestResult, WeeklyPlan } from '../../domain/types'
import { createMemoryRepositories } from '../../storage/memory'
import TestResultPage from './TestResultPage'

const profile: Profile = {
  sports: [],
  equipment: [],
  goals: ['hips'],
  voiceEnabled: true,
  endWithBreathing: true,
  createdAt: '2026-11-01T09:00:00.000Z',
}

const levels = {
  ankles: 2, hips: 1, legs: 3, back: 3, shoulders: 4, wrists: 4, core: 3, balance: 4, breathing: 4,
} as Record<string, Level>

const result = { date: '2026-12-01T09:00:00.000Z', answers: [], levels } as unknown as TestResult

const existingPlan: WeeklyPlan = { days: [{ weekday: 1, kind: 'breathing', durationMin: 5 }] }

function setup(seed: { testResults?: TestResult[]; plan?: WeeklyPlan } = { testResults: [result] }) {
  const repos = createMemoryRepositories({ profile, ...seed })
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={['/test/resultat']}>
        <Routes>
          <Route path="/test/resultat" element={<TestResultPage />} />
          <Route path="/plan" element={<h1>Page plan</h1>} />
          <Route path="/" element={<h1>Accueil</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  return repos
}

describe('TestResultPage', () => {
  it('affiche un niveau par axe', async () => {
    setup()
    expect(await screen.findByRole('heading', { name: 'Ton profil' })).toBeInTheDocument()
    expect(screen.getByText('Résultat du test')).toBeInTheDocument()
    expect(
      screen.getByText('Un niveau de 1 à 4 par zone. Tes séances commencent par tes priorités.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Jambes : niveau 3 sur 4' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(9)
  })

  it('le résultat marque deux priorités', async () => {
    setup()
    await screen.findByRole('heading', { name: 'Ton profil' })
    expect(screen.getAllByText('PRIORITÉ')).toHaveLength(2)
    expect(screen.getByRole('img', { name: 'Hanches et bassin : niveau 1 sur 4, priorité' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Chevilles et pieds : niveau 2 sur 4, priorité' })).toBeInTheDocument()
  })

  it('« Voir mon plan » crée le plan par défaut au premier test', async () => {
    const repos = setup()
    await screen.findByRole('heading', { name: 'Ton profil' })
    expect(await repos.plan.get()).toBeUndefined()
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon plan' }))
    await screen.findByRole('heading', { name: 'Page plan' })
    const plan = await repos.plan.get()
    expect(plan?.days).toHaveLength(4)
    expect(plan?.days[0]).toMatchObject({ weekday: 0, kind: 'mobility' })
  })

  it('« Voir mon plan » garde le plan existant', async () => {
    const repos = setup({ testResults: [result], plan: existingPlan })
    await screen.findByRole('heading', { name: 'Ton profil' })
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon plan' }))
    await screen.findByRole('heading', { name: 'Page plan' })
    expect(await repos.plan.get()).toEqual(existingPlan)
  })

  it('sans résultat, redirige vers l’accueil', async () => {
    setup({ testResults: [] })
    expect(await screen.findByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })
})
