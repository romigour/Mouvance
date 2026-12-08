import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Repositories } from '../storage/repositories'

const RepositoriesContext = createContext<Repositories | null>(null)

export function RepositoriesProvider({
  repos,
  children,
}: {
  repos: Repositories
  children: ReactNode
}) {
  return <RepositoriesContext.Provider value={repos}>{children}</RepositoriesContext.Provider>
}

export function useRepos(): Repositories {
  const repos = useContext(RepositoriesContext)
  if (!repos) throw new Error('useRepos doit être utilisé dans un RepositoriesProvider')
  return repos
}

export type Loaded<T> = { status: 'loading' } | { status: 'ready'; value: T }

/** Charge une valeur ; relance quand `deps` change ou sur `reload()`, et ignore un chargement dépassé. */
export function useLoad<T>(
  load: (repos: Repositories) => Promise<T>,
  deps: unknown[],
): Loaded<T> & { reload: () => void } {
  const repos = useRepos()
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })
  const reload = useCallback(() => setTick((n) => n + 1), [])

  useEffect(() => {
    let current = true
    loadRef.current(repos).then(
      (value) => {
        if (current) setState({ status: 'ready', value })
      },
      (error: unknown) => {
        // Le chargement échoué ne change pas la valeur courante (loading ou ancienne valeur).
        if (current) console.error('Chargement impossible', error)
      },
    )
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repos, tick, ...deps])

  return { ...state, reload }
}
