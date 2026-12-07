import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import App from './App'

it('affiche la page d’attente à la racine', () => {
  window.location.hash = '#/'
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Mouvance' })).toBeInTheDocument()
})
