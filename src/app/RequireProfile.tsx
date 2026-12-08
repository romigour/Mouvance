import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useLoad } from './data'

export function RequireProfile({ children }: { children: ReactNode }) {
  const profile = useLoad((r) => r.profile.get(), [])
  if (profile.status === 'loading') return null
  if (!profile.value) return <Navigate to="/bienvenue" replace />
  return <>{children}</>
}
