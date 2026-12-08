import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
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
