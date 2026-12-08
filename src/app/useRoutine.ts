import { generateRoutine } from '../domain/generator'
import type { GeneratorContext } from '../domain/generator'
import type { Profile, Routine, RoutineRequest } from '../domain/types'
import { useLoad } from './data'
import type { Loaded } from './data'
import { makeGeneratorContext } from './routine'

export function useRoutine(
  request: RoutineRequest | null,
  seed: number,
): Loaded<{ routine: Routine; ctx: GeneratorContext; profile: Profile }> {
  const state = useLoad(
    async (repos) => {
      if (!request) return undefined
      const [profile, results, avoided, lastSession] = await Promise.all([
        repos.profile.get(),
        repos.testResults.list(),
        repos.avoided.list(),
        repos.sessions.lastOfKind(request.kind),
      ])
      if (!profile) return undefined
      const ctx = makeGeneratorContext({
        profile,
        lastResult: results[results.length - 1],
        avoided,
        lastSession,
        seed,
      })
      return { routine: generateRoutine(request, ctx), ctx, profile }
    },
    [JSON.stringify(request), seed],
  )
  if (state.status === 'ready' && state.value) return { status: 'ready', value: state.value }
  return { status: 'loading' }
}
