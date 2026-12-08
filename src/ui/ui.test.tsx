import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { describe, expect, it } from 'vitest'
import { LevelDots } from './LevelDots'
import { TabBar } from './TabBar'
import { TopBar } from './TopBar'
import { Toggle } from './Toggle'

describe('TabBar', () => {
  it('la barre d’onglets marque l’onglet actif', () => {
    render(
      <MemoryRouter initialEntries={['/plan']}>
        <TabBar />
      </MemoryRouter>,
    )
    expect(screen.getByRole('navigation', { name: 'Onglets' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Plan' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Exercices' })).not.toHaveAttribute('aria-current')
  })
})

describe('LevelDots', () => {
  it('LevelDots annonce le niveau', () => {
    const { container } = render(<LevelDots level={2} label="Chevilles : niveau 2 sur 4" />)
    expect(screen.getByLabelText('Chevilles : niveau 2 sur 4')).toBeInTheDocument()
    expect(container.querySelectorAll('.level-dot')).toHaveLength(4)
    expect(container.querySelectorAll('.level-dot--filled')).toHaveLength(2)
  })

  it('LevelDots marque le point gagné', () => {
    const { container } = render(<LevelDots level={3} gained label="Équilibre : niveau 3 sur 4" />)
    const dots = container.querySelectorAll('.level-dot')
    expect(dots[2]).toHaveClass('level-dot--gained')
    expect(container.querySelectorAll('.level-dot--gained')).toHaveLength(1)
  })
})

describe('Toggle', () => {
  it('Toggle bascule', () => {
    function Harness() {
      const [on, setOn] = useState(false)
      return <Toggle checked={on} onChange={setOn} label="Voix" />
    }
    render(<Harness />)
    const sw = screen.getByRole('switch', { name: 'Voix' })
    expect(sw).toHaveAttribute('aria-checked', 'false')
    fireEvent.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'true')
  })
})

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

describe('TopBar', () => {
  it('la flèche de retour revient dans l’historique quand il y en a un', () => {
    render(
      <MemoryRouter initialEntries={['/', '/exercices?evites=1', '/exercices/x']} initialIndex={2}>
        <TopBar back={{ to: '/exercices' }} />
        <Probe />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Retour' }))
    expect(screen.getByTestId('path')).toHaveTextContent('/exercices')
  })

  it('sans historique, la flèche remplace l’entrée : le retour système ne revient pas dessus', () => {
    render(
      <MemoryRouter initialEntries={['/profil']}>
        <TopBar back={{ to: '/' }} />
        <Probe />
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('link', { name: 'Retour' }))
    expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/)
    fireEvent.click(screen.getByRole('button', { name: 'historique' }))
    expect(screen.getByTestId('path')).not.toHaveTextContent('/profil')
  })

  it('la croix Fermer précède le titre', () => {
    render(
      <MemoryRouter>
        <TopBar title="Test de départ" onClose={() => {}} />
      </MemoryRouter>,
    )
    const close = screen.getByRole('button', { name: 'Fermer' })
    const title = screen.getByRole('heading', { name: 'Test de départ' })
    expect(close.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
