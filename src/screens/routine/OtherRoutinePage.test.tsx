import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { createMemoryRepositories } from '../../storage/memory'
import type { Profile } from '../../domain/types'
import OtherRoutinePage from './OtherRoutinePage'

const profile: Profile = {
  sports: [],
  equipment: ['mat'],
  goals: [],
  voiceEnabled: true,
  endWithBreathing: false,
  createdAt: '2026-12-01T08:00:00.000Z',
}

function Where() {
  const loc = useLocation()
  return <p data-testid="where">{loc.pathname + loc.search}</p>
}

function setup() {
  render(
    <RepositoriesProvider repos={createMemoryRepositories({ profile })}>
      <MemoryRouter initialEntries={['/routine']}>
        <Where />
        <Routes>
          <Route path="/routine" element={<OtherRoutinePage />} />
          <Route path="*" element={<h1>Ailleurs</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
}

const pressed = (name: string) => screen.getByRole('button', { name })

describe('OtherRoutinePage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 20))
  })
  afterEach(() => vi.useRealTimers())

  it('propose les valeurs par défaut et un résumé', async () => {
    setup()
    expect(pressed('Souplesse')).toHaveAttribute('aria-pressed', 'true')
    expect(pressed('Toutes')).toHaveAttribute('aria-pressed', 'true')
    expect(pressed('10 min')).toHaveAttribute('aria-pressed', 'true')
    expect(pressed('Soir calme')).toHaveAttribute('aria-pressed', 'true')
    expect(await screen.findByText(/10 min · \d+ exercices · /)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour' })).toHaveAttribute('href', '/')
  })

  it('la zone disparaît pour la respiration', async () => {
    setup()
    fireEvent.click(pressed('Hanches et bassin'))
    expect(pressed('Hanches et bassin')).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pressed('Respiration'))
    expect(screen.queryByRole('heading', { name: /Zone/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Toutes' })).not.toBeInTheDocument()
    fireEvent.click(pressed('Gainage'))
    expect(pressed('Toutes')).toHaveAttribute('aria-pressed', 'true')
  })

  it('« Commencer » porte les choix', async () => {
    setup()
    fireEvent.click(pressed('Gainage'))
    fireEvent.click(pressed('Hanches et bassin'))
    fireEvent.click(pressed('15 min'))
    fireEvent.click(pressed('Matin dynamique'))
    await screen.findByText(/15 min · \d+ exercices/)
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Ailleurs' })).toBeInTheDocument())
    const url = new URL(screen.getByTestId('where').textContent ?? '', 'http://x')
    expect(url.pathname).toBe('/seance')
    const params = Object.fromEntries(url.searchParams)
    expect(params).toMatchObject({ kind: 'core', zone: 'hips', min: '15', amb: 'morning' })
    expect(Number(params.seed)).toBeGreaterThan(0)
  })

  it('« Toutes » ne met pas de zone dans l’adresse', async () => {
    setup()
    fireEvent.click(pressed('Hanches et bassin'))
    fireEvent.click(pressed('Toutes'))
    fireEvent.click(screen.getByRole('button', { name: 'Commencer' }))
    await waitFor(() => expect(screen.getByTestId('where')).toHaveTextContent('/seance'))
    expect(screen.getByTestId('where').textContent).not.toContain('zone=')
  })
})
