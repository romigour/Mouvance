export async function keepScreenOn(): Promise<() => Promise<void>> {
  const wakeLock = typeof navigator === 'undefined' ? undefined : navigator.wakeLock
  if (!wakeLock) return async () => {}

  let sentinel: WakeLockSentinel | undefined
  let stopped = false
  let pending = false

  const acquire = async () => {
    if (stopped || pending || (sentinel && !sentinel.released)) return
    pending = true
    try {
      const fresh = await wakeLock.request('screen')
      if (stopped) {
        await fresh.release().catch(() => {})
      } else {
        sentinel = fresh
      }
    } catch {
      // économiseur de batterie, etc. : on continue sans écran allumé
    } finally {
      pending = false
    }
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') void acquire()
  }

  document.addEventListener('visibilitychange', onVisible)
  await acquire()

  return async () => {
    stopped = true
    document.removeEventListener('visibilitychange', onVisible)
    try {
      await sentinel?.release()
    } catch {
      // déjà libéré
    }
  }
}
