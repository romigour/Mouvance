import type { Announcement } from './engine'

export interface Voice {
  speak(text: string): void
  beep(): void
  cancel(): void
  /** To call from a user gesture: creates and resumes the audio context. */
  unlock(): void
}

export interface VoiceDeps {
  synth?: SpeechSynthesis
  audio?: () => AudioContext
}

export function phrase(a: Announcement, nameOf: (id: string) => string): string | null {
  switch (a.kind) {
    case 'next': {
      const side = a.side === 'left' ? ', côté gauche' : a.side === 'right' ? ', côté droit' : ''
      return `Ensuite : ${nameOf(a.exerciseId)}${side}`
    }
    case 'switchSide':
      return 'Change de côté'
    case 'go':
      return "C'est parti"
    case 'finished':
      return 'Séance terminée, bravo !'
    case 'countdown':
      return null
  }
}

const NOOP_VOICE: Voice = { speak() {}, beep() {}, cancel() {}, unlock() {} }

export function createVoice(enabled: boolean, deps: VoiceDeps = {}): Voice {
  if (!enabled) return NOOP_VOICE
  const synth = 'synth' in deps ? deps.synth : globalThis.speechSynthesis
  const makeAudio =
    deps.audio ?? (typeof AudioContext !== 'undefined' ? () => new AudioContext() : undefined)
  let ctx: AudioContext | undefined
  const audioContext = () => {
    if (!makeAudio) return undefined
    ctx ??= makeAudio()
    if (ctx.state === 'suspended') void ctx.resume?.()?.catch?.(() => {})
    return ctx
  }

  return {
    speak(text) {
      try {
        if (!synth) return
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = 'fr-FR'
        const french = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('fr'))
        if (french) utterance.voice = french
        synth.cancel()
        synth.speak(utterance)
      } catch {
        // la voix est un confort : jamais d'erreur
      }
    },
    beep() {
      try {
        const ctx = audioContext()
        if (!ctx) return
        const t = ctx.currentTime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.frequency.value = 880
        gain.gain.setValueAtTime(0.0001, t)
        gain.gain.linearRampToValueAtTime(0.3, t + 0.01)
        gain.gain.linearRampToValueAtTime(0.0001, t + 0.15)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(t)
        osc.stop(t + 0.15)
      } catch {
        // le bip est un confort : jamais d'erreur
      }
    },
    unlock() {
      try {
        audioContext()
      } catch {
        // sans effet
      }
    },
    cancel() {
      try {
        synth?.cancel()
      } catch {
        // sans effet
      }
    },
  }
}
