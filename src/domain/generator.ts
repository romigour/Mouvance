import { AXES, NEIGHBORS, axisOfExercise } from './zones'
import { createRng } from './random'
import type {
  Ambiance,
  Axis,
  Equipment,
  Exercise,
  ExerciseType,
  Levels,
  Routine,
  RoutineItem,
  RoutineRequest,
  Zone,
} from './types'

export const TRANSITION_SEC = 5
export const DURATION_TOLERANCE_SEC = 30
export const MAX_HOLD_FACTOR = 1.5
export const CLOSING_BREATH_SEC = 60

/** Maintiens plus courts le matin, plus longs le soir (spec §10, préférence 3). */
export const AMBIANCE_HOLD_FACTOR: Record<Ambiance, number> = { morning: 0.85, evening: 1.15 }

const floor5 = (n: number) => Math.floor(n / 5) * 5
const round5 = (n: number) => Math.round(n / 5) * 5

/** Durée de maintien de départ : la durée du catalogue selon l'ambiance, par pas de 5 s, entre 5 s et le plafond. */
export function ambianceHold(ex: Exercise, ambiance: Ambiance): number {
  const cap = Math.max(5, floor5(MAX_HOLD_FACTOR * ex.durationSec))
  return Math.min(cap, Math.max(5, round5(ex.durationSec * AMBIANCE_HOLD_FACTOR[ambiance])))
}

export interface GeneratorContext {
  catalog: Exercise[]
  levels: Levels
  priorities: Axis[]
  equipment: Equipment[]
  avoided: string[]
  lastSessionExerciseIds: string[]
  endWithBreathing: boolean
  seed: number
}

/** Une transition avant chaque élément. */
export function routineDuration(items: RoutineItem[]): number {
  return items.reduce((sum, item) => sum + item.durationSec, 0) + TRANSITION_SEC * items.length
}

interface Scored {
  ex: Exercise
  score: number
  zoneScore: number
}

interface Block {
  ex: Exercise
  score: number
  /** Maintien de départ (selon l'ambiance), avant tout allongement. */
  baseSec: number
  durationSec: number
}

const MAX_REPEAT_PASSES = 20
const HOLD_FACTOR_STEP = 0.01

function isEligible(ex: Exercise, ctx: GeneratorContext): boolean {
  const owned = new Set<Equipment>([...ctx.equipment, 'mat'])
  return (
    ex.equipment.every((eq) => owned.has(eq)) &&
    !ctx.avoided.includes(ex.id) &&
    ex.level <= ctx.levels[axisOfExercise(ex)]
  )
}

function zoneScoreOf(ex: Exercise, zone: Zone | undefined): number {
  if (!zone) return 0
  if (ex.zones.includes(zone)) return 100
  const neighbors = NEIGHBORS[zone]
  return ex.zones.some((z) => neighbors.includes(z)) ? 40 : 0
}

/**
 * Score de chaque exercice éligible des types donnés. Un seul tirage par candidat,
 * dans l'ordre du catalogue, pour qu'une graine donnée produise toujours les mêmes scores.
 * Rend les candidats triés par score décroissant (ordre du catalogue à égalité).
 */
function scoreCandidates(
  types: ExerciseType[],
  zone: Zone | undefined,
  ambiance: RoutineRequest['ambiance'],
  ctx: GeneratorContext,
  rng: () => number,
): Scored[] {
  const scored: (Scored & { index: number })[] = []
  ctx.catalog.forEach((ex, index) => {
    if (!types.includes(ex.type) || !isEligible(ex, ctx)) return
    const axis = axisOfExercise(ex)
    const zoneScore = zoneScoreOf(ex, zone)
    let score = zoneScore
    score += 20 - 6 * (ctx.levels[axis] - ex.level)
    if (ex.ambiances.includes(ambiance)) score += 12
    if (ctx.lastSessionExerciseIds.includes(ex.id)) score -= 15
    if (!zone) {
      const rank = ctx.priorities.indexOf(axis)
      if (rank >= 0) score += 3 * (AXES.length - rank)
    }
    score += rng() * 10
    scored.push({ ex, score, zoneScore, index })
  })
  scored.sort((a, b) => b.score - a.score || a.index - b.index)
  return scored
}

function blockCost(block: Block): number {
  return (block.ex.unilateral ? 2 : 1) * (block.durationSec + TRANSITION_SEC)
}

function blocksTotal(blocks: Block[]): number {
  return blocks.reduce((sum, b) => sum + blockCost(b), 0)
}

function blockItems(block: Block): RoutineItem[] {
  if (block.ex.unilateral) {
    return [
      { exerciseId: block.ex.id, side: 'left', durationSec: block.durationSec },
      { exerciseId: block.ex.id, side: 'right', durationSec: block.durationSec },
    ]
  }
  return [{ exerciseId: block.ex.id, durationSec: block.durationSec }]
}

function toBlock(s: Scored, ambiance: Ambiance): Block {
  const baseSec = ambianceHold(s.ex, ambiance)
  return { ex: s.ex, score: s.score, baseSec, durationSec: baseSec }
}

/**
 * Étape 7 : allonge tous les maintiens d'un même facteur, chacun plafonné à
 * floor5(MAX_HOLD_FACTOR x durée du catalogue). Le facteur s'applique au maintien de départ :
 * il monte jusqu'à ce que tous les maintiens aient atteint leur plafond.
 */
function lengthenHolds(blocks: Block[], target: number): void {
  const lower = target - DURATION_TOLERANCE_SEC
  const upper = target + DURATION_TOLERANCE_SEC
  const caps = blocks.map((b) => floor5(b.ex.durationSec * MAX_HOLD_FACTOR))
  const apply = (percent: number) =>
    blocks.forEach((b, i) => {
      b.durationSec = Math.max(b.baseSec, Math.min(round5((b.baseSec * percent) / 100), caps[i]))
    })

  // facteur en centièmes entiers : pas de dérive de virgule flottante
  const maxPercent = Math.ceil(Math.max(...blocks.map((b, i) => (caps[i] / b.baseSec) * 100)))
  const stepPercent = Math.round(HOLD_FACTOR_STEP * 100)

  let bestPercent = 0
  let bestTotal = -1
  for (let percent = 100 + stepPercent; percent <= maxPercent + stepPercent; percent += stepPercent) {
    const p = Math.min(percent, maxPercent)
    apply(p)
    const total = blocksTotal(blocks)
    if (total <= upper && total > bestTotal) {
      bestTotal = total
      bestPercent = p
    }
    if (total >= lower || p === maxPercent) break
  }
  if (bestPercent > 0) apply(bestPercent)
  else blocks.forEach((b) => (b.durationSec = b.baseSec))
}

export function generateRoutine(req: RoutineRequest, ctx: GeneratorContext): Routine {
  const rng = createRng(ctx.seed)
  const empty: Routine = { request: req, items: [], totalSec: 0 }
  const types: ExerciseType[] =
    req.kind === 'mix' ? ['mobility', 'core', 'balance'] : [req.kind as ExerciseType]
  const zone = req.kind === 'breathing' ? undefined : req.zone
  const wantsClosing = ctx.endWithBreathing && req.kind !== 'breathing'

  const scored = scoreCandidates(
    wantsClosing ? [...types, 'breathing'] : types,
    zone,
    req.ambiance,
    ctx,
    rng,
  )
  const candidates = scored.filter((s) => types.includes(s.ex.type))
  const closing = wantsClosing ? scored.find((s) => s.ex.type === 'breathing') : undefined
  if (candidates.length === 0) return empty

  const full = req.durationMin * 60
  const target = closing ? full - (CLOSING_BREATH_SEC + TRANSITION_SEC) : full
  const lower = target - DURATION_TOLERANCE_SEC
  const upper = target + DURATION_TOLERANCE_SEC

  const inCircle = (s: Scored) => !zone || s.zoneScore > 0
  const blocks: Block[] = []
  const chosen = new Set<string>()

  // Étape 6 : remplissage glouton dans le cercle de la zone. Pour un mix, tour à tour
  // sur chaque type (le meilleur candidat restant de chacun, les types classés par ce score).
  const circle = candidates.filter(inCircle)
  const queues: Scored[][] =
    req.kind === 'mix'
      ? types.map((t) => circle.filter((s) => s.ex.type === t))
      : [circle]
  while (queues.some((q) => q.length > 0) && blocksTotal(blocks) < lower) {
    const round = queues.filter((q) => q.length > 0).sort((a, b) => b[0].score - a[0].score)
    for (const q of round) {
      if (blocksTotal(blocks) >= lower) break
      const s = q.shift()!
      const block = toBlock(s, req.ambiance)
      if (blocksTotal(blocks) + blockCost(block) <= upper) {
        blocks.push(block)
        chosen.add(s.ex.id)
      }
    }
  }

  // Étape 7 : allonger les maintiens.
  if (blocks.length > 0 && blocksTotal(blocks) < lower) lengthenHolds(blocks, target)

  // Étape 8 : candidats hors du cercle de la zone.
  for (const s of candidates) {
    if (blocksTotal(blocks) >= lower) break
    if (chosen.has(s.ex.id) || inCircle(s)) continue
    const block = toBlock(s, req.ambiance)
    if (blocksTotal(blocks) + blockCost(block) <= upper) {
      blocks.push(block)
      chosen.add(s.ex.id)
    }
  }

  // L'étape 8 élargit les zones ; l'ordre de la spec §10 est élargir, allonger, reprendre :
  // on allonge donc de nouveau les maintiens (depuis les durées par défaut), ce qui limite les reprises.
  if (blocksTotal(blocks) < lower) lengthenHolds(blocks, target)

  // Étape 9 : reprendre des exercices déjà choisis, jamais deux fois de suite le même.
  // Une reprise peut s'insérer n'importe où où ses deux voisins sont d'autres exercices :
  // la limiter à la fin de la liste interdisait de reprendre le dernier exercice choisi.
  const originals = [...blocks].sort((a, b) => b.score - a.score)
  const insertionIndex = (id: string): number => {
    for (let i = blocks.length; i >= 0; i--) {
      if (blocks[i - 1]?.ex.id !== id && blocks[i]?.ex.id !== id) return i
    }
    return -1
  }
  for (let pass = 0; pass < MAX_REPEAT_PASSES && blocks.length > 0; pass++) {
    let added = false
    for (const b of originals) {
      if (blocksTotal(blocks) >= lower) break
      const at = insertionIndex(b.ex.id)
      if (at < 0) continue
      const total = blocksTotal(blocks)
      // la reprise garde le maintien de l'original, raccourci au besoin (jamais sous la durée
      // du catalogue ni sous le maintien de départ) pour tenir dans la fenêtre.
      const floorSec = Math.min(b.baseSec, b.ex.durationSec)
      for (let d = b.durationSec; d >= floorSec; d -= 5) {
        const copy = { ...b, durationSec: d }
        if (total + blockCost(copy) <= upper) {
          blocks.splice(at, 0, copy)
          added = true
          break
        }
      }
    }
    if (!added || blocksTotal(blocks) >= lower) break
  }

  const items = blocks.flatMap(blockItems)
  if (closing) items.push({ exerciseId: closing.ex.id, durationSec: CLOSING_BREATH_SEC })
  return { request: req, items, totalSec: routineDuration(items) }
}

export function findReplacement(
  item: RoutineItem,
  routine: Routine,
  ctx: GeneratorContext,
): RoutineItem[] | null {
  const replaced = ctx.catalog.find((e) => e.id === item.exerciseId)
  if (!replaced) return null
  const req = routine.request
  const zone = req.kind === 'breathing' ? undefined : req.zone
  const rng = createRng(ctx.seed)
  const inRoutine = new Set(routine.items.map((i) => i.exerciseId))
  const replacedAxis = axisOfExercise(replaced)

  const scored = scoreCandidates([replaced.type], zone, req.ambiance, ctx, rng)
  const best = scored.find(
    (s) =>
      s.ex.id !== replaced.id &&
      !inRoutine.has(s.ex.id) &&
      (replaced.zones.length > 0
        ? s.ex.zones.some((z) => replaced.zones.includes(z))
        : axisOfExercise(s.ex) === replacedAxis),
  )
  return best ? blockItems(toBlock(best, req.ambiance)) : null
}
