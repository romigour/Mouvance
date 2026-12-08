import { useCallback, useEffect, useRef, useState } from 'react'

const REFRESH_MS = 250

/** Chrono en secondes entières, calculé depuis `Date.now()` pour résister aux minuteries ralenties. */
export function useStopwatch() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const startedAt = useRef(0)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  const clear = useCallback(() => {
    if (timer.current !== undefined) clearInterval(timer.current)
    timer.current = undefined
  }, [])
  const elapsed = () => Math.floor((Date.now() - startedAt.current) / 1000)

  const start = useCallback(() => {
    clear()
    startedAt.current = Date.now()
    setSeconds(0)
    setRunning(true)
    timer.current = setInterval(() => setSeconds(elapsed()), REFRESH_MS)
  }, [clear])

  const stop = useCallback(() => {
    clear()
    const value = elapsed()
    setSeconds(value)
    setRunning(false)
    return value
  }, [clear])

  const reset = useCallback(() => {
    clear()
    setSeconds(0)
    setRunning(false)
  }, [clear])

  useEffect(() => clear, [clear])

  return { seconds, running, start, stop, reset }
}
