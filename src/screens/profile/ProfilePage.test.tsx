import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { createMemoryRepositories } from '../../storage/memory'
import type { Profile, TestResult } from '../../domain/types'
import ProfilePage from './ProfilePage'
import ProfileEditPage from './ProfileEditPage'

const profile: Profile = {
  sports: ['running', 'other'],
  otherSport: 'Danse',
  equipment: ['mat', 'band'],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: true,
  createdAt: '2026-12-01T08:00:00.000Z',
}

const result: TestResult = {
  date: '2026-11-30T09:00:00.000Z',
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

const user = {
  click: async (el: HTMLElement) => {
    fireEvent.click(el)
  },
  type: async (el: HTMLElement, value: string) => {
    fireEvent.change(el, { target: { value } })
  },
  clear: async (el: HTMLElement) => {
    fireEvent.change(el, { target: { value: '' } })
  },
}

function Probe() {
  const location = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <p data-testid="path">{location.pathname}</p>
      <button type="button" onClick={() => navigate(-1)}>
        historique
      </button>
    </>
  )
}

function setup(seed: { profile: Profile; testResults?: TestResult[] }, path: string | string[] = '/profil') {
  const repos = createMemoryRepositories(seed)
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={Array.isArray(path) ? path : [path]} initialIndex={Array.isArray(path) ? path.length - 1 : 0}>
        <Probe />
        <Routes>
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/profil/:step" element={<ProfileEditPage />} />
          <Route path="/" element={<h1>Accueil</h1>} />
          <Route path="/test" element={<h1>Page test</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  return { repos, user: user }
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 10))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('le profil résume les choix et bascule la voix', async () => {
    const { repos, user } = setup({ profile })
    await screen.findByRole('heading', { name: 'Profil' })
    expect(await screen.findByText('Course à pied, Danse')).toBeInTheDocument()
    expect(screen.getByText('Tapis, Élastique')).toBeInTheDocument()
    expect(screen.getByText('Aucun')).toBeInTheDocument()
    expect(screen.getByText('Pas encore fait')).toBeInTheDocument()
    const voice = screen.getByRole('switch', { name: 'Voix' })
    expect(voice).toHaveAttribute('aria-checked', 'true')
    await user.click(voice)
    await waitFor(async () => expect((await repos.profile.get())?.voiceEnabled).toBe(false))
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Voix' })).toHaveAttribute('aria-checked', 'false'))
    expect(screen.getByRole('switch', { name: 'Finir par 1 min de respiration' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('« Autre » reste « Autre » sans sport saisi', async () => {
    setup({ profile: { ...profile, otherSport: undefined } })
    expect(await screen.findByText('Course à pied, Autre')).toBeInTheDocument()
  })

  it('affiche le dernier test et le prochain', async () => {
    setup({ profile, testResults: [result] })
    expect(await screen.findByText('Dernier : 30 nov. · prochain : 28 déc.')).toBeInTheDocument()
  })

  it('affiche l’avertissement santé', async () => {
    setup({ profile })
    expect(
      await screen.findByText(
        'Mouvance ne remplace pas un avis médical. Ne force jamais sur une douleur : arrête-toi et adapte.',
      ),
    ).toBeInTheDocument()
  })

  it('modifier le matériel depuis le profil l’enregistre', async () => {
    const { repos, user } = setup({ profile })
    await user.click(await screen.findByRole('link', { name: /Matériel/ }))
    await screen.findByRole('heading', { name: 'Ton matériel' })
    await user.click(screen.getByRole('button', { name: /Balle/ }))
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    expect(await screen.findByRole('heading', { name: 'Profil' })).toBeInTheDocument()
    expect((await repos.profile.get())?.equipment).toEqual(['mat', 'band', 'ball'])
  })

  it('« Enregistrer » revient au profil sans empiler : le retour système quitte le profil', async () => {
    const { user } = setup({ profile }, ['/', '/profil'])
    await user.click(await screen.findByRole('link', { name: /Matériel/ }))
    await screen.findByRole('heading', { name: 'Ton matériel' })
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await screen.findByRole('heading', { name: 'Profil' })
    expect(screen.getByTestId('path')).toHaveTextContent('/profil')
    await user.click(screen.getByRole('button', { name: 'historique' }))
    expect(await screen.findByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('un champ « Ton sport » vide est enregistré sans valeur', async () => {
    const { repos, user } = setup({ profile })
    await user.click(await screen.findByRole('link', { name: /Sports/ }))
    const field = await screen.findByLabelText('Ton sport')
    await user.clear(field)
    await user.type(field, '  ')
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }))
    await screen.findByRole('heading', { name: 'Profil' })
    expect((await repos.profile.get())?.otherSport).toBeUndefined()
  })

  it('un écran d’édition inconnu renvoie au profil', async () => {
    setup({ profile }, '/profil/inconnu')
    expect(await screen.findByRole('heading', { name: 'Profil' })).toBeInTheDocument()
  })
})
