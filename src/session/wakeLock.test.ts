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

  function sentinelFake() {
    const s = { released: false, release: vi.fn(async () => { s.released = true }) }
    return s
  }

  it('does not re-request while the sentinel is still held', async () => {
    const request = vi.fn(async () => sentinelFake())
    setWakeLock({ request })
    const release = await keepScreenOn()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(request).toHaveBeenCalledTimes(1)
    await release()
  })

  it('re-requests after the browser released the sentinel, until stopped', async () => {
    const sentinels = [sentinelFake(), sentinelFake()]
    const request = vi.fn(async () => sentinels[request.mock.calls.length - 1])
    setWakeLock({ request })
    const release = await keepScreenOn()
    sentinels[0].released = true
    document.dispatchEvent(new Event('visibilitychange'))
    expect(request).toHaveBeenCalledTimes(2)
    await release()
    expect(sentinels[1].release).toHaveBeenCalledTimes(1)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('releases a sentinel that arrives after the release function ran', async () => {
    const first = sentinelFake()
    const late = sentinelFake()
    let resolveLate: (s: typeof late) => void = () => {}
    const request = vi
      .fn()
      .mockResolvedValueOnce(first)
      .mockReturnValueOnce(new Promise((r) => { resolveLate = r }))
    setWakeLock({ request })
    const release = await keepScreenOn()
    first.released = true
    document.dispatchEvent(new Event('visibilitychange'))
    await release()
    resolveLate(late)
    await Promise.resolve()
    await Promise.resolve()
    expect(late.release).toHaveBeenCalledTimes(1)
  })

  it('swallows a rejected request', async () => {
    setWakeLock({ request: vi.fn(async () => { throw new Error('battery saver') }) })
    const release = await keepScreenOn()
    await expect(release()).resolves.toBeUndefined()
  })
})
