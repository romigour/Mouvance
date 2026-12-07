import { describe, expect, it } from 'vitest'
import { createRng } from './random'

describe('createRng', () => {
  it('rend la même suite pour la même graine', () => {
    const a = createRng(42)
    const b = createRng(42)
    const sa = Array.from({ length: 20 }, () => a())
    const sb = Array.from({ length: 20 }, () => b())
    expect(sa).toEqual(sb)
  })

  it('rend des valeurs dans [0, 1)', () => {
    const r = createRng(7)
    for (let i = 0; i < 1000; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('dépend de la graine', () => {
    expect(createRng(1)()).not.toBe(createRng(2)())
  })
})
