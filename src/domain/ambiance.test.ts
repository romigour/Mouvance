import { describe, expect, it } from 'vitest'
import { ambianceAt } from './ambiance'

describe('ambianceAt', () => {
  it('matin avant midi', () => {
    expect(ambianceAt(new Date(2026, 11, 7, 11, 59))).toBe('morning')
    expect(ambianceAt(new Date(2026, 11, 7, 0, 0))).toBe('morning')
  })
  it('soir à partir de midi', () => {
    expect(ambianceAt(new Date(2026, 11, 7, 12, 0))).toBe('evening')
    expect(ambianceAt(new Date(2026, 11, 7, 23, 30))).toBe('evening')
  })
})
