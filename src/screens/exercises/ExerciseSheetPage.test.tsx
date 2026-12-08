import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { CATALOG, findExercise } from '../../catalog'
import { createMemoryRepositories } from '../../storage/memory'
import type { Repositories } from '../../storage/repositories'
import ExerciseSheetPage from './ExerciseSheetPage'

function setup(id: string, repos: Repositories = createMemoryRepositories()) {
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={[`/exercices/${id}`]}>
        <Routes>
          <Route path="/exercices" element={<h1>Liste</h1>} />
          <Route path="/exercices/:id" element={<ExerciseSheetPage />} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
}

describe('ExerciseSheetPage', () => {
  it('la fiche montre étiquettes, consignes et erreurs', () => {
    setup('low-lunge')
    expect(screen.getByRole('heading', { name: 'Fente basse' })).toBeInTheDocument()
    const tags = within(screen.getByRole('list', { name: 'Caractéristiques' }))
    for (const t of ['Souplesse', 'Hanches et bassin', 'Niveau 1', 'Sans matériel', '30 s / côté']) {
      expect(tags.getByText(t)).toBeInTheDocument()
    }
    const cues = within(screen.getByRole('list', { name: 'À faire' }))
    expect(cues.getAllByRole('listitem')).toHaveLength(3)
    expect(cues.getByText('Genou arrière au sol')).toBeInTheDocument()
    const mistakes = within(screen.getByRole('list', { name: 'À éviter' }))
    expect(mistakes.getByText('Cambrer le bas du dos')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Exercices' })).toHaveAttribute('href', '/exercices')
  })

  it('montre le matériel et la durée sans côté', () => {
    const e = CATALOG.find((x) => !x.unilateral && x.equipment.length > 0)!
    setup(e.id)
    const tags = within(screen.getByRole('list', { name: 'Caractéristiques' }))
    expect(tags.queryByText('Sans matériel')).not.toBeInTheDocument()
    expect(tags.queryByText(/côté/)).not.toBeInTheDocument()
  })

  it('un id inconnu affiche « Exercice introuvable »', () => {
    setup('nimporte')
    expect(screen.getByText('Exercice introuvable')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour aux exercices' })).toHaveAttribute('href', '/exercices')
  })

  it('une variante du catalogue est un lien vers sa fiche, sinon du texte', () => {
    const e = CATALOG.find((x) => x.easier?.exerciseId && findExercise(x.easier.exerciseId))
    if (e) {
      setup(e.id)
      const link = screen.getByRole('link', { name: new RegExp(e.easier!.text) })
      expect(link).toHaveAttribute('href', `/exercices/${e.easier!.exerciseId}`)
    }
    setup('low-lunge')
    expect(screen.getByText('Coussin sous le genou').closest('a')).toBeNull()
  })

  it('la boîte « Exercice évité » de la fiche précédente ne reste pas sur la suivante', async () => {
    const base = createMemoryRepositories({ avoided: [{ exerciseId: 'low-lunge' }] })
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    const repos: Repositories = {
      ...base,
      avoided: {
        ...base.avoided,
        get: async (id: string) => {
          if (id !== 'low-lunge') await gate
          return base.avoided.get(id)
        },
      },
    }
    function Go() {
      const navigate = useNavigate()
      return (
        <button type="button" onClick={() => navigate('/exercices/cat-cow')}>
          suivante
        </button>
      )
    }
    render(
      <RepositoriesProvider repos={repos}>
        <MemoryRouter initialEntries={['/exercices/low-lunge']}>
          <Go />
          <Routes>
            <Route path="/exercices/:id" element={<ExerciseSheetPage />} />
          </Routes>
        </MemoryRouter>
      </RepositoriesProvider>,
    )
    expect(await screen.findByText('Exercice évité')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'suivante' }))
    expect(await screen.findByRole('heading', { name: findExercise('cat-cow')!.name })).toBeInTheDocument()
    expect(screen.queryByText('Exercice évité')).not.toBeInTheDocument()
    release()
  })

  it('« Ne plus éviter » retire l’exercice des évités', async () => {
    const repos = createMemoryRepositories({
      avoided: [{ exerciseId: 'low-lunge', since: new Date(2026, 11, 9, 12).toISOString() }],
    })
    setup('low-lunge', repos)
    expect(await screen.findByText('Exercice évité')).toBeInTheDocument()
    expect(screen.getByText('Remplacé le 9 déc.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Ne plus éviter' }))
    await waitFor(() => expect(screen.queryByText('Exercice évité')).not.toBeInTheDocument())
    expect(await repos.avoided.list()).toEqual([])
  })

  it('n’affiche pas l’encadré sans exercice évité ni la date inconnue', async () => {
    const repos = createMemoryRepositories({ avoided: [{ exerciseId: 'low-lunge' }] })
    setup('low-lunge', repos)
    expect(await screen.findByText('Exercice évité')).toBeInTheDocument()
    expect(screen.queryByText(/Remplacé le/)).not.toBeInTheDocument()
  })
})
