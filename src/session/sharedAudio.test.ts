import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('sharedAudio', () => {
  beforeEach(() => {
    vi.resetModules()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('unlockAudio ne lève pas d’erreur sans AudioContext', async () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    const { unlockAudio, sharedAudioContext } = await import('./sharedAudio')
    expect(() => sharedAudioContext()).toThrow()
    expect(() => unlockAudio()).not.toThrow()
  })

  it('crée un seul contexte, le relance et prononce un énoncé vide', async () => {
    const resume = vi.fn(() => Promise.reject(new Error('refusé')))
    const created: unknown[] = []
    class FakeContext {
      resume = resume
      constructor() {
        created.push(this)
      }
    }
    const speak = vi.fn()
    class FakeUtterance {
      text: string
      constructor(text: string) {
        this.text = text
      }
    }
    vi.stubGlobal('AudioContext', FakeContext)
    vi.stubGlobal('speechSynthesis', { speak })
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
    const { unlockAudio, sharedAudioContext } = await import('./sharedAudio')
    unlockAudio()
    unlockAudio()
    expect(created).toHaveLength(1)
    expect(sharedAudioContext()).toBe(created[0])
    expect(resume).toHaveBeenCalledTimes(2)
    expect(speak).toHaveBeenCalledTimes(2)
    expect(speak.mock.calls[0][0]).toMatchObject({ text: '' })
  })

  it('se rabat sur webkitAudioContext', async () => {
    class Webkit {
      resume() {
        return Promise.resolve()
      }
    }
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', Webkit)
    const { sharedAudioContext } = await import('./sharedAudio')
    expect(sharedAudioContext()).toBeInstanceOf(Webkit)
  })
})
