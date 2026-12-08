import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { RepositoriesProvider } from './data'
import { createMemoryRepositories } from '../storage/memory'
import type { Profile } from '../domain/types'

const profile: Profile = {
  sports: [],
  equipment: [],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: true,
  createdAt: '2026-12-01T08:00:00.000Z',
}

function renderApp(hash: string, withProfile: boolean) {
  window.location.hash = hash
  const repos = createMemoryRepositories(withProfile ? { profile } : undefined)
  return render(
    <RepositoriesProvider repos={repos}>
      <App />
    </RepositoriesProvider>,
  )
}

describe('App', () => {
  beforeEach(() => {
    window.location.hash = '#/'
  })

  it('sans profil, l’accueil redirige vers la création du profil', async () => {
    renderApp('#/', false)
    expect(await screen.findByRole('heading', { name: 'Tes sports' })).toBeInTheDocument()
  })

  it('avec profil, l’accueil affiche les onglets', async () => {
    renderApp('#/', true)
    expect(await screen.findByRole('heading', { name: /^(Bonjour|Bonsoir)$/ })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Onglets' })).toBeInTheDocument()
  })

  it('pas de barre d’onglets sur les écrans poussés', async () => {
    renderApp('#/profil', true)
    expect(await screen.findByRole('heading', { name: 'Profil' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument()
  })

  it('pas de barre d’onglets sur /routine', async () => {
    renderApp('#/routine', true)
    expect(await screen.findByRole('heading', { name: 'Autre routine' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Onglets' })).not.toBeInTheDocument()
  })
})
