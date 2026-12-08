import type { Exercise } from '../../domain/types'
import { pose, type PoseAngles } from '../../figure/skeleton'

// Allongé sur le dos : tête à gauche, pieds à droite. hipY explicite pour que la tête reste au-dessus du sol.
const LYING = { hipX: 85, hipY: 176, torso: 183 }

// Dead bug : bras vers le plafond, genoux à 90° au-dessus des hanches ; puis un bras s’étire derrière la tête, la jambe opposée s’allonge.
const BUG = {
  ...LYING, upperArmNear: -90, forearmNear: -90, upperArmFar: -90, forearmFar: -90,
  thighNear: -90, shinNear: 0, footNear: -20, thighFar: -90, shinFar: 0, footFar: -20,
}
const bug1 = pose(BUG)
const bug2 = pose({ ...BUG, upperArmFar: 172, forearmFar: 180, thighNear: -15, shinNear: -10, footNear: -75 })

// Planche latérale sur les genoux (vue de face, corps dans le plan) : hanches posées, puis hanches levées, bras libre vers le plafond.
const SIDE_KNEES: PoseAngles = {
  hipX: 60, torso: -26, upperArmNear: 90, forearmNear: 0, upperArmFar: 110, forearmFar: 60,
  thighNear: 170, shinNear: 180, footNear: 180, thighFar: 172, shinFar: 180, footFar: 180,
}
const sideKnees1 = pose(SIDE_KNEES)
const sideKnees2 = pose({
  ...SIDE_KNEES, torso: -14, upperArmFar: -90, forearmFar: -90, thighNear: 160, thighFar: 162,
})

// À quatre pattes, dos plat : puis le bras et la jambe opposés s’allongent dans l’axe du corps.
const FOURS = {
  hipX: 72, torso: -10, upperArmNear: 90, forearmNear: 90, upperArmFar: 92, forearmFar: 90,
  thighNear: 90, shinNear: 180, footNear: 160, thighFar: 92, shinFar: 180, footFar: 155,
}
const bird1 = pose(FOURS)
const bird2 = pose({
  ...FOURS, upperArmFar: -12, forearmFar: -12, thighNear: 172, shinNear: 172, footNear: 110,
})

// Pont fessier : pieds à plat, genoux pliés ; puis les hanches se lèvent, épaules au sol, corps aligné.
const SUPINE_KNEES = {
  ...LYING, upperArmNear: 5, forearmNear: 0, upperArmFar: 8, forearmFar: 0,
  thighNear: -60, shinNear: 60, footNear: 0, thighFar: -62, shinFar: 58, footFar: 0,
}
const BRIDGE_UP = {
  hipX: 90, hipY: 150, torso: 151, head: 180, upperArmNear: 10, forearmNear: 0, upperArmFar: 12, forearmFar: 0,
  thighNear: -20, shinNear: 94, footNear: 0, thighFar: -22, shinFar: 92, footFar: 0,
}
const bridge1 = pose(SUPINE_KNEES)
const bridge2 = pose(BRIDGE_UP)

// Planche (vue de côté) : mains ou avant-bras sous les épaules, corps en ligne, sur la pointe des pieds.
const PLANK_LEGS = { thighNear: 163, shinNear: 163, footNear: 70, thighFar: 165, shinFar: 165, footFar: 72 }
const FOREARM_PLANK: PoseAngles = {
  hipX: 70, torso: -9, upperArmNear: 90, forearmNear: 0, upperArmFar: 90, forearmFar: 0, ...PLANK_LEGS,
  thighNear: 174, shinNear: 174, thighFar: 175, shinFar: 175,
}
const forearm1 = pose({
  ...FOREARM_PLANK, torso: -19, thighNear: 165, shinNear: 180, footNear: 180, thighFar: 167, shinFar: 180, footFar: 180,
})
const forearm2 = pose(FOREARM_PLANK)

// Planche latérale (vue de face) : sur l’avant-bras, jambes tendues empilées.
const SIDE_PLANK: PoseAngles = {
  hipX: 60, torso: -20, upperArmNear: 90, forearmNear: 0, upperArmFar: 100, forearmFar: 50,
  thighNear: 172, shinNear: 172, footNear: 180, thighFar: 172, shinFar: 172, footFar: 180,
}
const sidePlank1 = pose(SIDE_PLANK)
const SIDE_PLANK_UP: PoseAngles = {
  ...SIDE_PLANK, torso: -11, upperArmFar: -90, forearmFar: -90,
  thighNear: 168, shinNear: 168, thighFar: 168, shinFar: 168,
}
const sidePlank2 = pose(SIDE_PLANK_UP)
const sideLift = pose({ ...SIDE_PLANK_UP, thighFar: 200, shinFar: 200, footFar: 190 })

// Position de l’ours : à quatre pattes, puis les genoux décollent du sol.
const bear1 = pose(FOURS)
const bear2 = pose({
  ...FOURS, hipX: 76, torso: 9, thighNear: 90, shinNear: 175, footNear: 75, thighFar: 92, shinFar: 175, footFar: 75,
})

// Superman : allongé sur le ventre, tête à droite ; puis bras, poitrine et jambes se lèvent.
const PRONE = { hipX: 55, hipY: 173 }
const super1 = pose({
  ...PRONE, torso: -1, upperArmNear: 5, forearmNear: 5, upperArmFar: 7, forearmFar: 5,
  thighNear: 177, shinNear: 177, footNear: 180, thighFar: 178, shinFar: 178, footFar: 180,
})
const super2 = pose({
  ...PRONE, torso: -18, head: -28, upperArmNear: -25, forearmNear: -25, upperArmFar: -27, forearmFar: -27,
  thighNear: 195, shinNear: 195, footNear: 200, thighFar: 193, shinFar: 193, footFar: 200,
})

// Ventre rentré : debout, mains sur le ventre ; puis le ventre se creuse, le buste se grandit.
const VACUUM: PoseAngles = {
  hipX: 100, torso: -84, upperArmNear: 100, forearmNear: 40, upperArmFar: 102, forearmFar: 42,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
}
const vacuum1 = pose(VACUUM)
const vacuum2 = pose({ ...VACUUM, torso: -93 })

// Pont sur une jambe : la jambe libre se lève, puis les hanches montent sur l’autre pied.
const single1 = pose({ ...SUPINE_KNEES, thighFar: -55, shinFar: -55, footFar: -70 })
const single2 = pose({ ...BRIDGE_UP, thighFar: -29, shinFar: -29, footFar: -75 })

// Hollow : à plat, bras au-dessus de la tête ; puis épaules et jambes décollent, bas du dos plaqué.
const HOLLOW_FLAT = {
  ...LYING, upperArmNear: 175, forearmNear: 180, upperArmFar: 172, forearmFar: 180,
  thighNear: 0, shinNear: 0, footNear: -80, thighFar: 0, shinFar: 0, footFar: -80,
}
const hollow1 = pose(HOLLOW_FLAT)
const hollow2 = pose({
  ...HOLLOW_FLAT, torso: 195, head: 188, upperArmNear: -165, forearmNear: -165, upperArmFar: -163, forearmFar: -163,
  thighNear: -12, shinNear: -12, footNear: -30, thighFar: -12, shinFar: -12, footFar: -30,
})

// Planche, touches d’épaule : mains sous les épaules ; puis une main revient toucher l’épaule.
const HIGH_PLANK: PoseAngles = {
  hipX: 70, torso: -17, upperArmNear: 90, forearmNear: 90, upperArmFar: 90, forearmFar: 90, ...PLANK_LEGS,
}
const taps1 = pose(HIGH_PLANK)
const taps2 = pose({ ...HIGH_PLANK, upperArmFar: 30, forearmFar: 200 })

export const CORE: Exercise[] = [
  {
    id: 'dead-bug',
    name: 'Dead bug',
    type: 'core',
    zones: [],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Bas du dos plaqué au sol', 'Étends bras et jambe opposés', 'Nuque longue et relâchée'],
    mistakes: ['Creuser le bas du dos', 'Crisper la nuque'],
    easier: { text: 'Garde les talons au sol' },
    harder: { text: 'Tiens la position hollow', exerciseId: 'hollow-hold' },
    figure: {
      view: 'side',
      keyframes: [bug1, bug2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'side-plank-knees',
    name: 'Planche latérale sur les genoux',
    type: 'core',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 25,
    ambiances: ['morning', 'evening'],
    cues: ['Coude sous l’épaule', 'Genoux pliés, au sol', 'Hanches levées, corps aligné'],
    mistakes: ['Laisser tomber les hanches', 'Rouler les épaules en avant'],
    easier: { text: 'Pose la main libre au sol' },
    harder: { text: 'Allonge les jambes', exerciseId: 'side-plank' },
    figure: {
      view: 'front',
      keyframes: [sideKnees1, sideKnees2],
      targets: [{ bone: 'torso' }, { bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'bird-dog',
    name: 'Bird-dog',
    type: 'core',
    zones: ['back'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Mains sous les épaules', 'Allonge bras et jambe opposés', 'Bassin bien horizontal'],
    mistakes: ['Creuser le bas du dos', 'Pivoter les hanches'],
    easier: { text: 'Allonge seulement la jambe' },
    harder: { text: 'Rapproche coude et genou sous toi' },
    figure: {
      view: 'side',
      keyframes: [bird1, bird2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'glute-bridge',
    name: 'Pont fessier',
    type: 'core',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning', 'evening'],
    cues: ['Pieds à plat, genoux pliés', 'Pousse les talons, lève les hanches', 'Corps aligné épaules-genoux'],
    mistakes: ['Creuser le bas du dos', 'Décoller les talons'],
    easier: { text: 'Lève les hanches moins haut' },
    harder: { text: 'Lève une jambe', exerciseId: 'single-leg-bridge' },
    figure: {
      view: 'side',
      keyframes: [bridge1, bridge2],
      targets: [{ bone: 'torso' }, { bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'forearm-plank',
    name: 'Planche sur les avant-bras',
    type: 'core',
    zones: ['shoulders'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Coudes sous les épaules', 'Corps aligné, ventre serré', 'Fesses dans l’axe du dos'],
    mistakes: ['Laisser tomber les hanches', 'Monter les fesses'],
    easier: { text: 'Pose les genoux au sol' },
    harder: { text: 'Touche l’épaule, mains tendues', exerciseId: 'plank-shoulder-taps' },
    figure: {
      view: 'side',
      keyframes: [forearm1, forearm2],
      targets: [{ bone: 'torso' }, { bone: 'upperArmNear' }],
    },
  },
  {
    id: 'side-plank',
    name: 'Planche latérale',
    type: 'core',
    zones: ['hips'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 25,
    ambiances: ['morning'],
    cues: ['Coude sous l’épaule', 'Hanches hautes, corps en ligne', 'Bras libre vers le plafond'],
    mistakes: ['Laisser tomber les hanches', 'Basculer le buste vers l’avant'],
    easier: { text: 'Plie les genoux', exerciseId: 'side-plank-knees' },
    harder: { text: 'Lève la jambe du dessus', exerciseId: 'side-plank-leg-lift' },
    figure: {
      view: 'front',
      keyframes: [sidePlank1, sidePlank2],
      targets: [{ bone: 'torso' }, { bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'bear-hold',
    name: 'Position de l’ours',
    type: 'core',
    zones: ['shoulders', 'wrists'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Mains sous les épaules', 'Genoux à deux doigts du sol', 'Dos plat, ventre serré'],
    mistakes: ['Monter les fesses', 'Arrondir le dos'],
    easier: { text: 'Garde les genoux au sol' },
    harder: { text: 'Lève une main 3 s, puis change' },
    figure: {
      view: 'side',
      keyframes: [bear1, bear2],
      targets: [{ bone: 'torso' }, { bone: 'upperArmNear' }, { bone: 'forearmNear', from: 0.5, to: 1 }],
    },
  },
  {
    id: 'superman-hold',
    name: 'Superman tenu',
    type: 'core',
    zones: ['back'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Allongé sur le ventre', 'Lève bras, poitrine et jambes', 'Regard au sol, nuque longue'],
    mistakes: ['Relever la tête', 'Creuser le bas du dos'],
    easier: { text: 'Lève seulement les bras' },
    harder: { text: 'Ajoute de petits battements' },
    figure: {
      view: 'side',
      keyframes: [super1, super2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'belly-vacuum',
    name: 'Ventre rentré (vacuum)',
    type: 'core',
    zones: [],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Souffle tout l’air par la bouche', 'Rentre le ventre vers le dos', 'Poitrine et épaules immobiles'],
    mistakes: ['Hausser les épaules', 'Pencher le buste en avant'],
    easier: { text: 'Fais-le à quatre pattes' },
    harder: { text: 'Tiens le ventre rentré plus longtemps' },
    figure: {
      view: 'side',
      keyframes: [vacuum1, vacuum2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'single-leg-bridge',
    name: 'Pont sur une jambe',
    type: 'core',
    zones: ['hips'],
    level: 3,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Une jambe tendue en l’air', 'Lève les hanches sans pivoter', 'Bassin bien à plat'],
    mistakes: ['Laisser tomber le bassin', 'Creuser le bas du dos'],
    easier: { text: 'Garde les deux pieds au sol', exerciseId: 'glute-bridge' },
    harder: { text: 'Marque 2 s en haut sans bouger' },
    figure: {
      view: 'side',
      keyframes: [single1, single2],
      targets: [{ bone: 'torso' }, { bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'hollow-hold',
    name: 'Hollow tenu',
    type: 'core',
    zones: [],
    level: 3,
    equipment: [],
    unilateral: false,
    durationSec: 25,
    ambiances: ['morning'],
    cues: ['Bas du dos collé au sol', 'Bras et jambes tendus, décollés du sol', 'Nuque longue et relâchée'],
    mistakes: ['Creuser le bas du dos', 'Tirer sur la nuque'],
    easier: { text: 'Passe au dead bug, bras vers le plafond', exerciseId: 'dead-bug' },
    harder: { text: 'Abaisse les jambes, dos toujours collé' },
    figure: {
      view: 'side',
      keyframes: [hollow1, hollow2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'plank-shoulder-taps',
    name: 'Planche, touches d’épaule',
    type: 'core',
    zones: ['shoulders'],
    level: 3,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Mains sous les épaules', 'Touche l’épaule, bassin immobile', 'Pousse le sol, nuque dans l’axe'],
    mistakes: ['Balancer les hanches', 'Laisser la tête pendre'],
    easier: { text: 'Tiens la planche sur les avant-bras', exerciseId: 'forearm-plank' },
    harder: { text: 'Rapproche les pieds, va plus lentement' },
    figure: {
      view: 'side',
      keyframes: [taps1, taps2],
      targets: [{ bone: 'torso' }, { bone: 'upperArmNear' }],
    },
  },
  {
    id: 'side-plank-leg-lift',
    name: 'Planche latérale, jambe levée',
    type: 'core',
    zones: ['hips'],
    level: 4,
    equipment: [],
    unilateral: true,
    durationSec: 25,
    ambiances: ['morning'],
    cues: ['Coude sous l’épaule', 'Lève la jambe du dessus', 'Hanches hautes, bassin stable'],
    mistakes: ['Laisser tomber les hanches', 'Basculer le bassin vers l’avant'],
    easier: { text: 'Garde les jambes empilées', exerciseId: 'side-plank' },
    harder: { text: 'Ajoute un petit cercle de la jambe' },
    figure: {
      view: 'front',
      keyframes: [sidePlank2, sideLift],
      targets: [{ bone: 'torso' }, { bone: 'thighFar', from: 0, to: 0.5 }],
    },
  },
]
