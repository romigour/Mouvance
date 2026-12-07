import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import App from './App'

it('affiche la fente basse et sa figure sur #/galerie', () => {
  window.location.hash = '#/galerie'
  render(<App />)
  expect(screen.getAllByText('Fente basse').length).toBeGreaterThan(0)
  expect(screen.getAllByRole('img', { name: 'Fente basse' }).length).toBeGreaterThan(0)
})
