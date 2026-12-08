import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useBack } from '../app/useBack'
import { IconBack, IconClose } from './icons'

function BackLink({ to, label }: { to: string; label?: string }) {
  const back = useBack(to)
  return (
    <Link
      to={to}
      className="topbar-action"
      aria-label={label ?? 'Retour'}
      onClick={(event) => {
        event.preventDefault()
        back()
      }}
    >
      <IconBack />
    </Link>
  )
}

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
      {back && <BackLink to={back.to} label={back.label} />}
      {onClose && (
        <button type="button" className="topbar-action" aria-label="Fermer" onClick={onClose}>
          <IconClose />
        </button>
      )}
      {title ? <h1 className="topbar-title t-titre-barre">{title}</h1> : <span className="topbar-title" />}
      {right}
    </header>
  )
}
