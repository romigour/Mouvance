import type { ReactNode } from 'react'

export function Button({
  variant = 'primary',
  tall,
  icon,
  disabled,
  onClick,
  children,
}: {
  variant?: 'primary' | 'secondary' | 'ink'
  tall?: boolean
  icon?: ReactNode
  disabled?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={`btn t-bouton btn--${variant}${tall ? ' btn--tall' : ''}`}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
      {children}
    </button>
  )
}
