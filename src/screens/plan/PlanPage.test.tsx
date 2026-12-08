import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import type { WeeklyPlan } from '../../domain/types'
import { createMemoryRepositories } from '../../storage/memory'
import PlanPage from './PlanPage'

const plan: WeeklyPlan = {
  days: [
    { weekday: 0, kind: 'core', durationMin: 10 },
    { weekday: 2, kind: 'mobility', zone: 'hips', durationMin: 10 },
    { weekday: 4, kind: 'breathing', durationMin: 5 },
  ],
}

function setup(seed?: WeeklyPlan) {
  const repos = createMemoryRepositories(seed ? { plan: seed } : undefined)
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter>
        <PlanPage />
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  return repos
}

const dayRow = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })

describe('PlanPage', () => {
  it('sans plan, affiche sept jours de repos', async () => {
    setup()
    await screen.findAllByText('Repos')
    expect(screen.getByText('Se répète chaque semaine · 0 jour actif')).toBeInTheDocument()
    expect(screen.getAllByText('Repos')).toHaveLength(7)
    expect(screen.getAllByRole('switch', { checked: false })).toHaveLength(7)
  })

  it('résume chaque jour et compte les jours actifs', async () => {
    setup(plan)
    expect(await screen.findByText('Se répète chaque semaine · 3 jours actifs')).toBeInTheDocument()
    expect(dayRow('Lundi')).toHaveTextContent('Gainage · 10 min')
    expect(dayRow('Mercredi')).toHaveTextContent('Souplesse · hanches et bassin · 10 min')
    expect(dayRow('Vendredi')).toHaveTextContent('Respiration · 5 min')
    expect(dayRow('Mardi')).toHaveTextContent('Repos')
  })

  it('met le jour au singulier', async () => {
    setup({ days: [plan.days[0]] })
    expect(await screen.findByText('Se répète chaque semaine · 1 jour actif')).toBeInTheDocument()
  })

  it('activer mardi l’enregistre et met à jour le nombre de jours actifs', async () => {
    const repos = setup(plan)
    await screen.findByText(/3 jours actifs/)
    fireEvent.click(screen.getByRole('switch', { name: 'Mardi actif' }))
    expect(await screen.findByText('Se répète chaque semaine · 4 jours actifs')).toBeInTheDocument()
    expect(dayRow('Mardi')).toHaveTextContent('Souplesse · 10 min')
    expect(dayRow('Mardi')).toHaveAttribute('aria-expanded', 'true')
    const saved = await repos.plan.get()
    expect(saved?.days.map((d) => d.weekday)).toEqual([0, 1, 2, 4])
  })

  it('désactiver un jour le ferme et l’enregistre', async () => {
    const repos = setup(plan)
    fireEvent.click(await screen.findByRole('switch', { name: 'Lundi actif' }))
    expect(await screen.findByText(/2 jours actifs/)).toBeInTheDocument()
    expect(dayRow('Lundi')).toHaveTextContent('Repos')
    expect((await repos.plan.get())?.days.map((d) => d.weekday)).toEqual([2, 4])
  })

  it('changer la durée de mercredi l’enregistre', async () => {
    const repos = setup(plan)
    fireEvent.click(await screen.findByRole('button', { name: /^Mercredi/ }))
    const group = screen.getByRole('radiogroup', { name: 'Durée' })
    fireEvent.click(within(group).getByRole('radio', { name: "15'" }))
    await waitFor(async () =>
      expect((await repos.plan.get())?.days.find((d) => d.weekday === 2)?.durationMin).toBe(15),
    )
    expect(dayRow('Mercredi')).toHaveTextContent('15 min')
  })

  it('un seul jour est ouvert à la fois et toucher une ligne ouverte la ferme', async () => {
    setup(plan)
    fireEvent.click(await screen.findByRole('button', { name: /^Lundi/ }))
    expect(dayRow('Lundi')).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(dayRow('Mercredi'))
    expect(dayRow('Lundi')).toHaveAttribute('aria-expanded', 'false')
    expect(dayRow('Mercredi')).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getAllByRole('radiogroup', { name: 'Durée' })).toHaveLength(1)
    fireEvent.click(dayRow('Mercredi'))
    expect(screen.queryByRole('radiogroup', { name: 'Durée' })).toBeNull()
  })

  it('toucher un jour de repos ne l’ouvre pas', async () => {
    setup(plan)
    fireEvent.click(await screen.findByRole('button', { name: /^Mardi/ }))
    expect(screen.queryByRole('radiogroup', { name: 'Durée' })).toBeNull()
  })

  it('changer le type et la zone enregistre, et la zone disparaît pour la respiration', async () => {
    const repos = setup(plan)
    fireEvent.click(await screen.findByRole('button', { name: /^Mercredi/ }))
    fireEvent.change(screen.getByLabelText('Zone'), { target: { value: 'back' } })
    await waitFor(async () =>
      expect((await repos.plan.get())?.days.find((d) => d.weekday === 2)?.zone).toBe('back'),
    )
    fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'breathing' } })
    await waitFor(async () =>
      expect(await repos.plan.get()).toEqual({
        days: [
          plan.days[0],
          { weekday: 2, kind: 'breathing', durationMin: 10 },
          plan.days[2],
        ],
      }),
    )
    expect(screen.queryByLabelText('Zone')).toBeNull()
    expect(dayRow('Mercredi')).toHaveTextContent('Respiration · 10 min')
  })

  it('Toutes retire la zone', async () => {
    const repos = setup(plan)
    fireEvent.click(await screen.findByRole('button', { name: /^Mercredi/ }))
    fireEvent.change(screen.getByLabelText('Zone'), { target: { value: '' } })
    await waitFor(async () =>
      expect((await repos.plan.get())?.days.find((d) => d.weekday === 2)).not.toHaveProperty('zone'),
    )
  })
})
