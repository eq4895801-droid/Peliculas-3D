import type {
  HumanPose,
  PuppyChapter,
  PuppyFrameState,
  PuppySfxCue,
  PuppySubtitle,
} from './puppyTypes';
import {
  BATH_CENTER,
  BOWL_POS,
  DOOR_PASS_X,
  DRY_POS,
  FLOOR_Y,
  TRASH_POS,
  YARD_CRY_POS,
} from './puppyWorld';

export const PUPPY_DURATION = 130;

export const PUPPY_CHAPTERS: PuppyChapter[] = [
  { id: 'basura', index: 1, title: 'Buscando comida', startTime: 0, endTime: 16 },
  { id: 'rescate', index: 2, title: 'El buen hombre', startTime: 16, endTime: 30 },
  { id: 'llanto', index: 3, title: 'El encuentro', startTime: 30, endTime: 48 },
  { id: 'discusion', index: 4, title: 'La tormenta', startTime: 48, endTime: 66 },
  { id: 'hogar', index: 5, title: 'Bienvenido', startTime: 66, endTime: 82 },
  { id: 'bano', index: 6, title: 'Baño y secador', startTime: 82, endTime: 103 },
  { id: 'nombre', index: 7, title: 'Dobi', startTime: 103, endTime: 115 },
  { id: 'diez', index: 8, title: 'Diez años después', startTime: 115, endTime: PUPPY_DURATION },
];

export const PUPPY_SUBTITLES: PuppySubtitle[] = [
  {
    id: 's1',
    startTime: 0.8,
    endTime: 8.2,
    speaker: 'Narrador',
    text: 'Había un perrito chiquito, blanco y crespo, que salía todos los días con hambre porque nadie le daba comida.',
    voiceRole: 'narrator',
  },
  {
    id: 's2',
    startTime: 8.6,
    endTime: 14.8,
    speaker: 'Narrador',
    text: 'Rompía bolsas de basura buscando restos para poder alimentarse.',
    voiceRole: 'narrator',
  },
  {
    id: 's3',
    startTime: 16.5,
    endTime: 25.0,
    speaker: 'Narrador',
    text: 'Un hombre lo vio solito y lo dejó en el patio de una casa donde sabía que lo cuidarían bien.',
    voiceRole: 'narrator',
  },
  {
    id: 's4',
    startTime: 30.8,
    endTime: 37.0,
    speaker: 'Narrador',
    text: 'Pasaron las horas… el dueño escuchó llorar al perrito y salió a buscarlo.',
    voiceRole: 'narrator',
  },
  {
    id: 's5',
    startTime: 40.5,
    endTime: 46.2,
    speaker: 'Narrador',
    text: 'Al verlo tan tierno, le gustó y entró a avisarle a su mamá.',
    voiceRole: 'narrator',
  },
  {
    id: 's6',
    startTime: 48.2,
    endTime: 52.0,
    speaker: 'Hijo',
    text: 'Mamá, encontré un perrito chiquito, color blanco y crespo.',
    voiceRole: 'son_excited',
  },
  {
    id: 's7',
    startTime: 52.3,
    endTime: 55.6,
    speaker: 'Mamá',
    text: '¡¡No!! ¡¡No quiero tener ningún perro más!!',
    voiceRole: 'mom_angry',
  },
  {
    id: 's8',
    startTime: 55.9,
    endTime: 61.2,
    speaker: 'Hijo',
    text: '¡¡Mamá, entra al perrito porque se va a largar la lluvia y se va a morir afuera!!',
    voiceRole: 'son_plead',
  },
  {
    id: 's9',
    startTime: 61.6,
    endTime: 64.8,
    speaker: 'Mamá',
    text: 'Bueno… ven a buscarlo para verlo.',
    voiceRole: 'mom_reluctant',
  },
  {
    id: 's10',
    startTime: 66.5,
    endTime: 74.0,
    speaker: 'Narrador',
    text: 'Al empezar la lluvia, salió a buscarlo y se lo mostró a su mamá.',
    voiceRole: 'narrator',
  },
  {
    id: 's11',
    startTime: 76.2,
    endTime: 81.2,
    speaker: 'Mamá',
    text: 'Oh, qué cosita más linda… ya tienes un hogar.',
    voiceRole: 'mom_warm',
  },
  {
    id: 's12',
    startTime: 82.8,
    endTime: 89.2,
    speaker: 'Narrador',
    text: 'La mamá lo puso en la bañera y lo frotó con su esponja.',
    voiceRole: 'narrator',
  },
  {
    id: 's13',
    startTime: 89.6,
    endTime: 93.4,
    speaker: 'Narrador',
    text: 'Lo enjuagó con agua tibiecita hasta dejarlo bien blanco.',
    voiceRole: 'narrator',
  },
  {
    id: 's14',
    startTime: 93.8,
    endTime: 97.6,
    speaker: 'Narrador',
    text: 'Y lo secó suavemente con el secador antes de darle comida.',
    voiceRole: 'narrator',
  },
  {
    id: 's15',
    startTime: 108.0,
    endTime: 111.0,
    speaker: 'Hija',
    text: 'El perrito se va a llamar Dobi.',
    voiceRole: 'daughter_happy',
  },
  {
    id: 's16',
    startTime: 111.4,
    endTime: 114.6,
    speaker: 'Mamá',
    text: '¡Dobi! Qué lindo nombre, me encanta.',
    voiceRole: 'mom_warm',
  },
  {
    id: 's17',
    startTime: 116.0,
    endTime: 125.5,
    speaker: 'Narrador',
    text: 'Pasaron diez años. Dobi creció sano y fuerte… y sigue feliz junto a ellos hasta los días de hoy.',
    voiceRole: 'narrator',
  },
];

export const PUPPY_SFX_CUES: PuppySfxCue[] = [
  { id: 'tr1', time: 8.4, type: 'trash_rustle' },
  { id: 'tr2', time: 11.4, type: 'trash_rustle' },
  { id: 'wh1', time: 30.6, type: 'puppy_whimper' },
  { id: 'dl1', time: 34.4, type: 'door_latch' },
  { id: 'dr1', time: 34.7, type: 'door_open' },
  { id: 'dl2', time: 45.2, type: 'door_latch' },
  { id: 'dr2', time: 45.6, type: 'door_open' },
  { id: 'th1', time: 55.4, type: 'thunder_distant' },
  { id: 'dl3', time: 66.2, type: 'door_latch' },
  { id: 'dr3', time: 66.5, type: 'door_open' },
  { id: 'th2', time: 67.6, type: 'thunder_distant' },
  { id: 'dl4', time: 74.5, type: 'door_latch' },
  { id: 'bt1', time: 84.0, type: 'bath_splash' },
  { id: 'sp1', time: 85.2, type: 'sponge_scrub' },
  { id: 'sp2', time: 87.2, type: 'sponge_scrub' },
  { id: 'sh1', time: 89.6, type: 'shower_rinse' },
  { id: 'hd1', time: 93.8, type: 'hairdryer_hum' },
  { id: 'kb1', time: 98.4, type: 'eating_kibble' },
  { id: 'kb2', time: 100.6, type: 'eating_kibble' },
  // Daughter enters through door using doorknob
  { id: 'dl5', time: 104.3, type: 'door_latch' },
  { id: 'dr5', time: 104.7, type: 'door_open' },
  { id: 'dl6', time: 106.8, type: 'door_latch' },
  { id: 'bk0', time: 111.8, type: 'puppy_happy_bark' },
  { id: 'mu1', time: 114.6, type: 'finale_music' },
  { id: 'bk1', time: 118.5, type: 'puppy_happy_bark' },
  { id: 'bk2', time: 124.5, type: 'puppy_happy_bark' },
];

export function getActivePuppyChapter(t: number): PuppyChapter {
  for (let i = PUPPY_CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= PUPPY_CHAPTERS[i].startTime) return PUPPY_CHAPTERS[i];
  }
  return PUPPY_CHAPTERS[0];
}

export function getActivePuppySubtitle(t: number): PuppySubtitle | null {
  for (const s of PUPPY_SUBTITLES) {
    if (t >= s.startTime && t <= s.endTime) return s;
  }
  return null;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));
const smooth = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
const faceYaw = (dx: number, dz: number) => Math.atan2(dx, dz);

const makeIdleHuman = (x: number, y: number, z: number, yaw: number, bobOffset: number, visible = true): HumanPose => ({
  x,
  y,
  z,
  yaw,
  walkSpeed: 0,
  armCarry: 0,
  armReach: 0,
  grabKnob: 0,
  bathProp: 'none',
  headPitch: 0,
  headYaw: 0,
  mouthOpen: 0, // Driven strictly in real time by PuppyAudioEngine.getActiveSpeaker()!
  mood: 'neutral',
  visible,
  bobOffset,
});

export function evaluatePuppyStoryAt(t: number): PuppyFrameState {
  const state: PuppyFrameState = {
    puppy: {
      x: TRASH_POS.x,
      y: 0.08,
      z: TRASH_POS.z + 0.5,
      yaw: 0.3,
      pitch: 0,
      walkSpeed: 0,
      sitBlend: 0,
      crying: false,
      eating: false,
      wagSpeed: 2.2,
      headPitch: 0,
      headYaw: 0,
      mouthOpen: 0,
      cleanliness: 0,
      scale: 0.62,
      wetSheen: 0,
      visible: true,
    },
    son: makeIdleHuman(DOOR_PASS_X, FLOOR_Y, -3.2, 0, 0, true),
    mom: makeIdleHuman(6.45, FLOOR_Y, -4.15, -0.6, 1.3, true),
    daughter: makeIdleHuman(2.4, 0, 1.8, Math.PI, 3.1, false),
    stranger: {
      ...makeIdleHuman(-14, 0.08, 3.1, Math.PI / 2, 2.4, false),
      mood: 'tender',
    },
    doorOpen: 0,
    stormAmount: 0,
    rainIntensity: 0,
    lightningFlash: 0,
    dayProgress: 0.08,
    bathBubbles: 0,
    bathPhase: 'none',
    interiorView: 0,
    kibbleLevel: 1,
    trashRummage: 0,
    camPos: [-3.0, 2.2, 7.6],
    camTarget: [TRASH_POS.x, 0.4, TRASH_POS.z],
    camCut: 'intro',
  };

  // =========================================================================
  // SCENE 1 (0..16s): Tiny curly white puppy exits old house & digs in trash
  // =========================================================================
  if (t < 16) {
    state.dayProgress = lerp(0.08, 0.16, t / 16);
    if (t < 7.2) {
      const k = smooth(t, 0, 7.2);
      state.puppy.x = lerp(-10.2, TRASH_POS.x + 0.12, k);
      state.puppy.z = lerp(1.6, TRASH_POS.z + 0.45, k);
      state.puppy.yaw = faceYaw(TRASH_POS.x - -10.2, TRASH_POS.z - 1.6);
      state.puppy.walkSpeed = 12.2;
      state.puppy.headPitch = 0.22;
      state.camPos = t < 3.6 ? [-6.5, 2.4, 8.6] : [-5.6, 0.9, 5.2];
      state.camTarget = [state.puppy.x, 0.36, state.puppy.z];
      state.camCut = t < 3.6 ? 's1_wide' : 's1_low';
    } else {
      state.puppy.x = TRASH_POS.x + 0.12;
      state.puppy.z = TRASH_POS.z + 0.56;
      state.puppy.yaw = Math.PI + Math.sin(t * 2.5) * 0.2;
      state.puppy.eating = true;
      state.puppy.headYaw = Math.sin(t * 5.6) * 0.25;
      state.trashRummage = 0.8 + Math.sin(t * 14) * 0.2;
      state.camPos = t < 12 ? [-3.4, 1.0, 4.8] : [-7.1, 0.78, 3.85];
      state.camTarget = [TRASH_POS.x + 0.05, 0.32, TRASH_POS.z + 0.15];
      state.camCut = t < 12 ? 's1_trash_a' : 's1_trash_b';
    }
    return state;
  }

  // =========================================================================
  // SCENE 2 (16..30s): Caring stranger picks puppy up & leaves him in caring yard
  // =========================================================================
  if (t < 30) {
    state.dayProgress = lerp(0.18, 0.35, (t - 16) / 14);
    state.stranger.visible = true;

    if (t < 19.6) {
      const k = smooth(t, 16, 19.6);
      state.stranger.x = lerp(-9.6, TRASH_POS.x - 0.15, k);
      state.stranger.z = 3.15;
      state.stranger.yaw = faceYaw(1, 0);
      state.stranger.walkSpeed = 9.2;
      state.puppy.x = TRASH_POS.x + 0.2;
      state.puppy.z = TRASH_POS.z + 0.52;
      state.puppy.yaw = -0.9;
      state.camPos = [-2.5, 2.2, 8.0];
      state.camTarget = [state.stranger.x + 1.0, 0.9, 2.7];
      state.camCut = 's2_approach';
    } else if (t < 25.5) {
      const k = smooth(t, 19.6, 25.2);
      const sx = lerp(TRASH_POS.x, YARD_CRY_POS.x - 0.15, k);
      const sz = lerp(3.15, 2.3, smooth(t, 19.6, 23.8)) - smooth(t, 23.2, 25.5) * 1.1;
      state.stranger.x = sx;
      state.stranger.z = sz;
      state.stranger.yaw = t < 23.2 ? faceYaw(1, -0.1) : faceYaw(0.15, -1);
      state.stranger.walkSpeed = 9.4;
      state.stranger.armCarry = 1.0;
      state.stranger.headPitch = 0.22;

      state.puppy.x = sx + Math.sin(state.stranger.yaw) * 0.42;
      state.puppy.z = sz + Math.cos(state.stranger.yaw) * 0.42;
      state.puppy.y = 1.1;
      state.puppy.yaw = state.stranger.yaw + Math.PI * 0.35;

      state.camPos = [lerp(-1.5, 4.6, k), 2.3, 8.1];
      state.camTarget = [sx + 0.4, 1.0, sz];
      state.camCut = 's2_carry';
    } else {
      state.stranger.x = lerp(YARD_CRY_POS.x - 0.15, 11.8, smooth(t, 26.2, 30));
      state.stranger.z = lerp(1.2, 3.2, smooth(t, 25.6, 27.6));
      state.stranger.yaw = faceYaw(1, 0.2);
      state.stranger.walkSpeed = t > 26.2 ? 9.8 : 0;
      state.stranger.armReach = t < 26.2 ? 1 - (t - 25.5) * 1.3 : 0;

      state.puppy.x = YARD_CRY_POS.x;
      state.puppy.z = YARD_CRY_POS.z;
      state.puppy.y = 0.04;
      state.puppy.sitBlend = 0.85;
      state.puppy.yaw = 0.4;
      state.puppy.crying = t > 27.8;

      state.camPos = [4.9, 1.7, 4.5];
      state.camTarget = [YARD_CRY_POS.x + 0.6, 0.7, YARD_CRY_POS.z];
      state.camCut = 's2_leave';
    }
    return state;
  }

  // =========================================================================
  // SCENE 3 (30..48s): Owner with glasses hears crying, uses doorknob, exits, returns & closes door!
  // =========================================================================
  if (t < 48) {
    state.dayProgress = lerp(0.42, 0.6, (t - 30) / 18);
    state.stormAmount = lerp(0.1, 0.34, (t - 30) / 18);
    state.puppy.x = YARD_CRY_POS.x;
    state.puppy.z = YARD_CRY_POS.z;
    state.puppy.y = 0.04;
    state.puppy.sitBlend = 0.92;
    state.puppy.crying = t < 41.2;

    if (t < 33.4) {
      state.puppy.yaw = 0.15;
      state.camPos = [3.75, 0.78, 2.35];
      state.camTarget = [YARD_CRY_POS.x, 0.32, YARD_CRY_POS.z];
      state.camCut = 's3_cry';
    } else if (t < 34.4) {
      const k = smooth(t, 33.4, 34.4);
      state.son.x = DOOR_PASS_X;
      state.son.z = lerp(-3.3, -2.06, k);
      state.son.yaw = 0;
      state.son.walkSpeed = 9.0;
      state.puppy.yaw = 0.25;
      state.camPos = [6.3, 1.85, 1.4];
      state.camTarget = [DOOR_PASS_X, 1.15, -1.5];
      state.camCut = 's3_to_door';
    } else if (t < 35.4) {
      state.son.x = DOOR_PASS_X;
      state.son.z = -2.06;
      state.son.yaw = 0;
      state.son.grabKnob = smooth(t, 34.4, 34.7) * (1 - smooth(t, 35.1, 35.4));
      state.doorOpen = smooth(t, 34.7, 35.4);
      state.puppy.yaw = 0.4;
      state.camPos = [6.3, 1.85, 1.4];
      state.camTarget = [DOOR_PASS_X, 1.15, -1.5];
      state.camCut = 's3_to_door';
    } else if (t < 39.2) {
      const passDoorK = smooth(t, 35.4, 36.6);
      const toPupK = smooth(t, 36.6, 39.0);
      if (t < 36.6) {
        state.son.x = DOOR_PASS_X;
        state.son.z = lerp(-2.06, -0.58, passDoorK);
        state.son.yaw = 0;
        state.son.walkSpeed = 9.2;
        state.doorOpen = 1.0;
      } else {
        state.son.x = lerp(DOOR_PASS_X, YARD_CRY_POS.x + 0.56, toPupK);
        state.son.z = lerp(-0.58, YARD_CRY_POS.z - 0.52, toPupK);
        state.son.yaw = faceYaw(YARD_CRY_POS.x - state.son.x, YARD_CRY_POS.z - state.son.z);
        state.son.walkSpeed = t < 39.0 ? 9.2 : 0;
        state.doorOpen = 1 - smooth(t, 36.8, 37.9);
      }
      state.son.mood = t > 38.6 ? 'happy' : 'worried';
      state.puppy.yaw = faceYaw(state.son.x - YARD_CRY_POS.x, state.son.z - YARD_CRY_POS.z);
      state.camPos = [1.45, 1.68, 3.35];
      state.camTarget = [YARD_CRY_POS.x + 0.45, 0.95, YARD_CRY_POS.z - 0.3];
      state.camCut = 's3_son_out';
    } else if (t < 42.6) {
      state.son.x = YARD_CRY_POS.x + 0.56;
      state.son.z = YARD_CRY_POS.z - 0.52;
      state.son.yaw = faceYaw(YARD_CRY_POS.x - state.son.x, YARD_CRY_POS.z - state.son.z);
      state.son.armReach = 0.72;
      state.son.headPitch = 0.38;
      state.son.mood = 'happy';
      state.puppy.yaw = faceYaw(state.son.x - YARD_CRY_POS.x, state.son.z - YARD_CRY_POS.z);
      state.camPos = [1.9, 1.48, 2.35];
      state.camTarget = [YARD_CRY_POS.x + 0.35, 1.04, YARD_CRY_POS.z - 0.25];
      state.camCut = 's3_glasses_cu';
    } else if (t < 45.2) {
      const k = smooth(t, 42.6, 45.0);
      state.son.x = lerp(YARD_CRY_POS.x + 0.56, DOOR_PASS_X, k);
      state.son.z = lerp(YARD_CRY_POS.z - 0.52, -0.68, k);
      state.son.yaw = faceYaw(DOOR_PASS_X - (YARD_CRY_POS.x + 0.56), -0.68 - (YARD_CRY_POS.z - 0.52));
      state.son.walkSpeed = t < 45.0 ? 9.6 : 0;
      state.son.mood = 'happy';
      state.puppy.yaw = faceYaw(state.son.x - YARD_CRY_POS.x, state.son.z - YARD_CRY_POS.z);
      state.camPos = [5.8, 1.9, 2.6];
      state.camTarget = [DOOR_PASS_X, 1.12, -1.2];
      state.camCut = 's3_return_door';
    } else if (t < 46.2) {
      state.son.x = DOOR_PASS_X;
      state.son.z = -0.68;
      state.son.yaw = Math.PI;
      state.son.grabKnob = smooth(t, 45.2, 45.6) * (1 - smooth(t, 46.0, 46.2));
      state.doorOpen = smooth(t, 45.6, 46.2);
      state.puppy.yaw = 0.5;
      state.camPos = [5.8, 1.9, 2.6];
      state.camTarget = [DOOR_PASS_X, 1.12, -1.2];
      state.camCut = 's3_return_door';
    } else {
      const k = smooth(t, 46.2, 47.4);
      state.son.x = DOOR_PASS_X;
      state.son.z = lerp(-0.68, -2.55, k);
      state.son.yaw = Math.PI;
      state.son.walkSpeed = t < 47.4 ? 9.4 : 0;
      state.doorOpen = 1 - smooth(t, 47.3, 47.95);
      state.son.grabKnob = t > 47.3 && t < 47.9 ? 0.8 : 0;
      state.puppy.yaw = 0.5;
      state.camPos = [5.8, 1.9, 2.6];
      state.camTarget = [DOOR_PASS_X, 1.12, -1.4];
      state.camCut = 's3_return_door';
    }
    return state;
  }

  // =========================================================================
  // SCENE 4 (48..66s): Indoor conversation — when MOM speaks for FIRST time,
  // camera cuts cleanly INSIDE directly framing ONLY HER (zero wall clipping)!
  // =========================================================================
  if (t < 66) {
    state.interiorView = 1;
    state.dayProgress = 0.64;
    state.stormAmount = smooth(t, 49, 63);
    state.rainIntensity = smooth(t, 60, 66) * 0.55;
    state.lightningFlash =
      t > 55.2 && t < 55.55 ? Math.sin(((t - 55.2) / 0.35) * Math.PI) : 0;

    state.puppy.x = YARD_CRY_POS.x;
    state.puppy.z = YARD_CRY_POS.z;
    state.puppy.y = 0.04;
    state.puppy.sitBlend = 0.95;
    state.puppy.crying = true;
    state.puppy.yaw = faceYaw(4.7 - YARD_CRY_POS.x, -1.4 - YARD_CRY_POS.z);

    state.son.x = 5.05;
    state.son.z = -3.45;
    state.son.yaw = faceYaw(6.6 - 5.05, -4.15 - -3.45);
    state.mom.x = 6.6;
    state.mom.z = -4.15;
    state.mom.yaw = faceYaw(5.05 - 6.6, -3.45 - -4.15);

    if (t < 52.1) {
      state.son.mood = 'happy';
      state.mom.mood = 'neutral';
      state.camPos = [6.35, 1.66, -2.05];
      state.camTarget = [5.12, 1.46, -3.48];
      state.camCut = 's4_son_tell';
    } else if (t < 55.7) {
      // EXACT SOLO INDOOR PORTRAIT OF MOM ONLY when she speaks for the FIRST time!
      state.son.mood = 'worried';
      state.mom.mood = 'angry';
      state.mom.armReach = 0.36 + Math.sin(t * 11) * 0.1;
      state.camPos = [6.02, 1.56, -2.58]; // Inside living room, framing ONLY Mother!
      state.camTarget = [6.6, 1.46, -4.15];
      state.camCut = 's4_mom_solo_first';
    } else if (t < 61.4) {
      state.son.mood = 'worried';
      state.son.armReach = 0.65;
      state.mom.mood = 'worried';
      state.camPos = [6.25, 1.64, -2.1];
      state.camTarget = [5.1, 1.46, -3.45];
      state.camCut = 's4_son_plead';
    } else {
      state.son.mood = 'happy';
      state.mom.mood = 'neutral';
      state.camPos = [6.2, 1.68, -1.65];
      state.camTarget = [5.9, 1.38, -3.8];
      state.camCut = 's4_mom_ok';
    }
    return state;
  }

  // =========================================================================
  // SCENE 5 (66..82s): Pouring rain rescue through door -> Mom holds & welcomes him
  // =========================================================================
  if (t < 82) {
    state.stormAmount = lerp(1.0, 0.72, smooth(t, 76, 82));
    state.rainIntensity = lerp(0.95, 0.55, smooth(t, 76, 82));
    state.lightningFlash =
      t > 67.3 && t < 67.6 ? Math.sin(((t - 67.3) / 0.3) * Math.PI) : 0;

    state.mom.x = 6.55;
    state.mom.z = -3.95;
    state.mom.yaw = faceYaw(4.8 - 6.55, -2.5 - -3.95);

    if (t < 67.0) {
      state.son.x = DOOR_PASS_X;
      state.son.z = -2.06;
      state.son.yaw = 0;
      state.son.grabKnob = smooth(t, 66.0, 66.4) * (1 - smooth(t, 66.8, 67.0));
      state.doorOpen = smooth(t, 66.4, 67.0);
      state.puppy.x = YARD_CRY_POS.x;
      state.puppy.z = YARD_CRY_POS.z;
      state.puppy.y = 0.04;
      state.puppy.sitBlend = 0.9;
      state.puppy.crying = true;
      state.puppy.wetSheen = 0.78;
      state.camPos = [1.6, 1.9, 4.1];
      state.camTarget = [DOOR_PASS_X - 0.6, 1.0, -0.5];
      state.camCut = 's5_rain_rescue';
    } else if (t < 69.4) {
      state.doorOpen = 1.0;
      state.son.x = t < 67.8 ? DOOR_PASS_X : lerp(DOOR_PASS_X, YARD_CRY_POS.x + 0.35, smooth(t, 67.8, 69.2));
      state.son.z = t < 67.8 ? lerp(-2.06, -0.58, smooth(t, 67.0, 67.8)) : lerp(-0.58, YARD_CRY_POS.z - 0.35, smooth(t, 67.8, 69.2));
      state.son.yaw = faceYaw(YARD_CRY_POS.x - state.son.x, YARD_CRY_POS.z - state.son.z);
      state.son.walkSpeed = 10.6;
      state.puppy.x = YARD_CRY_POS.x;
      state.puppy.z = YARD_CRY_POS.z;
      state.puppy.y = 0.04;
      state.puppy.sitBlend = 0.9;
      state.puppy.crying = true;
      state.puppy.wetSheen = 0.82;
      state.camPos = [1.4, 1.9, 4.2];
      state.camTarget = [YARD_CRY_POS.x + 0.5, 0.92, YARD_CRY_POS.z - 0.4];
      state.camCut = 's5_rain_rescue';
    } else if (t < 75.2) {
      state.doorOpen = t < 74.2 ? 1.0 : 1 - smooth(t, 74.2, 75.1);
      state.interiorView = smooth(t, 72.0, 74.2);
      const sx =
        t < 71.8
          ? lerp(YARD_CRY_POS.x + 0.35, DOOR_PASS_X, smooth(t, 69.4, 71.8))
          : lerp(DOOR_PASS_X, 5.45, smooth(t, 72.8, 75.0));
      const sz =
        t < 71.8
          ? lerp(YARD_CRY_POS.z - 0.35, -0.58, smooth(t, 69.4, 71.8))
          : t < 72.8
            ? lerp(-0.58, -2.1, smooth(t, 71.8, 72.8))
            : lerp(-2.1, -3.55, smooth(t, 72.8, 75.0));
      state.son.x = sx;
      state.son.z = sz;
      state.son.yaw = t < 71.8 ? faceYaw(DOOR_PASS_X - YARD_CRY_POS.x, -0.58 - YARD_CRY_POS.z) : t < 72.8 ? Math.PI : faceYaw(5.45 - DOOR_PASS_X, -3.55 - -2.1);
      state.son.walkSpeed = t < 75.0 ? 9.4 : 0;
      state.son.armCarry = 1.0;
      state.son.mood = 'happy';

      state.puppy.x = sx + Math.sin(state.son.yaw) * 0.42;
      state.puppy.z = sz + Math.cos(state.son.yaw) * 0.42;
      state.puppy.y = 1.1;
      state.puppy.yaw = state.son.yaw + Math.PI * 0.4;
      state.puppy.wetSheen = 0.85;
      state.puppy.crying = false;
      state.puppy.wagSpeed = 6.5;

      state.camPos = t < 72.2 ? [4.6, 1.9, 3.6] : [6.2, 1.65, -1.55];
      state.camTarget = [sx + 0.15, 1.15, sz];
      state.camCut = t < 72.2 ? 's5_carry_in' : 's5_show_mom';
    } else {
      state.interiorView = 1;
      state.son.x = 5.15;
      state.son.z = -3.65;
      state.son.yaw = faceYaw(6.55 - 5.15, -3.95 - -3.65);
      state.son.mood = 'happy';

      state.mom.armCarry = 1.0;
      state.mom.mood = 'tender';
      state.mom.headPitch = 0.28;
      state.mom.yaw = faceYaw(5.5 - 6.55, -2.5 - -3.95);

      state.puppy.x = state.mom.x + Math.sin(state.mom.yaw) * 0.4;
      state.puppy.z = state.mom.z + Math.cos(state.mom.yaw) * 0.4;
      state.puppy.y = 1.09;
      state.puppy.yaw = state.mom.yaw + Math.PI;
      state.puppy.headPitch = -0.25;
      state.puppy.wagSpeed = 9.5;
      state.puppy.wetSheen = 0.45;

      state.camPos = [5.95, 1.56, -2.15];
      state.camTarget = [6.35, 1.24, -3.7];
      state.camCut = 's5_mom_love';
    }
    return state;
  }

  // =========================================================================
  // SCENE 6 (82..103s): 4-Stage Realistic Bath (pickup, sponge, shower, hairdryer) + kibble meal
  // =========================================================================
  if (t < 103) {
    state.interiorView = 1;
    state.stormAmount = lerp(0.5, 0.1, (t - 82) / 21);
    state.rainIntensity = lerp(0.24, 0, smooth(t, 82, 87));

    if (t < 84.8) {
      const k = smooth(t, 82.0, 83.8);
      state.bathPhase = 'pickup';
      state.mom.x = lerp(6.8, BATH_CENTER.x - 0.55, k);
      state.mom.z = lerp(-3.95, BATH_CENTER.z - 0.72, k);
      state.mom.yaw = faceYaw(BATH_CENTER.x - state.mom.x, BATH_CENTER.z - state.mom.z);
      state.mom.walkSpeed = t < 83.8 ? 8.8 : 0;
      state.mom.armCarry = t < 84.0 ? 1.0 : 0;
      state.mom.armReach = t >= 84.0 ? 0.75 : 0;
      state.mom.mood = 'happy';

      if (t < 84.0) {
        state.puppy.x = state.mom.x + Math.sin(state.mom.yaw) * 0.4;
        state.puppy.z = state.mom.z + Math.cos(state.mom.yaw) * 0.4;
        state.puppy.y = 1.09;
        state.puppy.yaw = state.mom.yaw + Math.PI * 0.4;
      } else {
        const dropK = smooth(t, 84.0, 84.7);
        state.puppy.x = lerp(state.mom.x + 0.2, BATH_CENTER.x, dropK);
        state.puppy.z = lerp(state.mom.z + 0.3, BATH_CENTER.z, dropK);
        state.puppy.y = lerp(1.08, FLOOR_Y + 0.42, dropK);
        state.puppy.sitBlend = 0.4;
      }
      state.puppy.wetSheen = 0.5;
      state.son.x = BATH_CENTER.x + 1.05;
      state.son.z = BATH_CENTER.z - 0.85;
      state.son.yaw = faceYaw(BATH_CENTER.x - state.son.x, BATH_CENTER.z - state.son.z);
      state.son.mood = 'happy';

      state.camPos = [BATH_CENTER.x - 0.6, 1.85, -1.55];
      state.camTarget = [BATH_CENTER.x - 0.15, 0.85, BATH_CENTER.z];
      state.camCut = 's6_bath_pick';
    } else if (t < 89.5) {
      state.bathPhase = 'sponge';
      state.bathBubbles = smooth(t, 84.8, 86.2);
      state.mom.x = BATH_CENTER.x - 0.55;
      state.mom.z = BATH_CENTER.z - 0.72;
      state.mom.yaw = faceYaw(BATH_CENTER.x - state.mom.x, BATH_CENTER.z - state.mom.z);
      state.mom.bathProp = 'sponge';
      state.mom.headPitch = 0.36;
      state.mom.mood = 'happy';

      state.puppy.x = BATH_CENTER.x;
      state.puppy.y = FLOOR_Y + 0.42;
      state.puppy.z = BATH_CENTER.z;
      state.puppy.yaw = Math.sin(t * 1.8) * 0.35;
      state.puppy.sitBlend = 0.45;
      state.puppy.cleanliness = lerp(0.05, 0.45, smooth(t, 85.0, 89.5));
      state.puppy.wetSheen = 0.88;
      state.puppy.wagSpeed = 7.5;

      state.son.x = BATH_CENTER.x + 1.05;
      state.son.z = BATH_CENTER.z - 0.85;
      state.son.yaw = faceYaw(BATH_CENTER.x - state.son.x, BATH_CENTER.z - state.son.z);
      state.son.mood = 'happy';

      state.camPos = [BATH_CENTER.x - 0.2, 1.66, -1.65];
      state.camTarget = [BATH_CENTER.x, 0.8, BATH_CENTER.z];
      state.camCut = 's6_sponge';
    } else if (t < 93.5) {
      state.bathPhase = 'rinse';
      state.bathBubbles = lerp(0.8, 0.15, smooth(t, 89.5, 93.5));
      state.mom.x = BATH_CENTER.x - 0.55;
      state.mom.z = BATH_CENTER.z - 0.72;
      state.mom.yaw = faceYaw(BATH_CENTER.x - state.mom.x, BATH_CENTER.z - state.mom.z);
      state.mom.bathProp = 'shower';
      state.mom.headPitch = 0.34;
      state.mom.mood = 'happy';

      state.puppy.x = BATH_CENTER.x;
      state.puppy.y = FLOOR_Y + 0.42;
      state.puppy.z = BATH_CENTER.z;
      state.puppy.yaw = Math.sin(t * 2.2) * 0.28;
      state.puppy.sitBlend = 0.4;
      state.puppy.cleanliness = lerp(0.45, 1.0, smooth(t, 89.5, 93.0));
      state.puppy.wetSheen = 0.96;
      state.puppy.wagSpeed = 8.5;

      state.son.x = BATH_CENTER.x + 1.05;
      state.son.z = BATH_CENTER.z - 0.85;
      state.son.yaw = faceYaw(BATH_CENTER.x - state.son.x, BATH_CENTER.z - state.son.z);
      state.son.mood = 'happy';

      state.camPos = [BATH_CENTER.x + 0.28, 1.66, -1.65];
      state.camTarget = [BATH_CENTER.x, 0.84, BATH_CENTER.z];
      state.camCut = 's6_rinse';
    } else if (t < 97.6) {
      state.bathPhase = 'dry';
      state.bathBubbles = 0;
      state.mom.x = DRY_POS.x - 0.58;
      state.mom.z = DRY_POS.z - 0.52;
      state.mom.yaw = faceYaw(DRY_POS.x - state.mom.x, DRY_POS.z - state.mom.z);
      state.mom.bathProp = 'hairdryer';
      state.mom.headPitch = 0.3;
      state.mom.mood = 'happy';

      state.puppy.x = DRY_POS.x;
      state.puppy.y = DRY_POS.y;
      state.puppy.z = DRY_POS.z;
      state.puppy.yaw = -0.35 + Math.sin(t * 2.8) * 0.15;
      state.puppy.sitBlend = 0.55;
      state.puppy.cleanliness = 1.0;
      state.puppy.wetSheen = lerp(0.95, 0.04, smooth(t, 93.6, 97.4));
      state.puppy.wagSpeed = 11.0;

      state.son.x = DRY_POS.x + 1.15;
      state.son.z = DRY_POS.z - 0.72;
      state.son.yaw = faceYaw(DRY_POS.x - state.son.x, DRY_POS.z - state.son.z);
      state.son.mood = 'happy';

      state.camPos = [DRY_POS.x - 0.1, 1.62, -1.65];
      state.camTarget = [DRY_POS.x, 0.86, DRY_POS.z];
      state.camCut = 's6_dry';
    } else {
      state.bathPhase = 'none';
      state.puppy.cleanliness = 1.0;
      state.puppy.wetSheen = 0.04;
      state.puppy.x = BOWL_POS.x;
      state.puppy.y = FLOOR_Y;
      state.puppy.z = BOWL_POS.z + 0.28;
      state.puppy.yaw = Math.PI;
      state.puppy.eating = true;
      state.puppy.wagSpeed = 12.5;
      state.kibbleLevel = lerp(1.0, 0.2, smooth(t, 98.0, 102.6));

      state.mom.x = 5.4;
      state.mom.z = -3.9;
      state.mom.yaw = faceYaw(BOWL_POS.x - 5.4, BOWL_POS.z - -3.9);
      state.mom.mood = 'tender';

      state.son.x = 7.4;
      state.son.z = -3.8;
      state.son.yaw = faceYaw(BOWL_POS.x - 7.4, BOWL_POS.z - -3.8);
      state.son.mood = 'happy';

      state.camPos = [6.35, 1.24, -1.62];
      state.camTarget = [BOWL_POS.x, 0.42, BOWL_POS.z];
      state.camCut = 's6_food';
    }
    return state;
  }

  // =========================================================================
  // SCENE 7 (103..115s): NEW! Mother's Daughter (fair skin, darker golden wavy blonde hair + glasses)
  // opens the door with doorknob, enters cleanly through doorway, closes door behind her,
  // clean indoor camera avoiding ALL physical walls focuses right on her: "El perrito se va a llamar Dobi."
  // =========================================================================
  if (t < 115) {
    state.interiorView = smooth(t, 105.0, 106.5);
    state.dayProgress = 0.78;
    state.stormAmount = 0;
    state.rainIntensity = 0;

    // Dobi clean & happy near his bowl
    state.puppy.cleanliness = 1.0;
    state.puppy.wetSheen = 0.04;
    state.puppy.x = BOWL_POS.x;
    state.puppy.y = FLOOR_Y;
    state.puppy.z = BOWL_POS.z + 0.32;
    state.puppy.sitBlend = 0.7;
    state.puppy.wagSpeed = t > 108 ? 13.0 : 8.5;
    state.kibbleLevel = 0.2;

    state.mom.x = 6.95;
    state.mom.z = -4.05;
    state.mom.yaw = faceYaw(5.8 - 6.95, -2.95 - -4.05);
    state.mom.mood = t > 111.2 ? 'happy' : 'tender';

    state.son.x = 7.6;
    state.son.z = -3.45;
    state.son.yaw = faceYaw(5.8 - 7.6, -2.95 - -3.45);
    state.son.mood = 'happy';

    state.daughter.visible = true;
    state.daughter.mood = 'happy';

    if (t < 104.3) {
      // Daughter walks briskly along front stone path to closed door!
      const k = smooth(t, 103.0, 104.3);
      state.daughter.x = lerp(2.6, DOOR_PASS_X, k);
      state.daughter.y = 0.04;
      state.daughter.z = lerp(1.6, -0.68, k);
      state.daughter.yaw = faceYaw(DOOR_PASS_X - 2.6, -0.68 - 1.6);
      state.daughter.walkSpeed = 9.2;
      state.camPos = [5.85, 1.85, 2.35];
      state.camTarget = [DOOR_PASS_X - 0.3, 1.15, -1.0];
      state.camCut = 's7_daughter_approach';
    } else if (t < 105.4) {
      // Grabs brass doorknob outside & swings door INWARD!
      state.daughter.x = DOOR_PASS_X;
      state.daughter.y = FLOOR_Y;
      state.daughter.z = -0.68;
      state.daughter.yaw = Math.PI;
      state.daughter.grabKnob = smooth(t, 104.3, 104.7) * (1 - smooth(t, 105.1, 105.4));
      state.doorOpen = smooth(t, 104.7, 105.4);
      state.camPos = [5.85, 1.85, 2.35];
      state.camTarget = [DOOR_PASS_X, 1.15, -1.35];
      state.camCut = 's7_daughter_approach';
    } else if (t < 107.6) {
      // Enters cleanly straight through OPEN doorway & closes door shut behind her!
      const enterK = smooth(t, 105.4, 106.7);
      const stepInK = smooth(t, 106.7, 107.6);
      state.daughter.x = t < 106.7 ? DOOR_PASS_X : lerp(DOOR_PASS_X, 5.85, stepInK);
      state.daughter.y = FLOOR_Y;
      state.daughter.z = t < 106.7 ? lerp(-0.68, -2.18, enterK) : lerp(-2.18, -3.05, stepInK);
      state.daughter.yaw = t < 106.7 ? Math.PI : t < 107.1 ? 0 : faceYaw(6.95 - 5.85, -4.05 - -3.05);
      state.daughter.walkSpeed = t < 106.7 || t > 107.1 ? 9.0 : 0;
      state.doorOpen = t < 106.7 ? 1.0 : 1 - smooth(t, 106.7, 107.25);
      state.daughter.grabKnob = t > 106.7 && t < 107.2 ? 0.85 : 0;

      state.puppy.yaw = faceYaw(state.daughter.x - BOWL_POS.x, state.daughter.z - (BOWL_POS.z + 0.42));
      // Camera safely INSIDE living room avoiding front wall & doorway pillars completely!
      state.camPos = [7.45, 1.62, -1.8];
      state.camTarget = [5.6, 1.38, -2.9];
      state.camCut = 's7_daughter_inside';
    } else {
      // Daughter names Dobi! Clean unobstructed interior shot focused right on Daughter & glasses!
      state.daughter.x = 5.85;
      state.daughter.y = FLOOR_Y;
      state.daughter.z = -3.05;
      state.daughter.yaw = faceYaw(6.95 - 5.85, -4.05 - -3.05);
      state.daughter.headPitch = t < 110.8 ? 0.14 : 0.04;
      state.puppy.yaw = faceYaw(5.85 - BOWL_POS.x, -3.05 - (BOWL_POS.z + 0.42));

      if (t < 111.2) {
        state.camPos = [7.42, 1.56, -2.02]; // Clear indoor angle showing her face, darker golden wavy hair & glasses!
        state.camTarget = [5.85, 1.42, -3.05];
        state.camCut = 's7_daughter_speak';
      } else {
        // Pan cleanly to mother smiling & accepting "Dobi"!
        state.camPos = [6.35, 1.58, -2.05];
        state.camTarget = [6.75, 1.4, -3.85];
        state.camCut = 's7_mom_accept';
      }
    }
    return state;
  }

  // =========================================================================
  // SCENE 8 (115..130s): 10 YEARS LATER — Dobi grown healthy & strong (NOT old!) playing with ALL 3 family members!
  // =========================================================================
  state.dayProgress = 0.92;
  state.stormAmount = 0;
  state.rainIntensity = 0;
  state.interiorView = 0;
  state.doorOpen = 0.45;

  const playAng = (t - 115) * 0.88;
  const dogX = 4.2 + Math.cos(playAng) * 1.48;
  const dogZ = 0.5 + Math.sin(playAng) * 0.72;
  const dogVx = -Math.sin(playAng) * 1.48;
  const dogVz = Math.cos(playAng) * 0.72;

  state.puppy.x = dogX;
  state.puppy.z = dogZ;
  state.puppy.y = 0.03 + Math.abs(Math.sin(t * 8.2)) * 0.06;
  state.puppy.yaw = faceYaw(dogVx, dogVz);
  state.puppy.walkSpeed = 11.4;
  state.puppy.wagSpeed = 14.0;
  state.puppy.cleanliness = 1.0;
  state.puppy.scale = 1.0;

  state.son.x = 3.25;
  state.son.y = 0;
  state.son.z = -0.35;
  state.son.yaw = faceYaw(dogX - 3.25, dogZ - -0.35);
  state.son.mood = 'happy';

  state.mom.x = 4.55;
  state.mom.y = 0;
  state.mom.z = -0.45;
  state.mom.yaw = faceYaw(dogX - 4.55, dogZ - -0.45);
  state.mom.mood = 'happy';

  state.daughter.visible = true;
  state.daughter.x = 5.75;
  state.daughter.y = 0;
  state.daughter.z = -0.15;
  state.daughter.yaw = faceYaw(dogX - 5.75, dogZ - -0.15);
  state.daughter.mood = 'happy';

  const k = smooth(t, 115, PUPPY_DURATION);
  state.camPos = [lerp(6.8, 2.0, k), lerp(1.9, 3.5, k), lerp(5.2, 8.6, k)];
  state.camTarget = [4.4, 0.85, -0.05];
  state.camCut = 's8_finale';
  return state;
}
