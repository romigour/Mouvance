import { describe, expect, it } from 'vitest'
import { TEST_PROTOCOL } from './testProtocol'
import { AXES } from '../domain/zones'

describe('TEST_PROTOCOL', () => {
  it('compte 9 épreuves aux ids uniques', () => {
    expect(TEST_PROTOCOL).toHaveLength(9)
    expect(new Set(TEST_PROTOCOL.map((i) => i.id)).size).toBe(9)
  })

  it('donne 4 options à chaque épreuve à images, chacune avec une seule position', () => {
    for (const item of TEST_PROTOCOL) {
      if (item.kind !== 'choice') continue
      expect(item.options).toHaveLength(4)
      for (const o of item.options) {
        expect(o.figure.keyframes).toHaveLength(1)
        expect(o.label.length).toBeLessThanOrEqual(24)
      }
    }
  })

  it('donne une position à chaque épreuve chronométrée', () => {
    for (const item of TEST_PROTOCOL) {
      if (item.kind === 'timed') expect(item.figure.keyframes).toHaveLength(1)
    }
  })

  it('limite les consignes à 80 caractères', () => {
    for (const item of TEST_PROTOCOL) expect(item.instruction.length).toBeLessThanOrEqual(80)
  })

  it('alimente tous les axes', () => {
    const fed = new Set(TEST_PROTOCOL.flatMap((i) => i.axes))
    for (const a of AXES) expect(fed.has(a)).toBe(true)
  })

  it('garde les libellés de la flexion avant', () => {
    const fold = TEST_PROTOCOL.find((i) => i.id === 'forward-fold')
    expect(fold?.kind === 'choice' && fold.options.map((o) => o.label)).toEqual([
      'Genoux', 'Mi-tibias', 'Chevilles', 'Paumes au sol',
    ])
  })

  it('précise la consigne de la pause respiratoire', () => {
    const b = TEST_PROTOCOL.find((i) => i.id === 'breath-hold')
    expect(b?.instruction).toContain('expiration normale')
    expect(b?.instruction).toContain('première envie de respirer')
  })
})
