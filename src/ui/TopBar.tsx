import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { IconBack, IconClose } from './icons'

export function TopBar({
  title,
  back,
  onClose,
  right,
}: {
  title?: string
  back?: { to: string; label?: string }
  onClose?: () => void
  right?: ReactNode
}) {
  return (
    <header className="topbar">
      {back && (
        <Link to={back.to} className="topbar-action" aria-label={back.label ?? 'Retour'}>
          <IconBack />
        </Link>
      )}
      {title ? <h1 className="topbar-title t-titre-barre">{title}</h1> : <span className="topbar-title" />}
      {right}
      {onClose && (
        <button type="button" className="topbar-action" aria-label="Fermer" onClick={onClose}>
          <IconClose />
        </button>
      )}
    </header>
  )
}
