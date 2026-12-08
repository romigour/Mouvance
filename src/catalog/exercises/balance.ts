import type { Exercise } from '../../domain/types'
import { pose, type PoseAngles } from '../../figure/skeleton'

// Debout sur la jambe proche (appui), jambe libre (lointaine) genou levé devant, bras écartés.
const STAND: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 60, forearmNear: 30, upperArmFar: 120, forearmFar: 150,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
}
const stand1 = pose({ ...STAND, thighFar: 55, shinFar: 100, footFar: 70 })
const stand2 = pose({ ...STAND, thighFar: 15, shinFar: 95, footFar: 60 })

// Pieds alignés (vue de côté) : d’abord côte à côte, puis l’un devant l’autre, orteils contre talon.
const TANDEM: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 95, forearmNear: 85, upperArmFar: 95, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 90, shinFar: 90, footFar: 0,
}
const tandem1 = pose(TANDEM)
const tandem2 = pose({
  ...TANDEM, upperArmNear: 60, forearmNear: 30, upperArmFar: 120, forearmFar: 150,
  thighNear: 80, shinNear: 90, thighFar: 100, shinFar: 90,
})

// Marche talon-pointe : un pas devant l’autre, pied arrière sur la pointe, puis le pas suivant.
const WALK: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 60, forearmNear: 30, upperArmFar: 120, forearmFar: 150,
  thighNear: 80, shinNear: 90, footNear: 0, thighFar: 100, shinFar: 100, footFar: 50,
}
const walk1 = pose(WALK)
const walk2 = pose({
  ...WALK, thighNear: 100, shinNear: 100, footNear: 50, thighFar: 80, shinFar: 90, footFar: 0,
})

// Touches au sol : debout sur une jambe, puis le buste bascule, la jambe libre part en arrière, la main descend.
const REACH_UP: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 95, forearmNear: 85, upperArmFar: 95, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 105, shinFar: 120, footFar: 100,
}
const reach1 = pose(REACH_UP)
const reach2 = pose({
  ...REACH_UP, torso: 20, upperArmNear: 90, forearmNear: 90, upperArmFar: 85, forearmFar: 80,
  thighNear: 50, shinNear: 100, thighFar: 190, shinFar: 190, footFar: 160,
})

// Montée sur pointe : pied à plat, puis le talon monte, jambe libre pliée derrière.
const RAISE: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 95, forearmNear: 85, upperArmFar: 95, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 85, shinFar: 150, footFar: 120,
}
const raise1 = pose(RAISE)
const raise2 = pose({ ...RAISE, footNear: 70 })

// Patineur : debout sur une jambe, puis genou fléchi, buste penché, jambe libre croisée derrière.
const SKATER: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 95, forearmNear: 85, upperArmFar: 95, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 100, shinFar: 120, footFar: 100,
}
const skater1 = pose(SKATER)
const skater2 = pose({
  ...SKATER, torso: -55, upperArmNear: 40, forearmNear: 60, upperArmFar: 150, forearmFar: 130,
  thighNear: 60, shinNear: 100, thighFar: 125, shinFar: 160, footFar: 150,
})

// Yeux fermés : même équilibre que sur une jambe, jambe libre plus basse ; bras écartés, puis croisés sur la poitrine.
const closed1 = pose({ ...STAND, thighFar: 70, shinFar: 100, footFar: 70 })
const closed2 = pose({
  ...STAND, upperArmNear: 70, forearmNear: 230, upperArmFar: 110, forearmFar: 310, thighFar: 70, shinFar: 100, footFar: 70,
})

// Soulevé de terre : debout, puis le buste bascule à l’horizontale et la jambe libre part en arrière, dans l’axe.
const DEADLIFT: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 95, forearmNear: 85, upperArmFar: 95, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 100, shinFar: 110, footFar: 90,
}
const deadlift1 = pose(DEADLIFT)
const deadlift2 = pose({
  ...DEADLIFT, torso: -5, upperArmNear: 90, forearmNear: 90, upperArmFar: 88, forearmFar: 90,
  thighNear: 75, shinNear: 95, thighFar: 182, shinFar: 182, footFar: 150,
})

// Tête tournée (vue de face) : sur une jambe, genou levé, la tête bascule d’un côté puis de l’autre.
const HEAD: PoseAngles = {
  hipX: 100, torso: -90, hipWidth: 10, shoulderWidth: 30,
  upperArmNear: 120, forearmNear: 95, upperArmFar: 60, forearmFar: 85,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 55, shinFar: 125, footFar: 0,
}
const head1 = pose({ ...HEAD, head: -128 })
const head2 = pose({ ...HEAD, head: -52 })

// Lancer de balle : mains devant la poitrine, puis bras tendus vers le haut ; genou libre levé.
const TOSS: PoseAngles = {
  hipX: 100, torso: -90, upperArmNear: 55, forearmNear: -15, upperArmFar: 60, forearmFar: -10,
  thighNear: 90, shinNear: 90, footNear: 0, thighFar: 60, shinFar: 100, footFar: 70,
}
const toss1 = pose(TOSS)
const toss2 = pose({
  ...TOSS, upperArmNear: -30, forearmNear: -30, upperArmFar: -25, forearmFar: -25, thighNear: 65, shinNear: 100,
})

// Saut et réception : en l’air, genoux ramenés (hanches décollées du sol) ; puis réception sur une jambe, genou fléchi.
const hop1 = pose({
  hipX: 100, hipY: 96, torso: -85, upperArmNear: -40, forearmNear: -30, upperArmFar: -45, forearmFar: -35,
  thighNear: 35, shinNear: 140, footNear: 40, thighFar: 45, shinFar: 145, footFar: 40,
})
const hop2 = pose({
  hipX: 100, torso: -65, upperArmNear: 20, forearmNear: 10, upperArmFar: 30, forearmFar: 15,
  thighNear: 60, shinNear: 105, footNear: 0, thighFar: 85, shinFar: 150, footFar: 120,
})

export const BALANCE: Exercise[] = [
  {
    id: 'single-leg-stand',
    name: 'Équilibre sur une jambe',
    type: 'balance',
    zones: ['ankles'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Genou levé à hauteur de hanche', 'Regarde un point fixe devant', 'Bras écartés pour t’équilibrer'],
    mistakes: ['Se pencher sur le côté', 'Baisser les yeux vers le sol'],
    easier: { text: 'Pieds alignés, un pied devant l’autre', exerciseId: 'tandem-stance' },
    harder: { text: 'Ferme les yeux', exerciseId: 'single-leg-eyes-closed' },
    figure: {
      view: 'side',
      keyframes: [stand1, stand2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'tandem-stance',
    name: 'Pieds alignés (funambule)',
    type: 'balance',
    zones: ['ankles'],
    level: 1,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Talon contre les orteils', 'Bras écartés pour t’équilibrer', 'Regarde un point fixe devant'],
    mistakes: ['Écarter les pieds', 'Baisser la tête vers les pieds'],
    easier: { text: 'Pieds côte à côte, un mur à portée' },
    harder: { text: 'Équilibre sur une jambe', exerciseId: 'single-leg-stand' },
    figure: {
      view: 'side',
      keyframes: [tandem1, tandem2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'heel-to-toe-walk',
    name: 'Marche talon-pointe',
    type: 'balance',
    zones: ['ankles'],
    level: 1,
    equipment: [],
    unilateral: false,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Talon contre les orteils à chaque pas', 'Regarde droit devant', 'Bras écartés, buste droit'],
    mistakes: ['Faire des pas trop larges', 'Regarder tes pieds'],
    easier: { text: 'Marche le long d’un mur, main proche' },
    harder: { text: 'Marche talon-pointe en reculant' },
    figure: {
      view: 'side',
      keyframes: [walk1, walk2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
      arrow: { from: { x: 130, y: 40 }, to: { x: 170, y: 40 } },
    },
  },
  {
    id: 'single-leg-reach',
    name: 'Équilibre, touches au sol',
    type: 'balance',
    zones: ['ankles', 'hips'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Jambe libre part en arrière', 'Genou d’appui légèrement fléchi', 'Main vers le sol, dos plat'],
    mistakes: ['Arrondir le dos', 'Genou qui rentre vers l’intérieur'],
    easier: { text: 'Équilibre sur une jambe, sans te pencher', exerciseId: 'single-leg-stand' },
    harder: { text: 'Soulevé de terre sur une jambe', exerciseId: 'single-leg-deadlift' },
    figure: {
      view: 'side',
      keyframes: [reach1, reach2],
      targets: [{ bone: 'thighNear', from: 0, to: 0.4 }, { bone: 'shinNear', from: 0.6, to: 1 }],
    },
  },
  {
    id: 'single-leg-heel-raise',
    name: 'Montée sur pointe, une jambe',
    type: 'balance',
    zones: ['ankles'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Monte haut sur la pointe du pied', 'Cheville stable, sans bascule', 'Redescends lentement'],
    mistakes: ['Faire rouler la cheville', 'Monter trop vite'],
    easier: { text: 'Sur deux pieds, une main sur un mur' },
    harder: { text: 'Saute et réceptionne-toi', exerciseId: 'hop-and-stick' },
    figure: {
      view: 'side',
      keyframes: [raise1, raise2],
      targets: [{ bone: 'shinNear', from: 0.4, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'skater-hold',
    name: 'Patineur tenu',
    type: 'balance',
    zones: ['hips'],
    level: 2,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Plie le genou d’appui, sur le pied', 'Jambe libre en arrière, sans appui', 'Penche le buste, bras en balancier'],
    mistakes: ['Laisser le genou rentrer', 'Arrondir le dos'],
    easier: { text: 'Touche le sol du pied libre, mur proche' },
    harder: { text: 'Descends plus bas, sans poser le pied' },
    figure: {
      view: 'side',
      keyframes: [skater1, skater2],
      targets: [{ bone: 'thighNear', from: 0, to: 0.5 }],
    },
  },
  {
    id: 'single-leg-eyes-closed',
    name: 'Équilibre yeux fermés',
    type: 'balance',
    zones: ['ankles'],
    level: 3,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning', 'evening'],
    cues: ['Ferme les yeux', 'Genou levé, bras croisés', 'Respire calmement'],
    mistakes: ['Verrouiller le genou d’appui', 'Se pencher pour se rattraper'],
    easier: { text: 'Yeux ouverts, mur à portée de main', exerciseId: 'single-leg-stand' },
    harder: { text: 'Tourne la tête en équilibre', exerciseId: 'head-turns-balance' },
    figure: {
      view: 'side',
      keyframes: [closed1, closed2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'single-leg-deadlift',
    name: 'Soulevé de terre sur une jambe',
    type: 'balance',
    zones: ['hips', 'legs'],
    level: 3,
    equipment: [],
    unilateral: true,
    durationSec: 40,
    ambiances: ['morning'],
    cues: ['Jambe libre dans l’axe du dos', 'Genou d’appui à peine fléchi', 'Bascule depuis les hanches'],
    mistakes: ['Arrondir le dos', 'Ouvrir la hanche vers le côté'],
    easier: { text: 'Touches au sol, une main sur un mur', exerciseId: 'single-leg-reach' },
    harder: { text: 'Ajoute une charge légère, bras tendus' },
    figure: {
      view: 'side',
      keyframes: [deadlift1, deadlift2],
      targets: [{ bone: 'thighNear' }],
    },
  },
  {
    id: 'head-turns-balance',
    name: 'Équilibre en tournant la tête',
    type: 'balance',
    zones: ['ankles', 'neck'],
    level: 3,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Tourne la tête d’un côté, puis l’autre', 'Cou long, épaules basses', 'Garde le buste bien stable'],
    mistakes: ['Tourner tout le buste', 'Tourner la tête trop vite'],
    easier: { text: 'Regarde un point fixe, mur à portée', exerciseId: 'single-leg-stand' },
    harder: { text: 'Lance une balle en équilibre', exerciseId: 'ball-toss-balance' },
    figure: {
      view: 'front',
      keyframes: [head1, head2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'ball-toss-balance',
    name: 'Lancer de balle sur une jambe',
    type: 'balance',
    zones: ['ankles'],
    level: 3,
    equipment: ['ball'],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Lance la balle vers le haut', 'Rattrape-la bras tendus', 'Genou levé, appui stable'],
    mistakes: ['Faire un pas pour rattraper', 'Crisper les épaules'],
    easier: { text: 'Tourne seulement la tête, mur proche', exerciseId: 'head-turns-balance' },
    harder: { text: 'Passe la balle autour de la taille' },
    figure: {
      view: 'side',
      keyframes: [toss1, toss2],
      targets: [{ bone: 'shinNear', from: 0.6, to: 1 }, { bone: 'footNear' }],
    },
  },
  {
    id: 'hop-and-stick',
    name: 'Saut et réception sur une jambe',
    type: 'balance',
    zones: ['ankles', 'legs'],
    level: 4,
    equipment: [],
    unilateral: true,
    durationSec: 30,
    ambiances: ['morning'],
    cues: ['Saute léger, vers l’avant', 'Réceptionne-toi genou fléchi', 'Genou dans l’axe du pied'],
    mistakes: ['Atterrir genou tendu', 'Laisser le genou rentrer'],
    easier: { text: 'Monte sur la pointe, chaise à portée', exerciseId: 'single-leg-heel-raise' },
    harder: { text: 'Saute plus loin, tiens 3 secondes' },
    figure: {
      view: 'side',
      keyframes: [hop1, hop2],
      targets: [{ bone: 'shinNear', from: 0.4, to: 1 }, { bone: 'footNear' }, { bone: 'thighNear', from: 0.5, to: 1 }],
      arrow: { from: { x: 130, y: 40 }, to: { x: 170, y: 40 } },
    },
  },
]
