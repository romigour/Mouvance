import type { Exercise } from '../../domain/types'
import { pose, type PoseAngles } from '../../figure/skeleton'

// Allongé sur le dos, genoux pliés, pieds à plat : tête à gauche. hipY explicite pour que la tête reste au-dessus du sol.
const SUPINE: PoseAngles = {
  hipX: 85, hipY: 176, torso: 183, upperArmNear: 5, forearmNear: 0, upperArmFar: 8, forearmFar: 0,
  thighNear: -60, shinNear: 60, footNear: 0, thighFar: -62, shinFar: 58, footFar: 0,
}

// Respiration ventrale : coude levé (-55°), avant-bras redescendu (35°), main sur le ventre ; à l’inspiration le buste se relève de 4° et la tête de 9°.
const BELLY: PoseAngles = { ...SUPINE, upperArmNear: -55, forearmNear: 35 }
const belly1 = pose(BELLY)
const belly2 = pose({ ...BELLY, torso: 187, head: 192 })

// Assis en tailleur, dos vertical, mains posées sur les cuisses ; à l’inspiration le buste s’incline de 4° vers l’arrière et la tête de 8°.
const SEATED: PoseAngles = {
  hipX: 90, torso: -90, upperArmNear: 70, forearmNear: 30, upperArmFar: 72, forearmFar: 32,
  thighNear: 8, shinNear: 172, footNear: 0, thighFar: 12, shinFar: 168, footFar: 0,
}
const SEATED_IN: PoseAngles = { ...SEATED, torso: -94, head: -98 }

// Expiration longue : buste penché de 4° vers l’avant et tête baissée à l’expiration, puis redressé et incliné de 4° vers l’arrière à l’inspiration.
const long1 = pose({ ...SEATED, torso: -86, head: -80 })
const long2 = pose(SEATED_IN)

// Crocodile : allongé sur le ventre, avant-bras repliés sous le front ; à l’inspiration le buste se soulève de 6° et la tête de 10°.
const CROC: PoseAngles = {
  hipX: 108, hipY: 173, torso: -1, upperArmNear: 5, forearmNear: 175, upperArmFar: 7, forearmFar: 173,
  thighNear: 177, shinNear: 177, footNear: 180, thighFar: 178, shinFar: 178, footFar: 180,
}
const croc1 = pose(CROC)
const croc2 = pose({ ...CROC, torso: -7, head: -10 })

// Cohérence cardiaque : assis, mains sur les cuisses ; à l’inspiration le buste s’incline de 4° vers l’arrière, comme pour la respiration longue.
const coh1 = pose(SEATED)
const coh2 = pose(SEATED_IN)

// Respiration carrée : assis, mains sur les cuisses ; à l’inspiration le buste s’incline de 5° vers l’arrière et la tête de 10°, puis la position est tenue.
const box1 = pose(SEATED)
const box2 = pose({ ...SEATED_IN, torso: -95, head: -100 })

// Respiration costale : coudes pliés à 90° contre les côtes, avant-bras vers l’avant ; à l’inspiration les bras reculent de 10° et le buste s’incline de 4° vers l’arrière.
const RIBS: PoseAngles = { ...SEATED, upperArmNear: 85, forearmNear: -15, upperArmFar: 87, forearmFar: -13 }
const rib1 = pose(RIBS)
const rib2 = pose({ ...RIBS, torso: -94, head: -98, upperArmNear: 95, upperArmFar: 97 })

// Respiration dynamisante : mains près du ventre (bras 75°, avant-bras 10°) ; à l’inspiration les bras se lèvent vers l’avant et le haut (-45° / -70°), buste incliné de 4° vers l’arrière.
const ENERGY: PoseAngles = { ...SEATED, upperArmNear: 75, forearmNear: 10, upperArmFar: 77, forearmFar: 12 }
const energy1 = pose(ENERGY)
const energy2 = pose({ ...SEATED_IN, upperArmNear: -45, forearmNear: -70, upperArmFar: -48, forearmFar: -72 })

export const BREATHING: Exercise[] = [
  {
    id: 'belly-breathing',
    name: 'Respiration ventrale',
    type: 'breathing',
    zones: [],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 60,
    ambiances: ['evening'],
    cues: ['Une main sur le ventre', 'Inspire 4 s par le nez', 'Expire 6 s, ventre qui descend'],
    mistakes: ['Lever les épaules à l’inspiration', 'Forcer le souffle'],
    easier: { text: 'Respire librement sans compter' },
    harder: { text: 'Passe à la respiration costale', exerciseId: 'rib-breathing' },
    figure: { view: 'side', keyframes: [belly1, belly2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'long-exhale',
    name: 'Expiration longue (4 s / 8 s)',
    type: 'breathing',
    zones: [],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 60,
    ambiances: ['evening'],
    cues: ['Inspire 4 s par le nez', 'Expire 8 s, lèvres pincées', 'Épaules lourdes et relâchées'],
    mistakes: ['Vider les poumons d’un coup', 'Crisper la mâchoire'],
    easier: { text: 'Expire sur 6 s au lieu de 8 s' },
    harder: { text: 'Passe à la respiration carrée', exerciseId: 'box-breathing' },
    figure: { view: 'side', keyframes: [long1, long2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'crocodile-breathing',
    name: 'Respiration du crocodile',
    type: 'breathing',
    zones: [],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 60,
    ambiances: ['evening'],
    cues: ['Front posé sur les mains', 'Inspire 4 s vers le ventre', 'Expire 6 s, ventre relâché'],
    mistakes: ['Lever la poitrine', 'Retenir son souffle'],
    easier: { text: 'Passe à la respiration ventrale', exerciseId: 'belly-breathing' },
    harder: { text: 'Allonge l’expiration à 8 s' },
    figure: { view: 'side', keyframes: [croc1, croc2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'coherence',
    name: 'Cohérence cardiaque (5 s / 5 s)',
    type: 'breathing',
    zones: [],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 90,
    ambiances: ['morning', 'evening'],
    cues: ['Inspire 5 s par le nez', 'Expire 5 s sans pause', 'Souffle fluide, sans à-coups'],
    mistakes: ['Marquer une pause entre les souffles', 'Souffler trop fort'],
    easier: { text: 'Inspire 4 s, expire 4 s' },
    harder: { text: 'Passe à la respiration carrée', exerciseId: 'box-breathing' },
    figure: { view: 'side', keyframes: [coh1, coh2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'box-breathing',
    name: 'Respiration carrée (4-4-4-4)',
    type: 'breathing',
    zones: [],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 60,
    ambiances: ['morning', 'evening'],
    cues: ['Inspire 4 s, poumons pleins', 'Garde l’air 4 s, épaules basses', 'Expire 4 s, puis poumons vides 4 s'],
    mistakes: ['Forcer la pause si ça gêne', 'Accélérer le rythme'],
    easier: { text: 'Reviens à la cohérence cardiaque', exerciseId: 'coherence' },
    harder: { text: 'Allonge chaque temps à 5 s' },
    figure: { view: 'side', keyframes: [box1, box2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'rib-breathing',
    name: 'Respiration costale',
    type: 'breathing',
    zones: [],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 60,
    ambiances: ['morning'],
    cues: ['Mains sur les côtes', 'Inspire 4 s, côtes qui s’écartent', 'Expire 6 s, côtes qui se ferment'],
    mistakes: ['Gonfler le ventre plutôt que les côtes', 'Creuser le bas du dos'],
    easier: { text: 'Reviens à la respiration ventrale', exerciseId: 'belly-breathing' },
    harder: { text: 'Ajoute une pause de 2 s en haut' },
    figure: { view: 'side', keyframes: [rib1, rib2], targets: [{ bone: 'torso' }] },
  },
  {
    id: 'energizing-breath',
    name: 'Respiration dynamisante',
    type: 'breathing',
    zones: [],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['morning'],
    cues: ['Inspire 2 s, bras qui montent', 'Expire 2 s, bras qui descendent', 'Arrête si la tête tourne'],
    mistakes: ['Forcer le souffle', 'Continuer malgré un vertige'],
    easier: { text: 'Respire plus doucement, sans forcer' },
    harder: { text: 'Prolonge la série de 15 s' },
    figure: { view: 'side', keyframes: [energy1, energy2], targets: [{ bone: 'torso' }] },
  },
]
