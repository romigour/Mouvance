import type { Exercise } from '../../domain/types'
import { pose, type PoseAngles } from '../../figure/skeleton'

const LOW_LUNGE: PoseAngles = {
  hipX: 88, torso: -87, upperArmNear: 50, forearmNear: 52, upperArmFar: 55, forearmFar: 60,
  thighNear: 2, shinNear: 87, footNear: 7, thighFar: 113, shinFar: 180, footFar: 153,
}
// Même fente, bassin avancé : le genou avant passe au-dessus du pied, la hanche arrière s'ouvre.
const LOW_LUNGE_FORWARD: PoseAngles = { ...LOW_LUNGE, hipX: 100, thighNear: 12, shinNear: 100, thighFar: 120 }

const lungeStart = pose(LOW_LUNGE)
const lungeEnd = pose(LOW_LUNGE_FORWARD)
const hipY = lungeStart.hipNear.y

// Debout, jambes tendues.
const LEGS_STRAIGHT = { thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0 }
// Allongé sur le dos : tête à gauche, pieds à droite. hipY explicite pour que la tête reste au-dessus du sol.
const LYING = { hipX: 85, hipY: 176, torso: 183 }

// Genou vers l'avant, talon au sol (pied avant fixe, bassin qui avance).
const wall1 = pose({
  hipX: 90, torso: -85, upperArmNear: 5, forearmNear: 0, upperArmFar: 10, forearmFar: 5,
  thighNear: 30, shinNear: 90, footNear: 0, thighFar: 132, shinFar: 132, footFar: 0,
})
const wall2 = pose({
  hipX: 100, torso: -78, upperArmNear: 5, forearmNear: 0, upperArmFar: 10, forearmFar: 5,
  thighNear: 38, shinNear: 108, footNear: 0, thighFar: 129, shinFar: 129, footFar: 15,
})

// Cercles de cheville : assis, jambe tendue, pointe vers le haut puis vers le bas.
const CIRCLES: PoseAngles = {
  hipX: 50, torso: -80, upperArmNear: 105, forearmNear: 85, upperArmFar: 110, forearmFar: 90,
  thighNear: 0, shinNear: 0, footNear: -50, thighFar: -60, shinFar: 60, footFar: 0,
}
const circles1 = pose(CIRCLES)
const circles2 = pose({ ...CIRCLES, footNear: 55 })

// Chien tête en bas : une jambe tendue, l'autre fléchie, puis inversé.
const DOG: PoseAngles = {
  hipX: 70, torso: 52, head: 75, upperArmNear: 72, forearmNear: 72, upperArmFar: 75, forearmFar: 75,
  thighNear: 105, shinNear: 105, footNear: 15, thighFar: 55, shinFar: 125, footFar: 20,
}
const dog1 = pose(DOG)
const dog2 = pose({ ...DOG, thighNear: 55, shinNear: 125, footNear: 20, thighFar: 105, shinFar: 105, footFar: 15 })

// Squat profond : on descend encore et on redresse le buste.
const SQUAT: PoseAngles = {
  hipX: 60, torso: -62, upperArmNear: 25, forearmNear: -10, upperArmFar: 30, forearmFar: -5,
  thighNear: 8, shinNear: 100, footNear: 0, thighFar: 11, shinFar: 100, footFar: 0,
}
const squat1 = pose(SQUAT)
const squat2 = pose({ ...SQUAT, torso: -82, thighNear: -8, thighFar: -5 })

// Orteils repliés : assis sur les talons, puis hanches relevées pour soulager.
const TOES: PoseAngles = {
  hipX: 49, torso: -88, upperArmNear: 80, forearmNear: 15, upperArmFar: 85, forearmFar: 20,
  thighNear: 15, shinNear: 187, footNear: 110, thighFar: 18, shinFar: 187, footFar: 110,
}
const toes1 = pose(TOES)
const toes2 = pose({ ...TOES, hipX: 67, torso: -85, thighNear: 55, thighFar: 58 })

// 90/90 : assis, puis buste penché sur la jambe avant.
const NINETY: PoseAngles = {
  hipX: 100, torso: -88, upperArmNear: 70, forearmNear: 20, upperArmFar: 75, forearmFar: 25,
  thighNear: -5, shinNear: 170, footNear: 90, thighFar: 175, shinFar: 10, footFar: 90,
}
const ninety1 = pose(NINETY)
const ninety2 = pose({ ...NINETY, torso: -35, upperArmNear: 35, forearmNear: 40, upperArmFar: 40, forearmFar: 45 })

// Pigeon : jambe arrière allongée, puis buste déposé vers l'avant.
const PIGEON: PoseAngles = {
  hipX: 95, torso: -88, upperArmNear: 95, forearmNear: 95, upperArmFar: 100, forearmFar: 100,
  thighNear: -5, shinNear: 170, footNear: 90, thighFar: 175, shinFar: 180, footFar: 180,
}
const pigeon1 = pose(PIGEON)
const pigeon2 = pose({ ...PIGEON, torso: -30, upperArmNear: 40, forearmNear: 40, upperArmFar: 45, forearmFar: 45 })

// Papillon (vu de face) : plantes de pieds jointes, les genoux descendent vers le sol.
const BUTTERFLY: PoseAngles = {
  hipX: 100, torso: -90, hipWidth: 8, shoulderWidth: 30,
  upperArmNear: 95, forearmNear: 80, upperArmFar: 85, forearmFar: 100,
  thighNear: 158, shinNear: 18, footNear: 90, thighFar: 22, shinFar: 162, footFar: 90,
}
const butterfly1 = pose(BUTTERFLY)
const butterfly2 = pose({ ...BUTTERFLY, thighNear: 172, shinNear: 6, thighFar: 8, shinFar: 174 })

// Grenouille (vue de face) : genoux très écartés, qui s'ouvrent encore.
const FROG: PoseAngles = {
  hipX: 100, torso: -90, hipWidth: 10, shoulderWidth: 32,
  upperArmNear: 100, forearmNear: 85, upperArmFar: 80, forearmFar: 95,
  thighNear: 172, shinNear: 200, footNear: -90, thighFar: 8, shinFar: -20, footFar: -90,
}
const frog1 = pose(FROG)
const frog2 = pose({ ...FROG, thighNear: 168, shinNear: 205, thighFar: 12, shinFar: -25 })

// Cercles de hanche à quatre pattes : le genou libre passe de l'avant à l'arrière.
const HYDRANT: PoseAngles = {
  hipX: 60, torso: -10, upperArmNear: 90, forearmNear: 90, upperArmFar: 92, forearmFar: 90,
  thighNear: 20, shinNear: 170, footNear: 160, thighFar: 90, shinFar: 180, footFar: 150,
}
const hydrant1 = pose(HYDRANT)
const hydrant2 = pose({ ...HYDRANT, thighNear: 85, shinNear: 190, footNear: 150 })
const hydrant3 = pose({ ...HYDRANT, thighNear: 130, shinNear: 185, footNear: 150 })

// Squat cosaque (vu de face) : on s'assoit sur une jambe, l'autre reste tendue, puis on alterne.
const COSSACK: PoseAngles = {
  hipX: 81, torso: -90, hipWidth: 12, shoulderWidth: 28,
  upperArmNear: 70, forearmNear: -30, upperArmFar: 110, forearmFar: 210,
  thighNear: 150, shinNear: 70, footNear: 180, thighFar: 46, shinFar: 46, footFar: 0,
}
const cossack1 = pose(COSSACK)
const cossack2 = pose({
  ...COSSACK, hipX: 119, thighNear: 134, shinNear: 134, thighFar: 30, shinFar: 110,
})

// Flexion avant debout : jambes tendues, le buste se laisse tomber.
const FOLD: PoseAngles = {
  hipX: 60, torso: 50, upperArmNear: 60, forearmNear: 150, upperArmFar: 65, forearmFar: 155,
  ...LEGS_STRAIGHT,
}
const fold1 = pose(FOLD)
const fold2 = pose({ ...FOLD, torso: 70 })

// Demi-grand écart : jambe avant tendue, genou arrière au sol, buste qui s'allonge vers le pied.
const SPLIT: PoseAngles = {
  hipX: 60, torso: -75, upperArmNear: 60, forearmNear: 40, upperArmFar: 65, forearmFar: 45,
  thighNear: 31, shinNear: 31, footNear: -65, thighFar: 90, shinFar: 180, footFar: 150,
}
const split1 = pose(SPLIT)
const split2 = pose({ ...SPLIT, hipX: 52, torso: -8 })

// Ischio allongé : jambe levée tenue derrière la cuisse, qu'on rapproche du visage.
const HAMS: PoseAngles = {
  ...LYING, upperArmNear: -12, forearmNear: -12, upperArmFar: -10, forearmFar: -10,
  thighNear: -75, shinNear: -75, footNear: -20, thighFar: 0, shinFar: 0, footFar: -75,
}
const hams1 = pose(HAMS)
const hams2 = pose({ ...HAMS, upperArmNear: -14, forearmNear: -20, thighNear: -100, shinNear: -100 })

// Quadriceps debout : talon vers la fesse, puis genou qui recule.
const QUAD: PoseAngles = {
  hipX: 80, torso: -90, upperArmNear: 110, forearmNear: 100, upperArmFar: 60, forearmFar: 10,
  thighNear: 100, shinNear: -105, footNear: 20, thighFar: 90, shinFar: 90, footFar: 0,
}
const quad1 = pose(QUAD)
const quad2 = pose({ ...QUAD, upperArmNear: 115, forearmNear: 125, thighNear: 110 })

// Balancier de jambe : main au mur, la jambe tendue passe de l'avant à l'arrière.
const SWING: PoseAngles = {
  hipX: 70, torso: -90, upperArmNear: 10, forearmNear: 0, upperArmFar: 15, forearmFar: 5,
  thighNear: 45, shinNear: 45, footNear: -20, thighFar: 90, shinFar: 90, footFar: 0,
}
const swing1 = pose(SWING)
const swing2 = pose({ ...SWING, thighNear: 125, shinNear: 125, footNear: 40 })

// Pince assise : jambes tendues, le buste s'allonge vers les pieds.
const PIKE: PoseAngles = {
  hipX: 40, torso: -75, upperArmNear: 70, forearmNear: 40, upperArmFar: 75, forearmFar: 45,
  thighNear: 0, shinNear: 0, footNear: -80, thighFar: 0, shinFar: 0, footFar: -80,
}
const pike1 = pose(PIKE)
const pike2 = pose({ ...PIKE, torso: -30, upperArmNear: 25, forearmNear: 20, upperArmFar: 30, forearmFar: 25 })

// À quatre pattes : mains sous les épaules, genoux sous les hanches (base du chat-vache, de l'aiguille, des poignets).
const FOURS = {
  hipX: 72, upperArmNear: 90, forearmNear: 90, upperArmFar: 92, forearmFar: 90,
  thighNear: 90, shinNear: 180, footNear: 160, thighFar: 92, shinFar: 180, footFar: 155,
}
// Chat-vache : dos rond, tête basse, bassin enroulé, puis dos creusé, tête haute.
const cat1 = pose({ ...FOURS, torso: -4, head: 72, thighNear: 98, thighFar: 100 })
const cat2 = pose({ ...FOURS, torso: -18, head: -50, thighNear: 82, thighFar: 84 })

// Enfiler l'aiguille : bras ouvert vers le plafond, puis glissé sous la poitrine, épaule vers le sol.
const needle1 = pose({ ...FOURS, torso: -10, upperArmNear: -85, forearmNear: -80 })
const needle2 = pose({
  ...FOURS, torso: 8, head: 30, upperArmNear: 105, forearmNear: 170, upperArmFar: 65, forearmFar: 20,
})

// Posture de l'enfant : assis sur les talons, puis le buste se dépose vers l'avant, bras tendus.
const CHILD: PoseAngles = {
  hipX: 55, torso: -80, upperArmNear: 85, forearmNear: 75, upperArmFar: 88, forearmFar: 78,
  thighNear: 14, shinNear: 185, footNear: 170, thighFar: 16, shinFar: 185, footFar: 170,
}
const child1 = pose(CHILD)
const child2 = pose({
  ...CHILD, torso: 6, head: 25, upperArmNear: 18, forearmNear: 6, upperArmFar: 20, forearmFar: 8, thighNear: 10, thighFar: 12,
})

// Cobra (sur les avant-bras) : allongé sur le ventre, tête à droite, le buste se soulève.
const PRONE = {
  hipX: 55, hipY: 176, thighNear: 180, shinNear: 180, footNear: 180, thighFar: 180, shinFar: 180, footFar: 180,
}
const cobra1 = pose({
  ...PRONE, torso: -8, upperArmNear: 150, forearmNear: 0, upperArmFar: 152, forearmFar: 0,
})
const cobra2 = pose({
  ...PRONE, torso: -38, head: -50, upperArmNear: 100, forearmNear: 10, upperArmFar: 102, forearmFar: 10,
})

// Livre ouvert : sur le dos (tête à gauche), genoux pliés ; le bras du dessus s'ouvre vers l'arrière.
const SUPINE_KNEES = {
  ...LYING, thighNear: -60, shinNear: 60, footNear: 0, thighFar: -62, shinFar: 58, footFar: 0,
}
const book1 = pose({ ...SUPINE_KNEES, upperArmNear: -90, forearmNear: -90, upperArmFar: -88, forearmFar: -90 })
const book2 = pose({ ...SUPINE_KNEES, upperArmNear: -150, forearmNear: 170, upperArmFar: -88, forearmFar: -90 })

// Anges au sol : bras le long du corps, qui montent puis glissent au-dessus de la tête.
const ANGELS = { ...SUPINE_KNEES }
const angels1 = pose({ ...ANGELS, upperArmNear: 5, forearmNear: 0, upperArmFar: 8, forearmFar: 0 })
const angels2 = pose({ ...ANGELS, upperArmNear: -90, forearmNear: -90, upperArmFar: -92, forearmFar: -90 })
const angels3 = pose({ ...ANGELS, upperArmNear: 175, forearmNear: 180, upperArmFar: 172, forearmFar: 180 })

// Bras croisé (vu de face) : le bras tendu passe devant la poitrine, l'autre main le plaque.
const CROSS: PoseAngles = {
  hipX: 100, torso: -90, hipWidth: 10, shoulderWidth: 30,
  upperArmNear: 20, forearmNear: 15, upperArmFar: 100, forearmFar: -83,
  ...LEGS_STRAIGHT,
}
const cross1 = pose(CROSS)
const cross2 = pose({ ...CROSS, upperArmNear: 5, forearmNear: -5 })

// Posture du chiot : hanches au-dessus des genoux, mains qui avancent, poitrine qui descend.
const PUPPY: PoseAngles = {
  hipX: 62, torso: 0, head: 25, upperArmNear: 70, forearmNear: 50, upperArmFar: 72, forearmFar: 52,
  thighNear: 90, shinNear: 180, footNear: 160, thighFar: 92, shinFar: 180, footFar: 155,
}
const puppy1 = pose(PUPPY)
const puppy2 = pose({
  ...PUPPY, torso: 35, head: 55, upperArmNear: 22, forearmNear: 10, upperArmFar: 24, forearmFar: 12,
})

// Passage de bâton : bras tendus, du bas devant soi, au-dessus de la tête, puis derrière.
const STICK: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 80, forearmNear: 80, upperArmFar: 82, forearmFar: 82,
  ...LEGS_STRAIGHT,
}
const stick1 = pose(STICK)
const stick2 = pose({ ...STICK, upperArmNear: -90, forearmNear: -90, upperArmFar: -92, forearmFar: -92 })
const stick3 = pose({ ...STICK, upperArmNear: -160, forearmNear: -160, upperArmFar: -162, forearmFar: -162 })

// Poignets, à quatre pattes : on bascule le poids d'avant en arrière sur les mains.
const wrist1 = pose({ ...FOURS, hipX: 52, torso: -10, upperArmNear: 78, forearmNear: 76, upperArmFar: 80, forearmFar: 78 })
const wrist2 = pose({ ...FOURS, hipX: 90, torso: -10, upperArmNear: 105, forearmNear: 108, upperArmFar: 106, forearmFar: 109 })
// Poignets retournés : doigts vers les genoux, on recule doucement les hanches.
const reverse1 = pose({ ...FOURS, hipX: 74, torso: -10, upperArmNear: 92, forearmNear: 95, upperArmFar: 94, forearmFar: 96 })
const reverse2 = pose({ ...FOURS, hipX: 57, torso: -10, upperArmNear: 78, forearmNear: 72, upperArmFar: 80, forearmFar: 74 })

// Inclinaison du cou (vue de face) : l'oreille vers l'épaule, la main du côté incliné guide doucement.
const NECK: PoseAngles = {
  hipX: 100, torso: -90, hipWidth: 10, shoulderWidth: 30,
  upperArmNear: 100, forearmNear: 95, upperArmFar: 85, forearmFar: 90,
  ...LEGS_STRAIGHT,
}
const neck1 = pose(NECK)
const neck2 = pose({ ...NECK, head: -62, upperArmFar: -20, forearmFar: -150 })

export const MOBILITY: Exercise[] = [
  {
    id: 'low-lunge',
    name: 'Fente basse',
    type: 'mobility',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Genou arrière au sol', 'Bassin vers l’avant', 'Buste haut, ventre serré'],
    mistakes: ['Cambrer le bas du dos', 'Pencher le buste en avant'],
    easier: { text: 'Coussin sous le genou' },
    harder: { text: 'Bras levé côté genou au sol' },
    figure: {
      view: 'side',
      keyframes: [lungeStart, lungeEnd],
      targets: [{ bone: 'thighFar', from: 0, to: 0.4 }],
      arrow: {
        from: { x: lungeStart.hipFar.x - 40, y: hipY - 16 },
        to: { x: lungeStart.hipFar.x - 12, y: hipY - 16 },
      },
    },
  },
  {
    id: 'ankle-knee-to-wall',
    name: 'Genou vers l’avant, talon au sol',
    type: 'mobility',
    zones: ['ankles'],
    level: 1,
    equipment: ['wall'],
    unilateral: true,
    durationSec: 40,
    ambiances: ['morning', 'evening'],
    cues: ['Talon avant bien plaqué', 'Genou vers le mur, sur le pied', 'Reste grand, sans te pencher'],
    mistakes: ['Décoller le talon', 'Laisser le genou rentrer'],
    easier: { text: 'Rapproche le pied du mur' },
    harder: { text: 'Passe au squat profond, talons au sol', exerciseId: 'deep-squat-hold' },
    figure: {
      view: 'side',
      keyframes: [wall1, wall2],
      targets: [{ bone: 'shinNear', from: 0.4, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'ankle-circles',
    name: 'Cercles de cheville',
    type: 'mobility',
    zones: ['ankles'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Dessine de grands cercles', 'Bouge seulement le pied', 'Change de sens à mi-temps'],
    mistakes: ['Faire bouger tout le genou'],
    easier: { text: 'Pointe et fléchis le pied, sans cercle' },
    harder: { text: 'Écris l’alphabet avec le pied' },
    figure: {
      view: 'side',
      keyframes: [circles1, circles2],
      targets: [{ bone: 'footNear' }],
    },
  },
  {
    id: 'down-dog-pedal',
    name: 'Chien tête en bas, pédalage',
    type: 'mobility',
    zones: ['ankles', 'legs'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Pousse le sol, hanches hautes', 'Plie un genou, talon opposé au sol', 'Alterne en douceur'],
    mistakes: ['Arrondir le dos', 'Rester sur la pointe des pieds'],
    easier: { text: 'Garde les deux genoux fléchis' },
    harder: { text: 'Reste 5 s talon au sol' },
    figure: {
      view: 'side',
      keyframes: [dog1, dog2],
      targets: [
        { bone: 'shinNear', from: 0.2, to: 1 },
        { bone: 'shinFar', from: 0.2, to: 1 },
      ],
    },
  },
  {
    id: 'deep-squat-hold',
    name: 'Squat profond tenu',
    type: 'mobility',
    zones: ['ankles', 'hips'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['morning', 'evening'],
    cues: ['Talons au sol', 'Pousse les genoux avec les coudes', 'Garde le dos long'],
    mistakes: ['Décoller les talons', 'Arrondir le bas du dos'],
    easier: { text: 'Reviens au genou vers l’avant, talon au sol', exerciseId: 'ankle-knee-to-wall' },
    harder: { text: 'Mains jointes, sans appui' },
    figure: {
      view: 'side',
      keyframes: [squat1, squat2],
      targets: [{ bone: 'shinNear', from: 0.5, to: 1 }, { bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'kneeling-toes',
    name: 'Orteils repliés, assis',
    type: 'mobility',
    zones: ['ankles'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['evening'],
    cues: ['Orteils repliés sous toi', 'Assieds-toi doucement sur les talons', 'Respire, relâche les épaules'],
    mistakes: ['Forcer si ça pince'],
    easier: { text: 'Un coussin sous les fesses' },
    harder: { text: 'Redresse le buste, mains sur les cuisses' },
    figure: {
      view: 'side',
      keyframes: [toes1, toes2],
      targets: [{ bone: 'footNear' }],
    },
  },
  {
    id: 'ninety-ninety',
    name: 'Position 90/90',
    type: 'mobility',
    zones: ['hips'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 40,
    ambiances: ['morning', 'evening'],
    cues: ['Deux genoux pliés à 90°', 'Assis sur les deux fesses', 'Penche le buste sur la jambe avant'],
    mistakes: ['Basculer sur une fesse', 'Arrondir le dos'],
    easier: { text: 'Assieds-toi sur un coussin' },
    harder: { text: 'Passe au pigeon, jambe arrière allongée', exerciseId: 'pigeon' },
    figure: {
      view: 'side',
      keyframes: [ninety1, ninety2],
      targets: [{ bone: 'thighNear', from: 0, to: 0.6 }],
    },
  },
  {
    id: 'pigeon',
    name: 'Pigeon',
    type: 'mobility',
    zones: ['hips'],
    level: 3,
    equipment: [],
    unilateral: true,
    durationSec: 45,
    ambiances: ['evening'],
    cues: ['Jambe arrière bien allongée', 'Bassin de niveau', 'Descends le buste à ton rythme'],
    mistakes: ['Laisser tomber le bassin sur le côté', 'Forcer sur le genou'],
    easier: { text: 'Reviens à la position 90/90, assis', exerciseId: 'ninety-ninety' },
    harder: { text: 'Pose le front au sol' },
    figure: {
      view: 'side',
      keyframes: [pigeon1, pigeon2],
      targets: [{ bone: 'thighNear', from: 0, to: 0.6 }],
    },
  },
  {
    id: 'butterfly',
    name: 'Papillon',
    type: 'mobility',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['evening'],
    cues: ['Plantes de pieds jointes', 'Dos long, genoux relâchés', 'Laisse tomber les genoux'],
    mistakes: ['Pousser les genoux avec les mains', 'Arrondir le dos'],
    easier: { text: 'Assieds-toi sur un coussin' },
    harder: { text: 'Passe à la grenouille', exerciseId: 'frog' },
    figure: {
      view: 'front',
      keyframes: [butterfly1, butterfly2],
      targets: [{ bone: 'thighNear', from: 0.3, to: 1 }, { bone: 'thighFar', from: 0.3, to: 1 }],
    },
  },
  {
    id: 'frog',
    name: 'Grenouille',
    type: 'mobility',
    zones: ['hips'],
    level: 3,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['evening'],
    cues: ['Genoux écartés, pieds en dehors', 'Recule les hanches doucement', 'Garde le dos plat'],
    mistakes: ['Cambrer le bas du dos', 'Forcer si ça pince'],
    easier: { text: 'Reviens au papillon', exerciseId: 'butterfly' },
    harder: { text: 'Écarte encore les genoux' },
    figure: {
      view: 'front',
      keyframes: [frog1, frog2],
      targets: [{ bone: 'thighNear', from: 0.3, to: 1 }, { bone: 'thighFar', from: 0.3, to: 1 }],
    },
  },
  {
    id: 'hip-circles-quadruped',
    name: 'Cercles de hanche, 4 pattes',
    type: 'mobility',
    zones: ['hips'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Dos stable, bassin immobile', 'Dessine un grand cercle avec le genou', 'Change de sens à mi-temps'],
    mistakes: ['Bouger tout le bassin'],
    easier: { text: 'Petits cercles' },
    harder: { text: 'Grands cercles, très lents' },
    figure: {
      view: 'side',
      keyframes: [hydrant1, hydrant2, hydrant3],
      targets: [{ bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'cossack-squat',
    name: 'Squat cosaque',
    type: 'mobility',
    zones: ['hips', 'legs'],
    level: 3,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Assieds-toi sur une jambe', 'Talon au sol, genou sur le pied', 'Jambe opposée tendue, pointe en l’air'],
    mistakes: ['Décoller le talon', 'Pencher le buste en avant'],
    easier: { text: 'Moins profond, main sur une chaise' },
    harder: { text: 'Descends plus bas, sans appui' },
    figure: {
      view: 'front',
      keyframes: [cossack1, cossack2],
      targets: [{ bone: 'thighNear', from: 0.3, to: 1 }, { bone: 'thighFar', from: 0.3, to: 1 }],
    },
  },
  {
    id: 'standing-forward-fold',
    name: 'Flexion avant debout',
    type: 'mobility',
    zones: ['legs', 'back'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['evening'],
    cues: ['Jambes tendues, genoux souples', 'Laisse pendre la tête et les bras', 'Redresse-toi vertèbre par vertèbre'],
    mistakes: ['Verrouiller les genoux', 'Rebondir pour descendre'],
    easier: { text: 'Garde les genoux bien fléchis' },
    harder: { text: 'Mains sous les pieds' },
    figure: {
      view: 'side',
      keyframes: [fold1, fold2],
      targets: [{ bone: 'thighNear', from: 0.2, to: 1 }, { bone: 'thighFar', from: 0.2, to: 1 }, { bone: 'torso' }],
    },
  },
  {
    id: 'half-split',
    name: 'Demi-grand écart',
    type: 'mobility',
    zones: ['legs'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 40,
    ambiances: ['evening'],
    cues: ['Genou arrière sous la hanche', 'Jambe avant tendue, orteils vers toi', 'Dos long, bassin vers l’arrière'],
    mistakes: ['Arrondir le dos', 'Verrouiller le genou tendu'],
    easier: { text: 'Allonge-toi sur le dos', exerciseId: 'lying-hamstring' },
    harder: { text: 'Passe à la pince assise', exerciseId: 'seated-pike' },
    figure: {
      view: 'side',
      keyframes: [split1, split2],
      targets: [{ bone: 'thighNear', from: 0.1, to: 1 }],
    },
  },
  {
    id: 'lying-hamstring',
    name: 'Ischio allongé, jambe tendue',
    type: 'mobility',
    zones: ['legs'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 40,
    ambiances: ['evening'],
    cues: ['Dos et tête au sol', 'Tire la jambe vers toi', 'Pied souple, orteils détendus'],
    mistakes: ['Soulever les hanches', 'Tirer avec le dos'],
    easier: { text: 'Plie légèrement le genou' },
    harder: { text: 'Passe au demi-grand écart', exerciseId: 'half-split' },
    figure: {
      view: 'side',
      keyframes: [hams1, hams2],
      targets: [{ bone: 'thighNear', from: 0.1, to: 1 }],
    },
  },
  {
    id: 'standing-quad',
    name: 'Quadriceps debout',
    type: 'mobility',
    zones: ['legs'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Talon vers la fesse', 'Genoux serrés, bassin sous toi', 'Pousse la hanche vers l’avant'],
    mistakes: ['Cambrer le bas du dos', 'Écarter le genou'],
    easier: { text: 'Main au mur pour l’équilibre' },
    harder: { text: 'Recule le genou, bassin avancé' },
    figure: {
      view: 'side',
      keyframes: [quad1, quad2],
      targets: [{ bone: 'thighNear', from: 0.1, to: 1 }],
    },
  },
  {
    id: 'leg-swings',
    name: 'Balancier de jambe',
    type: 'mobility',
    zones: ['legs', 'hips'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Main au mur, buste vertical', 'Balance la jambe sans à-coup', 'Augmente l’amplitude peu à peu'],
    mistakes: ['Cambrer en arrière', 'Balancer trop fort'],
    easier: { text: 'Petites oscillations' },
    harder: { text: 'Plus ample, sans appui' },
    figure: {
      view: 'side',
      keyframes: [swing1, swing2],
      targets: [{ bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'seated-pike',
    name: 'Pince assise',
    type: 'mobility',
    zones: ['legs', 'back'],
    level: 3,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['evening'],
    cues: ['Jambes tendues, pointes vers toi', 'Penche-toi depuis les hanches', 'Allonge le dos, regarde devant'],
    mistakes: ['Arrondir le dos', 'Tirer sur les pieds avec force'],
    easier: { text: 'Une jambe à la fois', exerciseId: 'half-split' },
    harder: { text: 'Saisis les pieds, coudes écartés' },
    figure: {
      view: 'side',
      keyframes: [pike1, pike2],
      targets: [{ bone: 'thighNear', from: 0.2, to: 1 }, { bone: 'torso' }],
    },
  },
  {
    id: 'cat-cow',
    name: "Chat-vache",
    type: 'mobility',
    zones: ['back'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ["Mains sous les épaules", "Arrondis, puis creuse le dos", "Suis le mouvement avec la tête"],
    mistakes: ["Aller trop vite", "Bloquer les coudes"],
    easier: { text: 'Petite amplitude, très doucement' },
    harder: { text: 'Quatre secondes par mouvement' },
    figure: {
      view: 'side',
      keyframes: [cat1, cat2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'thread-the-needle',
    name: 'Enfiler l’aiguille',
    type: 'mobility',
    zones: ['back', 'shoulders'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ["Hanches au-dessus des genoux", "Glisse le bras sous la poitrine", "Épaule et joue vers le sol"],
    mistakes: ["Reculer les fesses", "Retenir sa respiration"],
    easier: { text: 'Reviens au livre ouvert', exerciseId: 'open-book' },
    harder: { text: 'Tends l’autre bras loin devant' },
    figure: {
      view: 'side',
      keyframes: [needle1, needle2],
      targets: [{ bone: 'torso' }, { bone: 'upperArmNear' }],
    },
  },
  {
    id: 'child-pose',
    name: 'Posture de l’enfant',
    type: 'mobility',
    zones: ['back'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 45,
    ambiances: ['evening'],
    cues: ["Fesses vers les talons", "Bras tendus devant toi", "Respire dans le bas du dos"],
    mistakes: ["Décoller les fesses", "Forcer sur les genoux"],
    easier: { text: 'Un coussin sous les fesses' },
    harder: { text: 'Passe à la posture du chiot', exerciseId: 'puppy-pose' },
    figure: {
      view: 'side',
      keyframes: [child1, child2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'cobra',
    name: "Cobra",
    type: 'mobility',
    zones: ['back'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ["Bassin et jambes au sol", "Pousse le sol, épaules basses", "Regarde droit devant"],
    mistakes: ['Hausser les épaules', 'Trop creuser, bas du dos qui pince'],
    easier: { text: 'Monte moins haut, avant-bras à plat' },
    harder: { text: 'Tends un peu plus les bras, sans pincer' },
    figure: {
      view: 'side',
      keyframes: [cobra1, cobra2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'open-book',
    name: "Livre ouvert",
    type: 'mobility',
    zones: ['back'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ["Genoux pliés, bien joints", "Ouvre le bras, suis la main", "Respire en ouvrant"],
    mistakes: ["Écarter les genoux", "Forcer l’épaule vers le sol"],
    easier: { text: 'Un coussin entre les genoux' },
    harder: { text: 'Passe à l’aiguille à quatre pattes', exerciseId: 'thread-the-needle' },
    figure: {
      view: 'side',
      keyframes: [book1, book2],
      targets: [{ bone: 'torso' }],
    },
  },
  {
    id: 'floor-angels',
    name: "Anges au sol",
    type: 'mobility',
    zones: ['shoulders', 'back'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Bas du dos plaqué au sol', 'Les bras tracent un grand arc', 'Mouvement lent, nuque relâchée'],
    mistakes: ['Cambrer le bas du dos', 'Soulever les côtes'],
    easier: { text: 'Reste sur une plus petite amplitude' },
    harder: { text: 'Plus lent, bras le plus près du sol' },
    figure: {
      view: 'side',
      keyframes: [angels1, angels2, angels3],
      targets: [{ bone: 'upperArmNear' }, { bone: 'upperArmFar' }, { bone: 'torso' }],
    },
  },
  {
    id: 'cross-body-shoulder',
    name: "Épaule, bras croisé",
    type: 'mobility',
    zones: ['shoulders'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['evening'],
    cues: ['Bras tendu en travers de la poitrine', 'Main sur le coude, plaque le bras', 'Épaules basses'],
    mistakes: ['Tirer brusquement sur le bras', 'Tourner le buste'],
    easier: { text: 'Plie un peu le coude' },
    harder: { text: 'Rapproche le bras de la poitrine' },
    figure: {
      view: 'front',
      keyframes: [cross1, cross2],
      targets: [{ bone: 'upperArmNear' }, { bone: 'forearmNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'puppy-pose',
    name: "Posture du chiot",
    type: 'mobility',
    zones: ['shoulders', 'back'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['evening'],
    cues: ['Hanches au-dessus des genoux', 'Avance les mains, poitrine au sol', 'Front vers le sol, nuque longue'],
    mistakes: ['Reculer les hanches', 'Laisser le bas du dos s’affaisser'],
    easier: { text: 'Reviens à la posture de l’enfant', exerciseId: 'child-pose' },
    harder: { text: 'Pose le front, bras tendus' },
    figure: {
      view: 'side',
      keyframes: [puppy1, puppy2],
      targets: [{ bone: 'torso' }, { bone: 'upperArmNear' }],
    },
  },
  {
    id: 'stick-pass-through',
    name: "Passage de bâton",
    type: 'mobility',
    zones: ['shoulders'],
    level: 2,
    equipment: ['stick'],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ["Bâton tenu large, bras tendus", "Passe-le au-dessus de la tête", "Sans cambrer le dos"],
    mistakes: ["Plier les coudes", "Cambrer le bas du dos"],
    easier: { text: 'Écarte davantage les mains' },
    harder: { text: 'Rapproche les mains peu à peu' },
    figure: {
      view: 'side',
      keyframes: [stick1, stick2, stick3],
      targets: [{ bone: 'upperArmNear' }, { bone: 'forearmNear' }],
    },
  },
  {
    id: 'wrist-rocks',
    name: "Bascule des poignets",
    type: 'mobility',
    zones: ['wrists'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ["Mains à plat, doigts devant", "Balance le poids d’avant en arrière", "Reste souple, sans à-coup"],
    mistakes: ["Décoller la paume", "Forcer si ça pince"],
    easier: { text: 'Avant-bras au sol' },
    harder: { text: 'Passe aux poignets retournés', exerciseId: 'reverse-wrist' },
    figure: {
      view: 'side',
      keyframes: [wrist1, wrist2],
      targets: [{ bone: 'forearmNear', from: 0.6, to: 1 }, { bone: 'forearmFar', from: 0.6, to: 1 }],
    },
  },
  {
    id: 'reverse-wrist',
    name: "Dos des mains au sol",
    type: 'mobility',
    zones: ['wrists'],
    level: 2,
    equipment: [],
    unilateral: false,
    durationSec: 30,
    ambiances: ['evening'],
    cues: ["Doigts vers les genoux", "Recule doucement les hanches", "Reste léger, sans forcer"],
    mistakes: ["Reculer trop vite", "Forcer si ça pince"],
    easier: { text: 'Reviens aux bascules des poignets', exerciseId: 'wrist-rocks' },
    harder: { text: 'Garde 5 s en position reculée' },
    figure: {
      view: 'side',
      keyframes: [reverse1, reverse2],
      targets: [{ bone: 'forearmNear', from: 0.6, to: 1 }, { bone: 'forearmFar', from: 0.6, to: 1 }],
    },
  },
  {
    id: 'neck-side-stretch',
    name: "Inclinaison du cou",
    type: 'mobility',
    zones: ['neck'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['evening'],
    cues: ["Oreille vers l’épaule", "Épaule opposée bien basse", "Main légère, sans tirer"],
    mistakes: ["Hausser l’épaule", "Tirer fort sur la tête"],
    easier: { text: 'Sans la main sur la tête' },
    harder: { text: 'Baisse un peu le menton' },
    figure: {
      view: 'front',
      keyframes: [neck1, neck2],
      targets: [{ bone: 'shoulders', from: 0, to: 0.5 }],
    },
  },
]
