export async function keepScreenOn(): Promise<() => Promise<void>> {
  const wakeLock = typeof navigator === 'undefined' ? undefined : navigator.wakeLock
  if (!wakeLock) return async () => {}

  let sentinel: WakeLockSentinel | undefined
  const acquire = async () => {
    try {
      sentinel = await wakeLock.request('screen')
    } catch {
      // économiseur de batterie, etc. : on continue sans écran allumé
    }
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') void acquire()
  }

  await acquire()
  document.addEventListener('visibilitychange', onVisible)

  return async () => {
    document.removeEventListener('visibilitychange', onVisible)
    try {
      await sentinel?.release()
    } catch {
      // déjà libéré
    }
  }
}
