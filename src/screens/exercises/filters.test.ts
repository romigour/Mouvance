import { describe, expect, it } from 'vitest'
import { CATALOG } from '../../catalog'
import type { Exercise } from '../../domain/types'
import { filterExercises } from './filters'

const base = { avoidedOnly: false }
const ex = (id: string, over: Partial<Exercise>): Exercise => ({ ...CATALOG[0], id, ...over })

describe('filterExercises', () => {
  it('filtre par type, zone et matériel', () => {
    const list = [
      ex('a', { type: 'mobility', zones: ['hips'], equipment: ['band'] }),
      ex('b', { type: 'core', zones: ['back'], equipment: [] }),
      ex('c', { type: 'mobility', zones: ['back', 'hips'], equipment: ['band', 'mat'] }),
    ]
    expect(filterExercises(list, { ...base, type: 'mobility' }, []).map((e) => e.id)).toEqual(['a', 'c'])
    expect(filterExercises(list, { ...base, zone: 'hips' }, []).map((e) => e.id)).toEqual(['a', 'c'])
    expect(filterExercises(list, { ...base, equipment: 'band' }, []).map((e) => e.id)).toEqual(['a', 'c'])
    expect(
      filterExercises(list, { ...base, type: 'mobility', zone: 'back', equipment: 'band' }, []).map((e) => e.id),
    ).toEqual(['c'])
  })

  it('« Sans matériel » ignore le tapis', () => {
    const list = [
      ex('a', { equipment: [] }),
      ex('b', { equipment: ['mat'] }),
      ex('c', { equipment: ['mat', 'band'] }),
    ]
    expect(filterExercises(list, { ...base, equipment: 'none' }, []).map((e) => e.id)).toEqual(['a', 'b'])
  })

  it('le filtre Évités ne garde que les évités et ignore les ids inconnus', () => {
    const list = [ex('a', {}), ex('b', {}), ex('c', {})]
    expect(filterExercises(list, { ...base, avoidedOnly: true }, ['c', 'zzz', 'a']).map((e) => e.id)).toEqual([
      'a',
      'c',
    ])
  })
})
