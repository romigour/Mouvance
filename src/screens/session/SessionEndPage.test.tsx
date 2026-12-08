import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import SessionEndPage from './SessionEndPage'
import type { SessionSummary } from './SessionEndPage'

function History() {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(-1)}>
      historique
    </button>
  )
}

function setup(state?: SessionSummary) {
  render(
    <MemoryRouter initialEntries={['/', { pathname: '/seance/fin', state }]} initialIndex={1}>
      <History />
      <Routes>
        <Route path="/seance/fin" element={<SessionEndPage />} />
        <Route path="/" element={<h1>Accueil</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

const summary: SessionSummary = {
  elapsedSec: 605,
  done: 8,
  total: 8,
  kind: 'mobility',
  zone: 'hips',
  ambiance: 'evening',
}

describe('SessionEndPage', () => {
  it('sans résumé, retourne à l’accueil', () => {
    setup()
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('affiche la durée et les exercices faits', () => {
    setup(summary)
    expect(screen.getByRole('heading', { name: 'Séance terminée' })).toBeInTheDocument()
    expect(screen.getByText('Souplesse · hanches et bassin · soir')).toBeInTheDocument()
    expect(screen.getByText('10:05')).toBeInTheDocument()
    expect(screen.getByText('8 / 8')).toBeInTheDocument()
    expect(screen.getByText('Enregistrée dans tes progrès')).toBeInTheDocument()
  })

  it('n’annonce pas d’enregistrement sans exercice fait', () => {
    setup({ ...summary, done: 0, zone: undefined, ambiance: 'morning' })
    expect(screen.getByText('Souplesse · matin')).toBeInTheDocument()
    expect(screen.queryByText('Enregistrée dans tes progrès')).not.toBeInTheDocument()
  })

  it('« Retour à l’accueil » ramène à l’accueil', () => {
    setup(summary)
    fireEvent.click(screen.getByRole('button', { name: "Retour à l'accueil" }))
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
  })

  it('« Retour à l’accueil » remplace l’entrée : le retour système ne réaffiche pas le résumé', () => {
    setup(summary)
    fireEvent.click(screen.getByRole('button', { name: "Retour à l'accueil" }))
    fireEvent.click(screen.getByRole('button', { name: 'historique' }))
    expect(screen.getByRole('heading', { name: 'Accueil' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Séance terminée' })).not.toBeInTheDocument()
  })

  it('n’imbrique pas de <main> dans celui de la mise en page', () => {
    setup(summary)
    expect(document.querySelector('main')).toBeNull()
  })
})
