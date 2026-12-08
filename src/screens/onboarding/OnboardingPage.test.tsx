import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router'
import { RepositoriesProvider } from '../../app/data'
import { createMemoryRepositories } from '../../storage/memory'
import type { Profile } from '../../domain/types'
import OnboardingPage from './OnboardingPage'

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

function setup(seed?: { profile: Profile }) {
  const repos = createMemoryRepositories(seed)
  render(
    <RepositoriesProvider repos={repos}>
      <MemoryRouter initialEntries={['/bienvenue']}>
        <Routes>
          <Route path="/bienvenue" element={<OnboardingPage />} />
          <Route path="/" element={<h1>Accueil</h1>} />
          <Route path="/test" element={<h1>Page test</h1>} />
        </Routes>
      </MemoryRouter>
    </RepositoriesProvider>,
  )
  return { repos, user: user }
}

describe('OnboardingPage', () => {
  it('crée le profil après trois étapes, avec voix et respiration finale activées', async () => {
    const { repos, user } = setup()
    await screen.findByRole('heading', { name: 'Tes sports' })
    expect(screen.getByText('1 / 4')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Précédent' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Trail' }))
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Ton matériel' })
    expect(screen.getByText('conseillé')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Tapis/ }))
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Ce que tu veux améliorer' })
    await user.click(screen.getByRole('button', { name: 'Gainage' }))
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Le test de départ' })
    const saved = await repos.profile.get()
    expect(saved).toMatchObject({
      sports: ['trail'],
      equipment: ['mat'],
      goals: ['core'],
      voiceEnabled: true,
      endWithBreathing: true,
    })
    expect(saved?.otherSport).toBeUndefined()
    expect(typeof saved?.createdAt).toBe('string')
  })

  it('le champ « Ton sport » apparaît avec « Autre » et son texte est gardé', async () => {
    const { repos, user } = setup()
    await screen.findByRole('heading', { name: 'Tes sports' })
    expect(screen.queryByLabelText('Ton sport')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Autre' }))
    await user.type(screen.getByLabelText('Ton sport'), 'Danse')
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Le test de départ' })
    const saved = await repos.profile.get()
    expect(saved?.sports).toEqual(['other'])
    expect(saved?.otherSport).toBe('Danse')
  })

  it('décocher « Autre » efface le sport saisi', async () => {
    const { repos, user } = setup()
    await screen.findByRole('heading', { name: 'Tes sports' })
    await user.click(screen.getByRole('button', { name: 'Autre' }))
    await user.type(screen.getByLabelText('Ton sport'), 'Danse')
    await user.click(screen.getByRole('button', { name: 'Autre' }))
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Le test de départ' })
    const saved = await repos.profile.get()
    expect(saved?.sports).toEqual([])
    expect(saved?.otherSport).toBeUndefined()
  })

  it('l’étape 4 affiche l’avertissement santé et mène au test', async () => {
    const { user } = setup()
    await screen.findByRole('heading', { name: 'Tes sports' })
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await screen.findByRole('heading', { name: 'Le test de départ' })
    expect(
      screen.getByText('Environ 10 minutes, 9 épreuves. Prends un peu de place et un mur.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Mouvance ne remplace pas un avis médical. Ne force jamais sur une douleur : arrête-toi et adapte.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Suivant' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Commencer le test' }))
    expect(await screen.findByRole('heading', { name: 'Page test' })).toBeInTheDocument()
  })

  it('« Plus tard » mène à l’accueil et « Précédent » revient en arrière', async () => {
    const { user } = setup()
    await screen.findByRole('heading', { name: 'Tes sports' })
    await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await user.click(screen.getByRole('button', { name: 'Précédent' }))
    expect(screen.getByRole('heading', { name: 'Tes sports' })).toBeInTheDocument()
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: 'Suivant' }))
    await user.click(await screen.findByRole('button', { name: 'Plus tard' }))
    expect(await screen.findByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('avec un profil existant, /bienvenue renvoie à l’accueil', async () => {
    setup({
      profile: {
        sports: [],
        equipment: [],
        goals: [],
        voiceEnabled: true,
        endWithBreathing: true,
        createdAt: '2026-12-01T08:00:00.000Z',
      },
    })
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument())
  })
})
