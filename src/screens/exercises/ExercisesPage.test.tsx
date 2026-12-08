import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { CATALOG } from '../../catalog'
import { createMemoryRepositories } from '../../storage/memory'
import ExercisesPage from './ExercisesPage'

function Where() {
  return <p data-testid="where">{useLocation().search}</p>
}

async function setup(entry = '/exercices', avoided: { exerciseId: string; since?: string }[] = []) {
  render(
    <RepositoriesProvider repos={createMemoryRepositories({ avoided })}>
      <MemoryRouter initialEntries={[entry]}>
        <Where />
        <Routes>
          <Route path="/exercices" element={<ExercisesPage />} />
          <Route path="/exercices/:id" element={<h1>Fiche</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  await screen.findByRole('heading', { name: 'Exercices' })
}

const total = () => screen.getByText(/exercices?$/, { selector: 'p' })

describe('ExercisesPage', () => {
  it('la liste compte les exercices', async () => {
    await setup()
    expect(total()).toHaveTextContent(`${CATALOG.length} exercices`)
    expect(screen.getAllByRole('listitem')).toHaveLength(CATALOG.length)
    expect(screen.getByRole('button', { name: 'Tous' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('chaque ligne montre le type et la première zone, le type seul pour la respiration', async () => {
    await setup()
    const low = screen.getByRole('link', { name: /Fente basse/ })
    expect(low).toHaveTextContent('Souplesse · hanches et bassin')
    expect(low).toHaveAttribute('href', '/exercices/low-lunge')
    const breathing = CATALOG.find((e) => e.type === 'breathing')!
    const row = screen.getByRole('link', { name: new RegExp(breathing.name) })
    expect(row).toHaveTextContent(/Respiration$/)
  })

  it('filtre par type et le garde dans l’adresse', async () => {
    await setup()
    fireEvent.click(screen.getByRole('button', { name: 'Gainage' }))
    const n = CATALOG.filter((e) => e.type === 'core').length
    expect(total()).toHaveTextContent(`${n} exercices`)
    expect(screen.getByTestId('where')).toHaveTextContent('type=core')
    expect(screen.getByRole('button', { name: 'Gainage' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Tous' }))
    expect(total()).toHaveTextContent(`${CATALOG.length} exercices`)
  })

  it('filtre par zone et par matériel avec les menus', async () => {
    await setup()
    const zone = screen.getByRole('combobox', { name: 'Zone' })
    fireEvent.change(zone, { target: { value: 'hips' } })
    const n = CATALOG.filter((e) => e.zones.includes('hips')).length
    expect(total()).toHaveTextContent(`${n} exercice`)
    expect(screen.getByText('Hanches et bassin', { selector: 'span' })).toBeInTheDocument()
    const eq = screen.getByRole('combobox', { name: 'Matériel' })
    fireEvent.change(eq, { target: { value: 'none' } })
    const m = CATALOG.filter((e) => e.zones.includes('hips') && e.equipment.every((q) => q === 'mat')).length
    expect(total()).toHaveTextContent(`${m} exercice`)
    expect(screen.getByTestId('where')).toHaveTextContent('zone=hips')
    expect(screen.getByTestId('where')).toHaveTextContent('eq=none')
  })

  it('lit les filtres dans l’adresse', async () => {
    await setup('/exercices?type=breathing')
    const n = CATALOG.filter((e) => e.type === 'breathing').length
    expect(total()).toHaveTextContent(`${n} exercices`)
  })

  it('met « 1 exercice » au singulier et « 0 exercice » à vide', async () => {
    await setup('/exercices?type=breathing&zone=neck&eq=pullupBar')
    expect(total()).toHaveTextContent('0 exercice')
    expect(total()).not.toHaveTextContent('0 exercices')
  })

  it('la puce Évités compte les évités du catalogue et filtre', async () => {
    await setup('/exercices', [{ exerciseId: 'low-lunge' }, { exerciseId: 'inconnu' }])
    const chip = await screen.findByRole('button', { name: 'Évités · 1' })
    fireEvent.click(chip)
    expect(total()).toHaveTextContent('1 exercice')
    expect(screen.getByTestId('where')).toHaveTextContent('evites=1')
    const row = screen.getByRole('link', { name: /Fente basse/ })
    expect(within(row).getByText('Évité')).toBeInTheDocument()
  })

  it('n’affiche pas la puce Évités sans exercice évité', async () => {
    await setup('/exercices?evites=1')
    expect(screen.queryByRole('button', { name: /Évités/ })).not.toBeInTheDocument()
    expect(total()).toHaveTextContent(`${CATALOG.length} exercices`)
  })
})
