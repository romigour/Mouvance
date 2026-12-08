import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryRepositories } from '../storage/memory'
import type { Profile } from '../domain/types'
import { RepositoriesProvider, useLoad, useRepos } from './data'
import { useRoutine } from './useRoutine'

const profile: Profile = {
  sports: [],
  equipment: ['mat'],
  goals: [],
  voiceEnabled: false,
  endWithBreathing: false,
  createdAt: '2026-12-01T00:00:00.000Z',
}

describe('data', () => {
  it('lève une erreur hors du fournisseur', () => {
    expect(() => renderHook(() => useRepos())).toThrow()
  })

  it('useLoad passe de loading à ready, et reload relit', async () => {
    const repos = createMemoryRepositories()
    const wrapper = ({ children }: { children: ReactNode }) => (
      <RepositoriesProvider repos={repos}>{children}</RepositoriesProvider>
    )
    const { result } = renderHook(() => useLoad((r) => r.avoided.list(), []), { wrapper })
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.status === 'ready' && result.current.value).toEqual([])

    await repos.avoided.add('x')
    act(() => result.current.reload())
    await waitFor(() =>
      expect(result.current.status === 'ready' && result.current.value).toEqual(['x']),
    )
  })

  describe('useLoad', () => {
    const deferred = <T,>() => {
      let resolve!: (v: T) => void
      let reject!: (e: unknown) => void
      const promise = new Promise<T>((res, rej) => {
        resolve = res
        reject = rej
      })
      return { promise, resolve, reject }
    }
    const wrapper = ({ children }: { children: ReactNode }) => (
      <RepositoriesProvider repos={createMemoryRepositories()}>{children}</RepositoriesProvider>
    )
    const valueOf = (r: { status: string; value?: unknown }) =>
      r.status === 'ready' ? r.value : undefined

    it('relance le chargement quand deps change et garde la valeur précédente en attendant', async () => {
      const runs = [deferred<string>(), deferred<string>()]
      let n = 0
      const { result, rerender } = renderHook(
        ({ dep }) => useLoad(() => runs[n++].promise, [dep]),
        { wrapper, initialProps: { dep: 1 } },
      )
      await act(async () => runs[0].resolve('un'))
      expect(valueOf(result.current)).toBe('un')

      rerender({ dep: 2 })
      expect(n).toBe(2)
      expect(valueOf(result.current)).toBe('un')

      await act(async () => runs[1].resolve('deux'))
      expect(valueOf(result.current)).toBe('deux')
    })

    it('ignore le résultat d un chargement dépassé', async () => {
      const runs = [deferred<string>(), deferred<string>()]
      let n = 0
      const { result, rerender } = renderHook(
        ({ dep }) => useLoad(() => runs[n++].promise, [dep]),
        { wrapper, initialProps: { dep: 1 } },
      )
      rerender({ dep: 2 })
      await act(async () => runs[1].resolve('récent'))
      await act(async () => runs[0].resolve('ancien'))
      expect(valueOf(result.current)).toBe('récent')
    })

    it('signale un échec avec console.error et reste en loading', async () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const failing = deferred<string>()
      const { result } = renderHook(() => useLoad(() => failing.promise, []), { wrapper })
      await act(async () => failing.reject(new Error('boom')))
      expect(spy).toHaveBeenCalledTimes(1)
      expect(result.current.status).toBe('loading')
      spy.mockRestore()
    })

    it('ignore l échec d un chargement dépassé sans erreur non gérée', async () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      const runs = [deferred<string>(), deferred<string>()]
      let n = 0
      const { result, rerender } = renderHook(
        ({ dep }) => useLoad(() => runs[n++].promise, [dep]),
        { wrapper, initialProps: { dep: 1 } },
      )
      rerender({ dep: 2 })
      await act(async () => runs[1].resolve('ok'))
      await act(async () => runs[0].reject(new Error('vieux')))
      expect(spy).not.toHaveBeenCalled()
      expect(valueOf(result.current)).toBe('ok')
      spy.mockRestore()
    })
  })

  it('useRoutine reste en chargement sans demande ni profil, puis génère', async () => {
    const empty = createMemoryRepositories()
    const wrap = (repos: typeof empty) => ({ children }: { children: ReactNode }) => (
      <RepositoriesProvider repos={repos}>{children}</RepositoriesProvider>
    )
    const nullReq = renderHook(() => useRoutine(null, 1), { wrapper: wrap(createMemoryRepositories({ profile })) })
    const request = { kind: 'mix' as const, durationMin: 5 as const, ambiance: 'morning' as const }
    const noProfile = renderHook(() => useRoutine(request, 1), { wrapper: wrap(empty) })
    const ok = renderHook(() => useRoutine(request, 1), { wrapper: wrap(createMemoryRepositories({ profile })) })
    await waitFor(() => expect(ok.result.current.status).toBe('ready'))
    const v = ok.result.current
    expect(v.status === 'ready' && v.value.routine.items.length).toBeGreaterThan(0)
    expect(nullReq.result.current.status).toBe('loading')
    expect(noProfile.result.current.status).toBe('loading')
  })
})
