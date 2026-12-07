import { describe, expect, it } from 'vitest'
import { AXES, NEIGHBORS, SPORT_WEIGHTS, ZONES, axisOfExercise, axisOfZone } from './zones'

describe('zones', () => {
  it('NEIGHBORS est symétrique', () => {
    for (const a of ZONES) {
      for (const b of NEIGHBORS[a]) {
        expect(NEIGHBORS[b]).toContain(a)
      }
    }
  })

  it('le cou se rattache à l’axe dos', () => {
    expect(axisOfZone('neck')).toBe('back')
    expect(axisOfZone('hips')).toBe('hips')
  })

  it('axisOfExercise suit le type', () => {
    expect(axisOfExercise({ type: 'core', zones: ['hips'] })).toBe('core')
    expect(axisOfExercise({ type: 'balance', zones: ['ankles'] })).toBe('balance')
    expect(axisOfExercise({ type: 'breathing', zones: [] })).toBe('breathing')
    expect(axisOfExercise({ type: 'mobility', zones: ['neck', 'back'] })).toBe('back')
  })

  it('les sports couvrent les zones minimales du spec §7', () => {
    const has = (s: keyof typeof SPORT_WEIGHTS, axes: (typeof AXES)[number][]) =>
      axes.forEach((a) => expect(SPORT_WEIGHTS[s][a]).toBeGreaterThan(0))
    has('running', ['ankles', 'hips', 'legs'])
    has('trail', ['ankles', 'hips', 'legs', 'balance'])
    has('crossfit', ['shoulders', 'wrists', 'back', 'hips', 'ankles'])
  })
})
