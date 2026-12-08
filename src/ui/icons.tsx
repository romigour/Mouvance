import type { ReactNode } from 'react'

type IconProps = { size?: number }

function Stroke({ size, width = 2, children }: { size: number; width?: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export const IconToday = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Stroke>
)
export const IconPlan = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
  </Stroke>
)
export const IconExercises = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <rect x="3" y="4" width="6" height="6" rx="1.5" />
    <rect x="3" y="14" width="6" height="6" rx="1.5" />
    <path d="M13 7h8M13 17h8" />
  </Stroke>
)
export const IconProgress = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </Stroke>
)
export const IconProfile = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </Stroke>
)
export const IconBack = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <path d="M15 6l-6 6 6 6" />
  </Stroke>
)
export const IconChevron = ({ size = 20 }: IconProps) => (
  <Stroke size={size}>
    <path d="M9 6l6 6-6 6" />
  </Stroke>
)
export const IconClose = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Stroke>
)
export const IconPause = ({ size = 30 }: IconProps) => (
  <Stroke size={size} width={3}>
    <path d="M8.5 5v14M15.5 5v14" />
  </Stroke>
)
export const IconPlay = ({ size = 20 }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />
  </svg>
)
export const IconSkip = ({ size = 24 }: IconProps) => (
  <Stroke size={size}>
    <path d="M6 5l9 7-9 7z" fill="currentColor" />
    <path d="M18 5v14" />
  </Stroke>
)
export const IconReplace = ({ size = 24 }: IconProps) => (
  <Stroke size={size}>
    <path d="M20 11a8 8 0 0 0-14.5-4.5L3 9" />
    <path d="M3 4v5h5" />
    <path d="M4 13a8 8 0 0 0 14.5 4.5L21 15" />
    <path d="M21 20v-5h-5" />
  </Stroke>
)
export const IconCheck = ({ size = 18 }: IconProps) => (
  <Stroke size={size} width={3}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Stroke>
)
export const IconCross = ({ size = 14 }: IconProps) => (
  <Stroke size={size} width={3}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Stroke>
)
export const IconMinus = ({ size = 14 }: IconProps) => (
  <Stroke size={size} width={3}>
    <path d="M6 12h12" />
  </Stroke>
)
export const IconClock = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2M9.5 2.5h5" />
  </Stroke>
)
export const IconInfo = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.01" />
  </Stroke>
)
export const IconSun = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Stroke>
)
export const IconMoon = ({ size = 16 }: IconProps) => (
  <Stroke size={size}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </Stroke>
)
// Dessinée (absente des maquettes) : réglages, curseurs.
export const IconSettings = ({ size = 22 }: IconProps) => (
  <Stroke size={size}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </Stroke>
)
