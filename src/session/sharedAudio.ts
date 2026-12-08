type AudioContextCtor = new () => AudioContext

let shared: AudioContext | undefined

/** Contexte audio unique de l'application, créé au premier appel. */
export function sharedAudioContext(): AudioContext {
  if (!shared) {
    const scope = globalThis as unknown as {
      AudioContext?: AudioContextCtor
      webkitAudioContext?: AudioContextCtor
    }
    const Ctor = scope.AudioContext ?? scope.webkitAudioContext
    if (!Ctor) throw new Error('AudioContext indisponible')
    shared = new Ctor()
  }
  return shared
}

/** À appeler dans le geste « Commencer » : débloque l'audio et la synthèse vocale (Android). Ne lève jamais. */
export function unlockAudio(): void {
  try {
    void sharedAudioContext().resume()?.catch(() => {})
    if (typeof speechSynthesis !== 'undefined') {
      speechSynthesis.speak(new SpeechSynthesisUtterance(''))
    }
  } catch {
    // Pas d'audio ou de voix : la séance reste utilisable en silence.
  }
}
