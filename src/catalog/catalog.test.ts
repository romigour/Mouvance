import { describe, it, expect } from 'vitest'
import { CATALOG, getExercise, findExercise } from './index'
import { ZONES, EQUIPMENT_LABELS } from '../domain/zones'
import { TEST_PROTOCOL } from './testProtocol'
import type { ExerciseType } from '../domain/types'
import type { Bone } from '../figure/skeleton'

const BONES: Bone[] = [
  'torso', 'shoulders', 'hips',
  'upperArmNear', 'forearmNear', 'upperArmFar', 'forearmFar',
  'thighNear', 'shinNear', 'footNear',
  'thighFar', 'shinFar', 'footFar',
]
const TYPES: ExerciseType[] = ['mobility', 'core', 'balance', 'breathing']

describe('catalogue : contrôle des données', () => {
  it('contient au moins un exercice', () => {
    expect(CATALOG.length).toBeGreaterThan(0)
  })

  it('a des ids uniques en kebab-case', () => {
    const ids = CATALOG.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  for (const e of CATALOG) {
    describe(e.id, () => {
      it('respecte les longueurs de texte', () => {
        expect(e.name.length).toBeLessThanOrEqual(32)
        expect(e.cues.length).toBeGreaterThanOrEqual(1)
        expect(e.cues.length).toBeLessThanOrEqual(3)
        expect(e.mistakes.length).toBeLessThanOrEqual(2)
        for (const t of [...e.cues, ...e.mistakes]) expect(t.length).toBeLessThanOrEqual(40)
      })

      it('a 2 ou 3 positions', () => {
        expect([2, 3]).toContain(e.figure.keyframes.length)
      })

      it('a une durée entre 20 et 120 s, multiple de 5', () => {
        expect(e.durationSec).toBeGreaterThanOrEqual(20)
        expect(e.durationSec).toBeLessThanOrEqual(120)
        expect(e.durationSec % 5).toBe(0)
      })

      it('a au moins une ambiance', () => {
        expect(e.ambiances.length).toBeGreaterThan(0)
      })

      it('a des zones cohérentes avec son type', () => {
        if (e.type === 'mobility') expect(e.zones.length).toBeGreaterThan(0)
        if (e.type === 'breathing') {
          expect(e.zones).toEqual([])
          expect(e.unilateral).toBe(false)
        }
      })

      it('a des variantes qui pointent vers un autre exercice existant', () => {
        for (const v of [e.easier, e.harder]) {
          if (v?.exerciseId === undefined) continue
          expect(v.exerciseId).not.toBe(e.id)
          expect(CATALOG.some((o) => o.id === v.exerciseId)).toBe(true)
        }
      })

      it('a des cibles sur des os existants, avec 0 ≤ from < to ≤ 1', () => {
        for (const t of e.figure.targets) {
          expect(BONES).toContain(t.bone)
          const from = t.from ?? 0
          const to = t.to ?? 1
          expect(from).toBeGreaterThanOrEqual(0)
          expect(from).toBeLessThan(to)
          expect(to).toBeLessThanOrEqual(1)
        }
      })
    })
  }
})

const displayedTexts = (e: (typeof CATALOG)[number]): string[] => [
  e.name, ...e.cues, ...e.mistakes, ...[e.easier, e.harder].flatMap((v) => (v ? [v.text] : [])),
]

describe('catalogue : textes affichés', () => {
  it('aucune consigne ni erreur d’un exercice unilatéral ne nomme un côté', () => {
    for (const e of CATALOG.filter((x) => x.unilateral)) {
      for (const t of [...e.cues, ...e.mistakes]) {
        expect(t, e.id).not.toMatch(/\b(droit|droite|gauche)\b/i)
      }
    }
  })

  it('les textes affichés utilisent l’apostrophe typographique', () => {
    for (const e of CATALOG) {
      for (const t of displayedTexts(e)) expect(t, e.id).not.toContain("'")
    }
    for (const item of TEST_PROTOCOL) {
      const texts = [item.name, item.instruction, ...(item.kind === 'choice' ? item.options.map((o) => o.label) : [])]
      for (const t of texts) expect(t, item.id).not.toContain("'")
    }
  })

  it('une variante qui existe dans le catalogue y est liée', () => {
    const links: [string, 'easier' | 'harder', string][] = [
      ['pigeon', 'easier', 'ninety-ninety'],
      ['ninety-ninety', 'harder', 'pigeon'],
      ['deep-squat-hold', 'easier', 'ankle-knee-to-wall'],
      ['ankle-knee-to-wall', 'harder', 'deep-squat-hold'],
    ]
    for (const [id, kind, target] of links) {
      expect(getExercise(id)[kind]?.exerciseId, `${id}.${kind}`).toBe(target)
    }
    // Un texte de variante qui cite le nom d’un exercice du catalogue doit porter le lien.
    for (const e of CATALOG) {
      for (const v of [e.easier, e.harder]) {
        if (!v) continue
        const named = CATALOG.find((o) => o.id !== e.id && v.text.toLowerCase().includes(o.name.toLowerCase()))
        if (named) expect(v.exerciseId, `${e.id} : ${v.text}`).toBe(named.id)
      }
    }
  })

  it('l’option Mur libre filtre au moins un exercice', () => {
    expect(EQUIPMENT_LABELS.wall).toBeDefined()
    expect(CATALOG.some((e) => e.equipment.includes('wall'))).toBe(true)
  })
})

describe('getExercise', () => {
  it('retrouve un exercice par son id', () => {
    expect(getExercise('low-lunge').name).toBe('Fente basse')
  })
  it('lève une erreur pour un id inconnu', () => {
    expect(() => getExercise('nope')).toThrow()
  })
})

// Couverture : une souplesse de niveau 1 par zone, un niveau 1 sans matériel par type, au moins 55 exercices.
describe('catalogue : couverture', () => {
  it('a un exercice de souplesse de niveau 1 par zone', () => {
    for (const z of ZONES) {
      expect(CATALOG.some((e) => e.type === 'mobility' && e.level === 1 && e.zones.includes(z))).toBe(true)
    }
  })
  it('a un exercice de niveau 1 sans matériel par type', () => {
    for (const t of TYPES) {
      expect(CATALOG.some((e) => e.type === t && e.level === 1 && e.equipment.length === 0)).toBe(true)
    }
  })
  it('compte au moins 55 exercices', () => {
    expect(CATALOG.length).toBeGreaterThanOrEqual(55)
  })
})

describe('findExercise', () => {
  it('renvoie l’exercice connu et undefined sinon', () => {
    const first = CATALOG[0]
    expect(findExercise(first.id)).toBe(first)
    expect(findExercise('exercice-supprime')).toBeUndefined()
  })
})
