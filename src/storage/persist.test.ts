import { afterEach, describe, expect, it, vi } from 'vitest'
import { requestPersistentStorage } from './persist'

const original = Object.getOwnPropertyDescriptor(navigator, 'storage')

function stubStorage(value: unknown) {
  Object.defineProperty(navigator, 'storage', { value, configurable: true })
}

afterEach(() => {
  if (original) Object.defineProperty(navigator, 'storage', original)
  else delete (navigator as unknown as Record<string, unknown>).storage
})

describe('requestPersistentStorage', () => {
  it('rend false sans API', async () => {
    stubStorage(undefined)
    expect(await requestPersistentStorage()).toBe(false)
  })
  it('rend true sans appeler persist si déjà persistant', async () => {
    const persist = vi.fn()
    stubStorage({ persisted: vi.fn().mockResolvedValue(true), persist })
    expect(await requestPersistentStorage()).toBe(true)
    expect(persist).not.toHaveBeenCalled()
  })
  it('rend le résultat de persist sinon', async () => {
    stubStorage({
      persisted: vi.fn().mockResolvedValue(false),
      persist: vi.fn().mockResolvedValue(true),
    })
    expect(await requestPersistentStorage()).toBe(true)
    stubStorage({
      persisted: vi.fn().mockResolvedValue(false),
      persist: vi.fn().mockResolvedValue(false),
    })
    expect(await requestPersistentStorage()).toBe(false)
  })
  it('ne lève jamais', async () => {
    stubStorage({
      persisted: vi.fn().mockRejectedValue(new Error('x')),
      persist: vi.fn(),
    })
    expect(await requestPersistentStorage()).toBe(false)
  })
})
