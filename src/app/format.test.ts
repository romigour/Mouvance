import { describe, expect, it } from 'vitest'
import {
  formatClock,
  formatLongDate,
  formatShortDate,
  formatTotalTime,
  formatWeekdayDate,
  greeting,
  secondsText,
} from './format'

describe('format', () => {
  it('formate le chrono', () => {
    expect(formatClock(18)).toBe('0:18')
    expect(formatClock(605)).toBe('10:05')
  })
  it('formate les dates en français', () => {
    expect(formatLongDate(new Date(2026, 11, 9))).toBe('Mercredi 9 décembre')
    expect(formatShortDate(new Date(2026, 11, 9))).toBe('9 déc.')
    expect(formatWeekdayDate(new Date(2026, 11, 28))).toBe('lundi 28 déc.')
  })
  it('formate le temps total', () => {
    expect(formatTotalTime(5.6 * 3600)).toBe('5,6 h')
    expect(formatTotalTime(2 * 3600)).toBe('2 h')
    expect(formatTotalTime(2700)).toBe('45 min')
  })
  it('dit bonjour ou bonsoir', () => {
    expect(greeting(new Date(2026, 11, 9, 17, 59))).toBe('Bonjour')
    expect(greeting(new Date(2026, 11, 9, 18))).toBe('Bonsoir')
  })
  it('écrit les secondes', () => {
    expect(secondsText(45)).toBe('45 s')
    expect(secondsText(90)).toBe('1 min 30')
    expect(secondsText(120)).toBe('2 min')
  })
})
