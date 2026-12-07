import { describe, expect, it } from 'vitest'
import { PRIORITY_COUNT, computeLevels, computePriorities, levelFromSeconds } from './levels'
import { AXES } from './zones'
import type { Axis, Levels, TestAnswer } from './types'

describe('levelFromSeconds', () => {
  const t: [number, number, number] = [30, 60, 120]
  it('convertit un temps en niveau', () => {
    expect(levelFromSeconds(29, t)).toBe(1)
    expect(levelFromSeconds(30, t)).toBe(2)
    expect(levelFromSeconds(119, t)).toBe(3)
    expect(levelFromSeconds(120, t)).toBe(4)
    expect(levelFromSeconds(0, t)).toBe(1)
    expect(levelFromSeconds(900, t)).toBe(4)
    expect(levelFromSeconds(NaN, t)).toBe(1)
    expect(levelFromSeconds(-5, t)).toBe(1)
    expect(levelFromSeconds(Infinity, t)).toBe(1)
  })
})

function fullAnswers(): TestAnswer[] {
  return [
    { itemId: 'deep-squat', choice: 3 },
    { itemId: 'forward-fold', choice: 3 },
    { itemId: 'low-lunge-test', choice: 3 },
    { itemId: 'wall-arms', choice: 3 },
    { itemId: 'wrist-extension', choice: 3 },
    { itemId: 'plank', seconds: 70 },
    { itemId: 'side-plank-test', secondsLeft: 50, secondsRight: 50 },
    { itemId: 'single-leg-balance', secondsLeft: 25, secondsRight: 25 },
    { itemId: 'breath-hold', seconds: 25 },
  ]
}

function withAnswer(a: TestAnswer): TestAnswer[] {
  return fullAnswers().map((x) => (x.itemId === a.itemId ? a : x))
}

describe('computeLevels', () => {
  it('calcule un niveau par axe', () => {
    const l = computeLevels(fullAnswers())
    for (const axis of AXES) expect(l[axis]).toBe(3)
  })

  it('fait la moyenne des épreuves d’un axe', () => {
    const l = computeLevels(withAnswer({ itemId: 'low-lunge-test', choice: 4 }).map((x) => (x.itemId === 'deep-squat' ? { ...x, choice: 2 as const } : x)))
    expect(l.hips).toBe(3)
    expect(l.ankles).toBe(2)
  })

  it('arrondit la moyenne à l’inférieur', () => {
    const answers = withAnswer({ itemId: 'low-lunge-test', choice: 3 }).map((x) => (x.itemId === 'deep-squat' ? { ...x, choice: 2 as const } : x))
    expect(computeLevels(answers).hips).toBe(2)
  })

  it('retient le côté le plus faible d’une épreuve bilatérale', () => {
    const l = computeLevels(withAnswer({ itemId: 'side-plank-test', secondsLeft: 50, secondsRight: 15 }))
    // plank 70 s = 3, side plank 15 s = 1 : moyenne 2
    expect(l.core).toBe(2)
  })

  it('utilise le seul côté renseigné', () => {
    const l = computeLevels(withAnswer({ itemId: 'side-plank-test', secondsLeft: 30 }).map((x) => (x.itemId === 'plank' ? { ...x, seconds: 30 } : x)))
    // 30 s : niveau 2 (side plank), plank 30 s : niveau 2
    expect(l.core).toBe(2)
  })

  it('compte 0 s quand aucun côté n’est renseigné', () => {
    const l = computeLevels(withAnswer({ itemId: 'single-leg-balance' }))
    expect(l.balance).toBe(1)
  })

  it('lève MISSING_ANSWER pour une épreuve sans réponse', () => {
    const answers = fullAnswers().filter((a) => a.itemId !== 'plank')
    expect(() => computeLevels(answers)).toThrow('MISSING_ANSWER:plank')
  })

  it('traite un choix sans valeur comme manquant', () => {
    expect(() => computeLevels(withAnswer({ itemId: 'wall-arms' }))).toThrow('MISSING_ANSWER:wall-arms')
  })

  it('traite une épreuve chronométrée sans temps comme manquante', () => {
    expect(() => computeLevels(withAnswer({ itemId: 'plank' }))).toThrow('MISSING_ANSWER:plank')
  })
})

describe('computePriorities', () => {
  const flat = (over: Partial<Levels> = {}): Levels => {
    const l = {} as Levels
    for (const a of AXES) l[a] = 3
    return { ...l, ...over }
  }

  it('renvoie les 9 axes, le plus urgent en tête', () => {
    const p = computePriorities(flat({ hips: 1 }), { sports: [], goals: [] })
    expect(p).toHaveLength(9)
    expect(p[0]).toBe('hips')
  })

  it('départage selon les sports', () => {
    const p = computePriorities(flat(), { sports: ['trail'], goals: [] })
    expect(p.indexOf('balance')).toBeLessThan(p.indexOf('core'))
  })

  it('départage à égalité selon l’ordre des axes', () => {
    const p = computePriorities(flat(), { sports: [], goals: [] })
    expect(p).toEqual(AXES)
  })

  it('ajoute 2 points à un objectif', () => {
    const p = computePriorities(flat(), { sports: [], goals: ['breathing' as Axis] })
    expect(p[0]).toBe('breathing')
  })

  it('plafonne les poids des sports à 3', () => {
    // running + trail + cycling : hips 6 -> 3 ; ankles 4 -> 3 : égalité, ordre des axes
    const p = computePriorities(flat(), { sports: ['running', 'trail', 'cycling'], goals: [] })
    expect(p.slice(0, 3)).toEqual(['ankles', 'hips', 'legs'])
  })

  it('exporte PRIORITY_COUNT', () => {
    expect(PRIORITY_COUNT).toBe(2)
  })
})
