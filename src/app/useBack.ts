import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Retour en arrière sans empiler l'historique : `to` ne sert que si l'écran est la première entrée. */
export function useBack(to: string): () => void {
  const navigate = useNavigate()
  const inApp = useLocation().key !== 'default'
  return useCallback(() => {
    if (inApp) navigate(-1)
    else navigate(to, { replace: true })
  }, [inApp, navigate, to])
}
