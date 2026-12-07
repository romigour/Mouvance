import { afterEach, describe, expect, it, vi } from 'vitest'
import { createVoice, phrase } from './voice'

const nameOf = (id: string) => (id === 'pigeon' ? 'Pigeon' : id)

describe('phrase', () => {
  it('builds the French phrases', () => {
    expect(phrase({ kind: 'next', exerciseId: 'pigeon' }, nameOf)).toBe('Ensuite : Pigeon')
    expect(phrase({ kind: 'next', exerciseId: 'pigeon', side: 'left' }, nameOf)).toBe('Ensuite : Pigeon, côté gauche')
    expect(phrase({ kind: 'next', exerciseId: 'pigeon', side: 'right' }, nameOf)).toBe('Ensuite : Pigeon, côté droit')
    expect(phrase({ kind: 'switchSide', side: 'right' }, nameOf)).toBe('Change de côté')
    expect(phrase({ kind: 'go' }, nameOf)).toBe("C'est parti")
    expect(phrase({ kind: 'finished' }, nameOf)).toBe('Séance terminée, bravo !')
    expect(phrase({ kind: 'countdown', n: 3 }, nameOf)).toBeNull()
  })
})

function fakeSynth(voices: Array<{ lang: string }>) {
  const calls: string[] = []
  const spoken: Array<{ text: string; lang: string; voice: unknown }> = []
  return {
    calls,
    spoken,
    synth: {
      getVoices: () => voices,
      cancel: () => calls.push('cancel'),
      speak: (u: { text: string; lang: string; voice: unknown }) => {
        calls.push('speak')
        spoken.push(u)
      },
    } as unknown as SpeechSynthesis,
  }
}

describe('createVoice', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('does not throw without speech synthesis', () => {
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text } })
    const v = createVoice(true, { synth: undefined, audio: undefined })
    expect(() => {
      v.speak('x')
      v.beep()
      v.cancel()
    }).not.toThrow()
  })

  it('does nothing when disabled', () => {
    const f = fakeSynth([])
    const v = createVoice(false, { synth: f.synth })
    v.speak('x')
    v.cancel()
    expect(f.calls).toEqual([])
  })

  it('cancels before each speak and picks a French voice', () => {
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; voice: unknown = null; text: string; constructor(text: string) { this.text = text } })
    const fr = { lang: 'fr-CA' }
    const f = fakeSynth([{ lang: 'en-US' }, fr])
    const v = createVoice(true, { synth: f.synth })
    v.speak('un')
    v.speak('deux')
    expect(f.calls).toEqual(['cancel', 'speak', 'cancel', 'speak'])
    expect(f.spoken[0]).toMatchObject({ text: 'un', lang: 'fr-FR', voice: fr })
  })

  it('keeps the default voice when no French voice exists', () => {
    vi.stubGlobal('SpeechSynthesisUtterance', class { lang = ''; voice: unknown = null; text: string; constructor(text: string) { this.text = text } })
    const f = fakeSynth([{ lang: 'en-US' }])
    createVoice(true, { synth: f.synth }).speak('x')
    expect(f.spoken[0].voice).toBeNull()
    expect(f.spoken[0].lang).toBe('fr-FR')
  })

  it('beeps at 880 Hz for 150 ms', () => {
    const osc = { frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }
    const gain = { gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    const ctx = { currentTime: 1, destination: {}, createOscillator: () => osc, createGain: () => gain }
    const audio = vi.fn(() => ctx as unknown as AudioContext)
    const v = createVoice(true, { synth: undefined, audio })
    v.beep()
    v.beep()
    expect(audio).toHaveBeenCalledTimes(1)
    expect(osc.frequency.value).toBe(880)
    expect(osc.start).toHaveBeenCalledWith(1)
    expect(osc.stop).toHaveBeenCalledWith(1.15)
  })

  it('swallows audio errors', () => {
    const v = createVoice(true, {
      synth: undefined,
      audio: () => {
        throw new Error('no audio')
      },
    })
    expect(() => v.beep()).not.toThrow()
  })

  function fakeCtx(state: string) {
    const resume = vi.fn(async () => {})
    const osc = { frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }
    const gain = { gain: { setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    const ctx = { state, resume, currentTime: 0, destination: {}, createOscillator: () => osc, createGain: () => gain }
    return { ctx: ctx as unknown as AudioContext, resume }
  }

  it('unlock creates and resumes the audio context', () => {
    const f = fakeCtx('suspended')
    const audio = vi.fn(() => f.ctx)
    createVoice(true, { synth: undefined, audio }).unlock()
    expect(audio).toHaveBeenCalledTimes(1)
    expect(f.resume).toHaveBeenCalledTimes(1)
  })

  it('beep resumes a suspended context', () => {
    const f = fakeCtx('suspended')
    createVoice(true, { synth: undefined, audio: () => f.ctx }).beep()
    expect(f.resume).toHaveBeenCalled()
  })

  it('beep does not resume a running context', () => {
    const f = fakeCtx('running')
    createVoice(true, { synth: undefined, audio: () => f.ctx }).beep()
    expect(f.resume).not.toHaveBeenCalled()
  })

  it('unlock does nothing on a disabled voice', () => {
    const audio = vi.fn()
    createVoice(false, { synth: undefined, audio: audio as unknown as () => AudioContext }).unlock()
    expect(audio).not.toHaveBeenCalled()
  })

  it('unlock swallows audio errors', () => {
    const v = createVoice(true, { synth: undefined, audio: () => { throw new Error('x') } })
    expect(() => v.unlock()).not.toThrow()
  })
})
