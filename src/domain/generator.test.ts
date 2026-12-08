import { describe, expect, it } from 'vitest'
import { CATALOG } from '../catalog'
import {
  CLOSING_BREATH_SEC,
  ambianceHold,
  DURATION_TOLERANCE_SEC,
  findReplacement,
  generateRoutine,
  routineDuration,
  type GeneratorContext,
} from './generator'
import type {
  DurationMin,
  Exercise,
  ExerciseType,
  Level,
  Levels,
  RoutineKind,
  RoutineRequest,
  Zone,
} from './types'
import { AXES, NEIGHBORS, ZONES, axisOfExercise } from './zones'

function levelsAll(level: Level): Levels {
  return Object.fromEntries(AXES.map((a) => [a, level])) as Levels
}

function ex(
  id: string,
  type: ExerciseType,
  zones: Zone[],
  extra: Partial<Exercise> = {},
): Exercise {
  return {
    id,
    name: id,
    type,
    zones,
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning', 'evening'],
    cues: [],
    mistakes: [],
    figure: {} as Exercise['figure'],
    ...extra,
  }
}

const SYNTH: Exercise[] = [
  ex('hip-a', 'mobility', ['hips']),
  ex('hip-b', 'mobility', ['hips'], { unilateral: true }),
  ex('leg-a', 'mobility', ['legs']),
  ex('back-a', 'mobility', ['back']),
  ex('back-band', 'mobility', ['back'], { equipment: ['band'] }),
  ex('hip-lvl3', 'mobility', ['hips'], { level: 3 }),
  ex('wrist-a', 'mobility', ['wrists']),
  ex('plank', 'core', []),
  ex('bird-dog', 'core', [], { unilateral: true }),
  ex('side-plank', 'core', [], { durationSec: 30 }),
  ex('stand', 'balance', ['ankles'], { unilateral: true }),
  ex('box-breath', 'breathing', []),
  ex('belly-breath', 'breathing', []),
]

function ctxOf(overrides: Partial<GeneratorContext> = {}): GeneratorContext {
  return {
    catalog: CATALOG,
    levels: levelsAll(2),
    priorities: [],
    equipment: [],
    avoided: [],
    lastSessionExerciseIds: [],
    endWithBreathing: true,
    seed: 1,
    ...overrides,
  }
}

function req(
  kind: RoutineKind,
  durationMin: DurationMin,
  zone?: Zone,
  ambiance: RoutineRequest['ambiance'] = 'morning',
): RoutineRequest {
  return { kind, zone, durationMin, ambiance }
}

const byId = (id: string) => CATALOG.find((e) => e.id === id)!

describe('routineDuration', () => {
  it('somme les durées et une transition par élément', () => {
    expect(
      routineDuration([
        { exerciseId: 'a', durationSec: 40 },
        { exerciseId: 'b', durationSec: 30 },
      ]),
    ).toBe(80)
  })
})

describe('ambianceHold', () => {
  it('raccourcit le maintien le matin et l’allonge le soir', () => {
    const e = ex('x', 'core', [], { durationSec: 30 })
    expect(ambianceHold(e, 'morning')).toBe(25)
    expect(ambianceHold(e, 'evening')).toBe(35)
  })

  it('reste borné entre 5 s et 1,5 fois la durée par défaut, arrondie vers le bas', () => {
    expect(ambianceHold(ex('x', 'core', [], { durationSec: 5 }), 'morning')).toBe(5)
    expect(ambianceHold(ex('x', 'core', [], { durationSec: 40 }), 'evening')).toBe(45)
    expect(ambianceHold(ex('x', 'core', [], { durationSec: 10 }), 'evening')).toBe(10)
  })
})

describe('generateRoutine, ambiance', () => {
  it('les maintiens du matin sont plus courts que ceux du soir', () => {
    const base = ctxOf({ levels: levelsAll(4), endWithBreathing: false })
    for (let seed = 1; seed <= 10; seed++) {
      const ctx = { ...base, seed }
      const hold = (r: ReturnType<typeof generateRoutine>) =>
        new Map(r.items.map((i) => [i.exerciseId, i.durationSec]))
      const morning = hold(generateRoutine(req('mobility', 10, undefined, 'morning'), ctx))
      const evening = hold(generateRoutine(req('mobility', 10, undefined, 'evening'), ctx))
      const common = [...morning.keys()].filter((id) => evening.has(id))
      expect(common.length).toBeGreaterThan(0)
      for (const id of common) expect(morning.get(id)!).toBeLessThanOrEqual(evening.get(id)!)
      const sum = (m: Map<string, number>) => common.reduce((s, id) => s + m.get(id)!, 0)
      expect(sum(morning)).toBeLessThan(sum(evening))
    }
  })
})

describe('generateRoutine, allongement jusqu’au plafond du catalogue', () => {
  it('core 5 min, matin, niveau 1, hips : allonge au lieu de reprendre', () => {
    const r = generateRoutine(
      req('core', 5, 'hips', 'morning'),
      ctxOf({ levels: levelsAll(1), endWithBreathing: false, seed: 1 }),
    )
    const ids = r.items.map((i) => i.exerciseId)
    for (const id of new Set(ids)) {
      expect(ids.filter((x) => x === id)).toHaveLength(byId(id).unilateral ? 2 : 1)
    }
    expect(Math.abs(r.totalSec - 300)).toBeLessThanOrEqual(DURATION_TOLERANCE_SEC)
  })

  it('un maintien du matin atteint floor5(1,5 x durée par défaut) quand la routine l’exige', () => {
    const only = ex('only', 'core', [], { durationSec: 40 })
    const r = generateRoutine(
      req('core', 5, undefined, 'morning'),
      ctxOf({ catalog: [only, ex('other', 'core', [], { durationSec: 40 })], endWithBreathing: false }),
    )
    expect(Math.max(...r.items.map((i) => i.durationSec))).toBe(60)
  })
})

describe('generateRoutine, niveau 1 sans matériel', () => {
  const level1 = ctxOf({ levels: levelsAll(1), endWithBreathing: false })
  const kinds: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
  const cases = kinds.flatMap((k) =>
    ([5, 10, 15] as DurationMin[]).flatMap((m) =>
      (['morning', 'evening'] as const).map((a) => [k, m, a] as const),
    ),
  )
  it.each(cases)('%s %i min (%s) reste à ±30 s', (kind, min, ambiance) => {
    for (let seed = 1; seed <= 40; seed++) {
      const r = generateRoutine(req(kind, min, undefined, ambiance), { ...level1, seed })
      expect(Math.abs(r.totalSec - min * 60)).toBeLessThanOrEqual(DURATION_TOLERANCE_SEC)
    }
  })
})

describe('generateRoutine, déterminisme', () => {
  it('même graine, même routine', () => {
    const a = generateRoutine(req('mobility', 10), ctxOf({ seed: 7 }))
    const b = generateRoutine(req('mobility', 10), ctxOf({ seed: 7 }))
    expect(a).toEqual(b)
  })

  it('graines différentes, au moins un exercice différent', () => {
    const ids = (seed: number) =>
      generateRoutine(req('mobility', 10), ctxOf({ seed })).items.map((i) => i.exerciseId).join()
    const all = new Set([1, 2, 3, 4, 5, 6].map(ids))
    expect(all.size).toBeGreaterThan(1)
  })
})

describe('generateRoutine, durée', () => {
  const kinds: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
  const durations: DurationMin[] = [5, 10, 15]
  for (const kind of kinds) {
    for (const durationMin of durations) {
      it(`${kind} ${durationMin} min tombe dans la tolérance`, () => {
        const r = generateRoutine(req(kind, durationMin), ctxOf())
        const target = durationMin * 60
        expect(r.totalSec).toBe(routineDuration(r.items))
        expect(r.totalSec).toBeGreaterThanOrEqual(target - DURATION_TOLERANCE_SEC)
        expect(r.totalSec).toBeLessThanOrEqual(target + DURATION_TOLERANCE_SEC)
      })
    }
  }
})

describe('generateRoutine, pire cas', () => {
  const worst = (seed = 1) =>
    ctxOf({
      levels: levelsAll(1),
      avoided: ['ankle-circles', 'butterfly', 'cat-cow', 'single-leg-stand', 'dead-bug'],
      endWithBreathing: true,
      seed,
    })
  const kinds: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
  const zones: (Zone | undefined)[] = [undefined, ...ZONES]
  for (const kind of kinds) {
    for (const zone of zones) {
      it(`${kind} ${zone ?? 'sans zone'} 15 min reste générable`, () => {
        const r = generateRoutine(req(kind, 15, zone), worst())
        expect(r.totalSec).toBeGreaterThanOrEqual(870)
      })
    }
  }
})

describe('generateRoutine, filtres stricts', () => {
  it('respecte évités, niveau et matériel', () => {
    const avoided = ['hip-a']
    const ctx = ctxOf({ catalog: SYNTH, levels: levelsAll(2), avoided, equipment: [] })
    for (const kind of ['mobility', 'core', 'balance', 'mix'] as RoutineKind[]) {
      const r = generateRoutine(req(kind, 10), ctx)
      for (const item of r.items) {
        const e = SYNTH.find((x) => x.id === item.exerciseId)!
        expect(avoided).not.toContain(e.id)
        expect(e.level).toBeLessThanOrEqual(ctx.levels[axisOfExercise(e)])
        expect(e.equipment.filter((q) => q !== 'mat')).toEqual([])
      }
    }
  })

  it('accepte le matériel possédé', () => {
    const ctx = ctxOf({ catalog: SYNTH, equipment: ['band'], endWithBreathing: false })
    const r = generateRoutine(req('mobility', 15, 'back'), ctx)
    expect(r.items.map((i) => i.exerciseId)).toContain('back-band')
  })

  it('catalogue réel : rien d\'évité, rien au-dessus du niveau, rien sans matériel', () => {
    const avoided = ['cat-cow', 'butterfly']
    const ctx = ctxOf({ levels: levelsAll(1), avoided, equipment: [] })
    const r = generateRoutine(req('mix', 15), ctx)
    for (const item of r.items) {
      const e = byId(item.exerciseId)
      expect(avoided).not.toContain(e.id)
      expect(e.level).toBe(1)
      expect(e.equipment.filter((q) => q !== 'mat')).toEqual([])
    }
  })
})

describe('generateRoutine, zone', () => {
  it('hips : tout touche hips ou un voisin, hips d\'abord', () => {
    const r = generateRoutine(req('mobility', 15, 'hips'), ctxOf({ endWithBreathing: false }))
    const near = ['hips', ...NEIGHBORS.hips] as Zone[]
    const ids = [...new Set(r.items.map((i) => i.exerciseId))]
    for (const id of ids) expect(byId(id).zones.some((z) => near.includes(z))).toBe(true)
    const isHips = (id: string) => byId(id).zones.includes('hips')
    const lastHips = ids.map(isHips).lastIndexOf(true)
    const firstOther = ids.findIndex((id) => !isHips(id))
    expect(lastHips).toBeGreaterThanOrEqual(0)
    if (firstOther >= 0) expect(lastHips).toBeLessThan(firstOther)
  })

  it('hips : les exercices hips passent avant les voisins (catalogue synthétique)', () => {
    const ctx = ctxOf({ catalog: SYNTH, endWithBreathing: false })
    const r = generateRoutine(req('mobility', 10, 'hips'), ctx)
    const ids = [...new Set(r.items.map((i) => i.exerciseId))]
    const isHips = (id: string) => SYNTH.find((e) => e.id === id)!.zones.includes('hips')
    const lastHips = ids.map(isHips).lastIndexOf(true)
    const firstOther = ids.findIndex((id) => !isHips(id))
    if (firstOther >= 0) expect(lastHips).toBeLessThan(firstOther)
    expect(ids).toContain('hip-a')
  })

  it('neck en core, niveau 1 : complété par du gainage, durée atteinte', () => {
    const r = generateRoutine(
      req('core', 10, 'neck'),
      ctxOf({ levels: levelsAll(1), endWithBreathing: false }),
    )
    expect(r.items.length).toBeGreaterThan(0)
    for (const i of r.items) expect(byId(i.exerciseId).type).toBe('core')
    expect(r.totalSec).toBeGreaterThanOrEqual(600 - DURATION_TOLERANCE_SEC)
  })
})

describe('generateRoutine, plafond des maintiens', () => {
  it('aucune durée au-delà de 1,5 fois la valeur par défaut, arrondie vers le bas', () => {
    const kinds: RoutineKind[] = ['mobility', 'core', 'balance', 'breathing', 'mix']
    for (const kind of kinds) {
      for (const durationMin of [5, 10, 15] as DurationMin[]) {
        for (const level of [1, 2] as Level[]) {
          const r = generateRoutine(
            req(kind, durationMin),
            ctxOf({ levels: levelsAll(level), endWithBreathing: false }),
          )
          for (const i of r.items) {
            const cap = Math.floor((byId(i.exerciseId).durationSec * 1.5) / 5) * 5
            expect(i.durationSec).toBeLessThanOrEqual(cap)
          }
        }
      }
    }
  })
})

describe('generateRoutine, mix', () => {
  const typesOf = (durationMin: DurationMin, seed: number) =>
    new Set(
      generateRoutine(req('mix', durationMin), ctxOf({ seed })).items
        .map((i) => byId(i.exerciseId).type)
        .filter((t) => t !== 'breathing'),
    )
  for (const seed of Array.from({ length: 20 }, (_, i) => i + 1)) {
    it(`seed ${seed} : 3 types à 10 et 15 min, au moins 2 à 5 min`, () => {
      expect(typesOf(10, seed).size).toBe(3)
      expect(typesOf(15, seed).size).toBe(3)
      expect(typesOf(5, seed).size).toBeGreaterThanOrEqual(2)
    })
  }
})

describe('generateRoutine, côtés et retour au calme', () => {
  it('unilatéral : left puis right, même id', () => {
    const ctx = ctxOf({ catalog: SYNTH, endWithBreathing: false })
    const r = generateRoutine(req('balance', 5), ctx)
    expect(r.items[0]).toMatchObject({ exerciseId: 'stand', side: 'left' })
    expect(r.items[1]).toMatchObject({ exerciseId: 'stand', side: 'right' })
  })

  it('retour au calme : dernier élément de respiration, 60 s', () => {
    const r = generateRoutine(req('core', 10), ctxOf({ endWithBreathing: true }))
    const last = r.items[r.items.length - 1]
    expect(byId(last.exerciseId).type).toBe('breathing')
    expect(last.durationSec).toBe(CLOSING_BREATH_SEC)
    expect(r.items.filter((i) => byId(i.exerciseId).type === 'breathing')).toHaveLength(1)
    expect(r.totalSec).toBeGreaterThanOrEqual(600 - DURATION_TOLERANCE_SEC)
    expect(r.totalSec).toBeLessThanOrEqual(600 + DURATION_TOLERANCE_SEC)
  })

  it('sans retour au calme : aucune respiration', () => {
    const r = generateRoutine(req('core', 10), ctxOf({ endWithBreathing: false }))
    expect(r.items.some((i) => byId(i.exerciseId).type === 'breathing')).toBe(false)
  })

  it('pas de respiration éligible : pas de clôture, cible inchangée', () => {
    const ctx = ctxOf({ catalog: SYNTH.filter((e) => e.type !== 'breathing') })
    const r = generateRoutine(req('core', 5), ctx)
    expect(r.totalSec).toBeGreaterThanOrEqual(300 - DURATION_TOLERANCE_SEC)
    expect(r.totalSec).toBeLessThanOrEqual(300 + DURATION_TOLERANCE_SEC)
  })
})

describe('generateRoutine, variété', () => {
  it('reprend strictement moins d\'exercices de la séance précédente', () => {
    const base = ctxOf({ endWithBreathing: false })
    const first = generateRoutine(req('mobility', 10), base)
    const prev = [...new Set(first.items.map((i) => i.exerciseId))]
    const second = generateRoutine(req('mobility', 10), { ...base, lastSessionExerciseIds: prev })
    const reused = new Set(second.items.map((i) => i.exerciseId).filter((id) => prev.includes(id)))
    expect(reused.size).toBeLessThan(prev.length)
  })
})

describe('generateRoutine, cas limites', () => {
  it('tous les exercices du type évités : routine vide', () => {
    const avoided = CATALOG.filter((e) => e.type === 'balance').map((e) => e.id)
    const r = generateRoutine(req('balance', 10), ctxOf({ avoided }))
    expect(r.items).toEqual([])
    expect(r.totalSec).toBe(0)
  })

  it('un seul exercice disponible : ne boucle pas, reste plus court', () => {
    const ctx = ctxOf({ catalog: [ex('only', 'core', [])], endWithBreathing: false })
    const r = generateRoutine(req('core', 15), ctx)
    expect(r.items.length).toBeGreaterThan(0)
    expect(r.totalSec).toBeLessThan(900 - DURATION_TOLERANCE_SEC)
  })

  it('reprises : jamais deux fois de suite le même exercice', () => {
    const ctx = ctxOf({
      catalog: [ex('a', 'core', []), ex('b', 'core', [])],
      endWithBreathing: false,
    })
    const r = generateRoutine(req('core', 15), ctx)
    for (let i = 1; i < r.items.length; i++) {
      if (r.items[i].exerciseId === r.items[i - 1].exerciseId) {
        expect(r.items[i].side).toBe('right')
      }
    }
  })
})

describe('findReplacement, ambiance', () => {
  it('le remplaçant suit l’ambiance de la routine', () => {
    const ctx = ctxOf({ endWithBreathing: false })
    for (const ambiance of ['morning', 'evening'] as const) {
      const routine = generateRoutine(req('mobility', 10, 'hips', ambiance), ctx)
      const repl = findReplacement(routine.items[0], routine, ctx)!
      expect(repl[0].durationSec).toBe(ambianceHold(byId(repl[0].exerciseId), ambiance))
    }
  })
})

describe('findReplacement', () => {
  it('même type, zone commune, absent de la routine', () => {
    const ctx = ctxOf()
    const routine = generateRoutine(req('mobility', 10, 'hips'), ctx)
    const item = routine.items.find((i) => byId(i.exerciseId).zones.includes('hips'))!
    const replaced = byId(item.exerciseId)
    const repl = findReplacement(item, routine, ctx)!
    expect(repl).not.toBeNull()
    const e = byId(repl[0].exerciseId)
    expect(e.type).toBe(replaced.type)
    expect(e.id).not.toBe(replaced.id)
    expect(e.zones.some((z) => replaced.zones.includes(z))).toBe(true)
    expect(routine.items.map((i) => i.exerciseId)).not.toContain(e.id)
    if (e.unilateral) expect(repl.map((i) => i.side)).toEqual(['left', 'right'])
    expect(repl[0].durationSec).toBe(ambianceHold(e, routine.request.ambiance))
  })

  it('respecte les filtres stricts', () => {
    const ctx = ctxOf()
    const routine = generateRoutine(req('mobility', 10, 'hips'), ctx)
    const item = routine.items[0]
    const strict = ctxOf({ avoided: CATALOG.filter((e) => e.type === 'mobility').map((e) => e.id) })
    expect(findReplacement(item, routine, strict)).toBeNull()
  })

  it('renvoie null sans candidat', () => {
    const ctx = ctxOf({ catalog: SYNTH, endWithBreathing: false })
    const routine = generateRoutine(req('mobility', 5, 'wrists'), ctx)
    const item = { exerciseId: 'wrist-a', durationSec: 40 }
    expect(findReplacement(item, routine, ctx)).toBeNull()
  })

  it('exercice sans zone : même axe', () => {
    const ctx = ctxOf({ catalog: SYNTH, endWithBreathing: false })
    const routine = { request: req('core', 5), items: [{ exerciseId: 'plank', durationSec: 40 }], totalSec: 45 }
    const repl = findReplacement(routine.items[0], routine, ctx)!
    expect(['bird-dog', 'side-plank']).toContain(repl[0].exerciseId)
  })
})
