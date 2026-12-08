import type { ReactNode } from 'react'

export function SelectPill({
  name,
  value,
  text,
  onChange,
  children,
}: {
  name: string
  value: string
  text: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <div className="menu-pill">
      <span className="menu-pill-text">{text}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9l6 6 6-6" />
      </svg>
      <select className="menu-pill-select" aria-label={name} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  )
}
