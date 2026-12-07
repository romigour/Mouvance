import { TRANSITION_SEC } from '../domain/generator'
import type { Routine, RoutineItem, Side } from '../domain/types'

export type SessionPhase = 'transition' | 'exercise' | 'finished'

export interface SessionState {
  items: RoutineItem[]
  index: number
  phase: SessionPhase
  remainingSec: number
  paused: boolean
  elapsedSec: number
  doneIds: string[]
}

export type SessionEvent =
  | { type: 'tick' }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'skip' }
  | { type: 'replace'; items: RoutineItem[] }

export type Announcement =
  | { kind: 'next'; exerciseId: string; side?: Side }
  | { kind: 'switchSide'; side: Side }
  | { kind: 'countdown'; n: 3 | 2 | 1 }
  | { kind: 'go' }
  | { kind: 'finished' }

export function startSession(routine: Routine): SessionState {
  return {
    items: routine.items,
    index: 0,
    phase: routine.items.length === 0 ? 'finished' : 'transition',
    remainingSec: routine.items.length === 0 ? 0 : TRANSITION_SEC,
    paused: false,
    elapsedSec: 0,
    doneIds: [],
  }
}

/** Moves to the transition before `index`, or to `finished` past the last item. */
function goTo(s: SessionState, index: number): SessionState {
  if (index >= s.items.length) return { ...s, index, phase: 'finished', remainingSec: 0 }
  return { ...s, index, phase: 'transition', remainingSec: TRANSITION_SEC }
}

function tick(s: SessionState): SessionState {
  if (s.paused) return s
  const remainingSec = s.remainingSec - 1
  const elapsedSec = s.elapsedSec + 1
  if (remainingSec > 0) return { ...s, remainingSec, elapsedSec }
  if (s.phase === 'transition') {
    return { ...s, phase: 'exercise', remainingSec: s.items[s.index].durationSec, elapsedSec }
  }
  const id = s.items[s.index].exerciseId
  const doneIds = s.doneIds.includes(id) ? s.doneIds : [...s.doneIds, id]
  return goTo({ ...s, doneIds, elapsedSec }, s.index + 1)
}

function replace(s: SessionState, items: RoutineItem[]): SessionState {
  if (items.length === 0) return goTo(s, s.index + 1)
  const id = s.items[s.index].exerciseId
  let end = s.index + 1
  while (end < s.items.length && s.items[end].exerciseId === id) end++
  const merged = [...s.items.slice(0, s.index), ...items, ...s.items.slice(end)]
  return { ...s, items: merged, phase: 'transition', remainingSec: TRANSITION_SEC }
}

export function sessionReducer(s: SessionState, e: SessionEvent): SessionState {
  if (s.phase === 'finished') return s
  switch (e.type) {
    case 'tick':
      return tick(s)
    case 'pause':
      return { ...s, paused: true }
    case 'resume':
      return { ...s, paused: false }
    case 'skip':
      return goTo(s, s.index + 1)
    case 'replace':
      return replace(s, e.items)
  }
}

function enteringTransition(prev: SessionState, next: SessionState): boolean {
  if (next.phase !== 'transition') return false
  if (prev.phase !== 'transition' || prev.index !== next.index) return true
  const a = prev.items[prev.index]
  const b = next.items[next.index]
  return a?.exerciseId !== b?.exerciseId || a?.side !== b?.side
}

function nextAnnouncement(s: SessionState): Announcement {
  const item = s.items[s.index]
  const previous = s.items[s.index - 1]
  if (previous && item.side && previous.exerciseId === item.exerciseId && previous.side !== item.side) {
    return { kind: 'switchSide', side: item.side }
  }
  return item.side
    ? { kind: 'next', exerciseId: item.exerciseId, side: item.side }
    : { kind: 'next', exerciseId: item.exerciseId }
}

export function announcementsFor(prev: SessionState, next: SessionState): Announcement[] {
  const out: Announcement[] = []
  if (enteringTransition(prev, next)) out.push(nextAnnouncement(next))
  if (
    next.phase === 'transition' &&
    (next.remainingSec === 3 || next.remainingSec === 2 || next.remainingSec === 1) &&
    next.remainingSec !== prev.remainingSec
  ) {
    out.push({ kind: 'countdown', n: next.remainingSec })
  }
  if (next.phase === 'exercise' && prev.phase !== 'exercise') out.push({ kind: 'go' })
  if (next.phase === 'finished' && prev.phase !== 'finished') out.push({ kind: 'finished' })
  return out
}

/** Announcement of the first exercise, made when the session starts. */
export function initialAnnouncements(s: SessionState): Announcement[] {
  if (s.phase === 'finished' || s.items.length === 0) return []
  return [nextAnnouncement({ ...s, index: 0 })]
}
