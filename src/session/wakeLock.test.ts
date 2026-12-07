import { afterEach, describe, expect, it, vi } from 'vitest'
import { keepScreenOn } from './wakeLock'

const original = Object.getOwnPropertyDescriptor(navigator, 'wakeLock')

function setWakeLock(value: unknown) {
  Object.defineProperty(navigator, 'wakeLock', { value, configurable: true })
}

afterEach(() => {
  if (original) Object.defineProperty(navigator, 'wakeLock', original)
  else delete (navigator as unknown as Record<string, unknown>).wakeLock
})

describe('keepScreenOn', () => {
  it('resolves to a no-op without wakeLock', async () => {
    setWakeLock(undefined)
    const release = await keepScreenOn()
    await expect(release()).resolves.toBeUndefined()
  })

  it('requests the screen lock and releases it', async () => {
    const sentinel = { release: vi.fn(async () => {}) }
    const request = vi.fn(async () => sentinel)
    setWakeLock({ request })
    const release = await keepScreenOn()
    expect(request).toHaveBeenCalledWith('screen')
    await release()
    expect(sentinel.release).toHaveBeenCalledTimes(1)
  })

  it('re-requests when the page becomes visible again, until released', async () => {
    const request = vi.fn(async () => ({ release: async () => {} }))
    setWakeLock({ request })
    const release = await keepScreenOn()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(request).toHaveBeenCalledTimes(2)
    await release()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('swallows a rejected request', async () => {
    setWakeLock({ request: vi.fn(async () => { throw new Error('battery saver') }) })
    const release = await keepScreenOn()
    await expect(release()).resolves.toBeUndefined()
  })
})
