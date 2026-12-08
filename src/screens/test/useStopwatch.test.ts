import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStopwatch } from './useStopwatch'

describe('useStopwatch', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('compte les secondes entières depuis start()', () => {
    const { result } = renderHook(() => useStopwatch())
    expect(result.current).toMatchObject({ seconds: 0, running: false })
    act(() => result.current.start())
    act(() => {
      vi.advanceTimersByTime(47_300)
    })
    expect(result.current.seconds).toBe(47)
    expect(result.current.running).toBe(true)
  })

  it('stop() gèle et rend la valeur', () => {
    const { result } = renderHook(() => useStopwatch())
    act(() => result.current.start())
    act(() => {
      vi.advanceTimersByTime(12_000)
    })
    let value = 0
    act(() => {
      value = result.current.stop()
    })
    expect(value).toBe(12)
    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(result.current).toMatchObject({ seconds: 12, running: false })
  })

  it('reset() revient à 0 à l’arrêt', () => {
    const { result } = renderHook(() => useStopwatch())
    act(() => result.current.start())
    act(() => {
      vi.advanceTimersByTime(3_000)
    })
    act(() => result.current.reset())
    expect(result.current).toMatchObject({ seconds: 0, running: false })
    act(() => {
      vi.advanceTimersByTime(3_000)
    })
    expect(result.current.seconds).toBe(0)
  })

  it('libère la minuterie au démontage', () => {
    const { result, unmount } = renderHook(() => useStopwatch())
    act(() => result.current.start())
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
