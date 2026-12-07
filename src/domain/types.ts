import type { FigureSpec } from '../figure/skeleton'

export type ExerciseType = 'mobility' | 'core' | 'balance' | 'breathing'
export type RoutineKind = ExerciseType | 'mix'
export type Zone = 'ankles' | 'hips' | 'legs' | 'back' | 'shoulders' | 'wrists' | 'neck'
export type Axis =
  | 'ankles'
  | 'hips'
  | 'legs'
  | 'back'
  | 'shoulders'
  | 'wrists'
  | 'core'
  | 'balance'
  | 'breathing'
export type Level = 1 | 2 | 3 | 4
export type Levels = Record<Axis, Level>
export type Equipment =
  | 'mat'
  | 'band'
  | 'stick'
  | 'foamRoller'
  | 'ball'
  | 'yogaBlock'
  | 'kettlebell'
  | 'pullupBar'
  | 'wall'
export type Ambiance = 'morning' | 'evening'
export type Side = 'left' | 'right'
export type DurationMin = 5 | 10 | 15
/** 0 = lundi */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6
export type Sport =
  | 'running'
  | 'trail'
  | 'crossfit'
  | 'cycling'
  | 'swimming'
  | 'climbing'
  | 'racket'
  | 'football'
  | 'skiing'
  | 'yoga'
  | 'other'

export interface Variant {
  text: string
  exerciseId?: string
}

export interface Exercise {
  id: string
  name: string
  type: ExerciseType
  zones: Zone[]
  level: Level
  equipment: Equipment[]
  unilateral: boolean
  durationSec: number
  ambiances: Ambiance[]
  cues: string[]
  mistakes: string[]
  easier?: Variant
  harder?: Variant
  figure: FigureSpec
}

export interface Profile {
  sports: Sport[]
  otherSport?: string
  equipment: Equipment[]
  goals: Axis[]
  voiceEnabled: boolean
  endWithBreathing: boolean
  createdAt: string
}

export interface PlanDay {
  weekday: Weekday
  kind: RoutineKind
  zone?: Zone
  durationMin: DurationMin
}

export interface WeeklyPlan {
  days: PlanDay[]
}

export interface TestAnswer {
  itemId: string
  choice?: Level
  seconds?: number
  secondsLeft?: number
  secondsRight?: number
}

export interface TestResult {
  id?: number
  /** ISO 8601 */
  date: string
  answers: TestAnswer[]
  levels: Levels
}

export interface RoutineRequest {
  kind: RoutineKind
  zone?: Zone
  durationMin: DurationMin
  ambiance: Ambiance
}

export interface RoutineItem {
  exerciseId: string
  side?: Side
  durationSec: number
}

export interface Routine {
  request: RoutineRequest
  items: RoutineItem[]
  totalSec: number
}

export interface SessionRecord {
  id?: number
  date: string
  kind: RoutineKind
  zone?: Zone
  elapsedSec: number
  exerciseIds: string[]
  complete: boolean
}
