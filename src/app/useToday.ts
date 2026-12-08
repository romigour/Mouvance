import { useEffect, useState } from 'react'

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

/**
 * La date du jour, relue quand l'app redevient visible : Android reprend la PWA sans la recharger.
 * La valeur ne change que si le jour calendaire a changé.
 */
export function useToday(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return
      const current = new Date()
      setNow((previous) => (sameDay(previous, current) ? previous : current))
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
  return now
}
