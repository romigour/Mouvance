import { TEST_PROTOCOL, type TestItem } from '../catalog/testProtocol'
import { AXES, SPORT_WEIGHTS } from './zones'
import type { Axis, Level, Levels, Profile, TestAnswer } from './types'

export const PRIORITY_COUNT = 2

export function levelFromSeconds(seconds: number, thresholds: [number, number, number]): Level {
  const s = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  if (s >= thresholds[2]) return 4
  if (s >= thresholds[1]) return 3
  if (s >= thresholds[0]) return 2
  return 1
}

function itemLevel(item: TestItem, answer: TestAnswer | undefined): Level {
  const missing = new Error(`MISSING_ANSWER:${item.id}`)
  if (!answer) throw missing
  if (item.kind === 'choice') {
    if (answer.choice === undefined) throw missing
    return answer.choice
  }
  if (item.bilateral) {
    const sides = [answer.secondsLeft, answer.secondsRight].filter((s): s is number => s !== undefined)
    return levelFromSeconds(sides.length > 0 ? Math.min(...sides) : 0, item.thresholdsSec)
  }
  if (answer.seconds === undefined) throw missing
  return levelFromSeconds(answer.seconds, item.thresholdsSec)
}

export function computeLevels(answers: TestAnswer[], protocol: TestItem[] = TEST_PROTOCOL): Levels {
  const byItem = new Map(answers.map((a) => [a.itemId, a]))
  const perAxis = new Map<Axis, Level[]>()
  for (const item of protocol) {
    const level = itemLevel(item, byItem.get(item.id))
    for (const axis of item.axes) perAxis.set(axis, [...(perAxis.get(axis) ?? []), level])
  }
  const levels = {} as Levels
  for (const axis of AXES) {
    const list = perAxis.get(axis)
    if (!list || list.length === 0) throw new Error(`NO_ITEM_FOR_AXIS:${axis}`)
    levels[axis] = Math.floor(list.reduce((a, b) => a + b, 0) / list.length) as Level
  }
  return levels
}

export function computePriorities(levels: Levels, profile: Pick<Profile, 'sports' | 'goals'>): Axis[] {
  const score = (axis: Axis): number => {
    const sportWeight = profile.sports.reduce((sum, s) => sum + (SPORT_WEIGHTS[s][axis] ?? 0), 0)
    return (4 - levels[axis]) * 3 + Math.min(3, sportWeight) + (profile.goals.includes(axis) ? 2 : 0)
  }
  return AXES.map((axis, index) => ({ axis, index, score: score(axis) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((x) => x.axis)
}
