import type { HumanPose } from '../puppyMovie/puppyTypes';
import type { CatChapter, CatFrameState, CatSfxCue, CatSubtitle } from './catTypes';
import {
  BACK_DOOR_X,
  CAT_BED_POS,
  CAT_BOWL_POS,
  DOBI_BED_POS,
  FLOOR_Y,
  FRONT_DOOR_X,
  HOUSE_BACK_Z,
  MATICO_POS,
  REAR_WINDOW_X,
  ROOF_SPOT,
  VET_TABLE_POS,
} from './catWorld';

export const CAT_DURATION = 156;

export const CAT_CHAPTERS: CatChapter[] = [
  { id: 'sin_hogar', index: 1, title: 'Sin hogar', startTime: 0, endTime: 14 },
  { id: 'encuentro', index: 2, title: 'El lamento', startTime: 14, endTime: 28 },
  { id: 'ventana', index: 3, title: 'La ventana', startTime: 28, endTime: 44 },
  { id: 'venda', index: 4, title: 'Venda', startTime: 44, endTime: 62 },
  { id: 'matico', index: 5, title: 'Hojas de matico', startTime: 62, endTime: 82 },
  { id: 'tejados', index: 6, title: 'Patio y techos', startTime: 82, endTime: 100 },
  { id: 'dobi', index: 7, title: 'Con Dobi', startTime: 100, endTime: 116 },
  { id: 'vet', index: 8, title: 'Veterinaria', startTime: 116, endTime: 134 },
  { id: 'regreso', index: 9, title: 'A casa', startTime: 134, endTime: 143 },
  { id: 'paseo', index: 10, title: 'Paseos', startTime: 143, endTime: CAT_DURATION },
];

export const CAT_SUBTITLES: CatSubtitle[] = [
  {
    id: 'c1',
    startTime: 0.8,
    endTime: 9.0,
    speaker: 'Narrador',
    text: 'Andaba un gato blanco con manchas negras y ojos medios verdes que estaba abandonado y no tenía casa.',
    voiceRole: 'narrator',
  },
  {
    id: 'c2',
    startTime: 14.4,
    endTime: 21.0,
    speaker: 'Narrador',
    text: 'Un día bajó al patio y Jaime notó que tenía una herida en la pierna trasera.',
    voiceRole: 'narrator',
  },
  {
    id: 'c3',
    startTime: 21.4,
    endTime: 27.2,
    speaker: 'Narrador',
    text: 'El gato lo miró fijo y empezó a quejarse afligido, como si estuviera hablando.',
    voiceRole: 'narrator',
  },
  {
    id: 'c4',
    startTime: 29.0,
    endTime: 32.8,
    speaker: 'Mamá',
    text: '¿Jaime, con quién estás hablando?',
    voiceRole: 'mom_curious',
  },
  {
    id: 'c5',
    startTime: 33.4,
    endTime: 36.2,
    speaker: 'Jaime',
    text: 'Con un gato.',
    voiceRole: 'jaime',
  },
  {
    id: 'c6',
    startTime: 36.8,
    endTime: 42.6,
    speaker: 'Mamá',
    text: '¿Y cómo va a ser un gato? ¡Parece una mujer borracha!',
    voiceRole: 'mom_funny',
  },
  {
    id: 'c7',
    startTime: 44.6,
    endTime: 51.6,
    speaker: 'Narrador',
    text: 'La mamá salió por la puerta, la cerró y fue al patio trasero a buscar al gatito.',
    voiceRole: 'narrator',
  },
  {
    id: 'c8',
    startTime: 53.0,
    endTime: 61.0,
    speaker: 'Narrador',
    text: 'Lo entró a la casa, le curó la pierna trasera y se la protegió con una venda.',
    voiceRole: 'narrator',
  },
  {
    id: 'c9',
    startTime: 62.6,
    endTime: 70.0,
    speaker: 'Narrador',
    text: 'Semanas después, la mamá salió al patio y sacó unas hojas frescas de matico.',
    voiceRole: 'narrator',
  },
  {
    id: 'c10',
    startTime: 71.2,
    endTime: 76.2,
    speaker: 'Narrador',
    text: 'Se las puso suavemente en la herida…',
    voiceRole: 'narrator',
  },
  {
    id: 'c11',
    startTime: 76.6,
    endTime: 81.4,
    speaker: 'Narrador',
    text: '¡Y después de tres días se curó por completo!',
    voiceRole: 'narrator',
  },
  {
    id: 'c12',
    startTime: 82.6,
    endTime: 91.0,
    speaker: 'Narrador',
    text: 'Dormía bajo el tejado del patio trasero, donde todos los días le dejaban comida y agua.',
    voiceRole: 'narrator',
  },
  {
    id: 'c13',
    startTime: 91.6,
    endTime: 99.0,
    speaker: 'Narrador',
    text: 'Siempre subía un rato a pasear por los techos y volvía a su camita.',
    voiceRole: 'narrator',
  },
  {
    id: 'c14',
    startTime: 100.8,
    endTime: 112.0,
    speaker: 'Narrador',
    text: 'Después de harto tiempo, la mamá lo entró a la casa. Allí estaba el perro Dobi caminando y descansando despierto en su cama.',
    voiceRole: 'narrator',
  },
  {
    id: 'c15',
    startTime: 116.8,
    endTime: 122.4,
    speaker: 'Narrador',
    text: 'Al otro día lo llevaron a la veterinaria.',
    voiceRole: 'narrator',
  },
  {
    id: 'c16',
    startTime: 122.8,
    endTime: 129.0,
    speaker: 'Veterinaria',
    text: 'Ya tiene sus vacunas al día. Aquí les dejo un frasquito de vitaminas para que siga fuerte.',
    voiceRole: 'vet_female',
  },
  {
    id: 'c17',
    startTime: 129.6,
    endTime: 133.2,
    speaker: 'Mamá',
    text: 'Muchas gracias, doctora.',
    voiceRole: 'mom_warm',
  },
  {
    id: 'c18',
    startTime: 134.8,
    endTime: 141.8,
    speaker: 'Narrador',
    text: 'Luego regresaron caminando a casa y lo entraron con mucho cariño.',
    voiceRole: 'narrator',
  },
  {
    id: 'c19',
    startTime: 144.0,
    endTime: 153.2,
    speaker: 'Narrador',
    text: 'Y de vez en cuando lo sacan a pasear con su correa afuera. Y sigue siendo muy feliz.',
    voiceRole: 'narrator',
  },
];

export const CAT_SFX_CUES: CatSfxCue[] = [
  { id: 'cs1', time: 21.8, type: 'cat_talk_cry' },
  { id: 'cs2', time: 25.4, type: 'cat_talk_cry' },
  { id: 'cd1', time: 44.3, type: 'door_latch' },
  { id: 'cd2', time: 44.6, type: 'door_open' },
  { id: 'cd3', time: 46.8, type: 'door_latch' },
  { id: 'cd4', time: 52.0, type: 'door_latch' },
  { id: 'cd5', time: 52.3, type: 'door_open' },
  { id: 'cb1', time: 57.6, type: 'bandage_wrap' },
  { id: 'cl1', time: 65.8, type: 'leaf_pick' },
  { id: 'cb2', time: 72.2, type: 'bandage_wrap' },
  { id: 'cm1', time: 77.6, type: 'cat_happy_meow' },
  { id: 'ce1', time: 86.2, type: 'eating_cat' },
  { id: 'cp1', time: 108.5, type: 'cat_purr' },
  { id: 'cv1', time: 121.0, type: 'vaccine_pop' },
  { id: 'cm2', time: 130.4, type: 'cat_happy_meow' },
  { id: 'cd6', time: 140.2, type: 'door_latch' },
  { id: 'cm3', time: 146.5, type: 'cat_happy_meow' },
  { id: 'mu1', time: 144.2, type: 'finale_music' },
];

export function getActiveCatChapter(t: number): CatChapter {
  for (let i = CAT_CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= CAT_CHAPTERS[i].startTime) return CAT_CHAPTERS[i];
  }
  return CAT_CHAPTERS[0];
}

export function getActiveCatSubtitle(t: number): CatSubtitle | null {
  for (const s of CAT_SUBTITLES) {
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
  mouthOpen: 0,
  mood: 'neutral',
  visible,
  bobOffset,
});

export function evaluateCatStoryAt(t: number): CatFrameState {
  const state: CatFrameState = {
    cat: {
      x: 5.5,
      y: 0.07,
      z: -8.8,
      yaw: 0,
      pitch: 0,
      walkSpeed: 0,
      limpAmount: 1.0,
      sitBlend: 0,
      sleepBlend: 0,
      eating: false,
      talking: false,
      headPitch: 0,
      headYaw: 0,
      mouthOpen: 0,
      tailWag: 2.2,
      woundVisible: true,
      bandageVisible: false,
      maticoVisible: false,
      collarVisible: false,
      visible: true,
    },
    jaime: makeIdleHuman(5.2, 0.06, -6.2, 0.2, 0, false),
    mom: makeIdleHuman(REAR_WINDOW_X, FLOOR_Y, -3.5, Math.PI, 1.3, false),
    vet: makeIdleHuman(22.0, 0.08, -3.4, 0, 2.1, false),
    dobi: {
      x: DOBI_BED_POS.x,
      y: FLOOR_Y + 0.05,
      z: DOBI_BED_POS.z,
      yaw: 0.6,
      pitch: 0,
      walkSpeed: 0,
      sitBlend: 0.85,
      crying: false,
      eating: false,
      wagSpeed: 4.5,
      headPitch: 0,
      headYaw: 0,
      mouthOpen: 0,
      cleanliness: 1.0,
      scale: 1.0,
      wetSheen: 0,
      visible: false,
    },
    frontDoorOpen: 0,
    backDoorOpen: 0,
    momAtWindow: false,
    maticoLeavesPicked: false,
    holdingLeaves: false,
    holdingVitamin: false,
    holdingSyringe: false,
    leashVisible: false,
    catFoodLevel: 1,
    catWaterLevel: 1,
    dayProgress: 0.12,
    zone: 'backyard',
    camPos: [8.5, 2.2, -10.8],
    camTarget: [5.5, 0.5, -8.8],
    camCut: 'c1_intro',
  };

  // SCENE 1 (0..14s): Abandoned white/black spotted cat with green eyes limping across yard at a natural steady pace
  if (t < 14) {
    const k = smooth(t, 0.2, 10.6);
    state.dayProgress = lerp(0.1, 0.2, t / 14);
    state.cat.x = lerp(-1.8, 5.0, k);
    state.cat.z = lerp(-9.6, -7.8, k);
    state.cat.yaw = faceYaw(6.8, 1.8);
    state.cat.walkSpeed = t < 10.5 ? 6.5 : 0;
    state.cat.limpAmount = 1.0;
    state.cat.woundVisible = true;
    state.cat.headYaw = t >= 10.6 ? Math.sin((t - 10.6) * 1.4) * 0.42 : 0;
    state.camPos = t < 7 ? [7.6, 1.45, -10.2] : [3.1, 0.82, -10.5];
    state.camTarget = [state.cat.x, 0.34, state.cat.z];
    state.camCut = t < 7 ? 'c1_wide' : 'c1_close_wound';
    return state;
  }

  // SCENE 2 (14..28s): Cat meets Jaime in backyard, stares right at him & "talks" afflicted!
  if (t < 28) {
    state.zone = 'backyard';
    state.dayProgress = 0.26;
    state.jaime.visible = true;
    state.jaime.x = 5.65;
    state.jaime.y = 0.07;
    state.jaime.z = -7.0;
    state.jaime.yaw = faceYaw(-0.4, -1.0);
    state.jaime.headPitch = 0.36;
    state.jaime.mood = 'worried';

    const k = smooth(t, 14, 17.6);
    state.cat.x = lerp(3.2, 5.15, k);
    state.cat.z = lerp(-9.35, -7.95, k);
    state.cat.yaw = t < 17.6 ? faceYaw(5.15 - 3.2, -7.95 - -9.35) : faceYaw(state.jaime.x - state.cat.x, state.jaime.z - state.cat.z);
    state.cat.walkSpeed = t < 17.6 ? 6.5 : 0;
    state.cat.sitBlend = t >= 17.6 ? 0.85 : 0;
    state.cat.talking = t >= 20.5;
    state.cat.headPitch = t >= 20.5 ? -0.35 : 0;
    state.cat.woundVisible = true;
    state.camPos = t < 20.5 ? [2.8, 1.45, -9.8] : [4.4, 0.72, -9.35];
    state.camTarget = t < 20.5 ? [5.35, 0.8, -7.5] : [state.cat.x, 0.34, state.cat.z];
    state.camCut = t < 20.5 ? 'c2_meet' : 'c2_talk';
    return state;
  }

  // SCENE 3 (28..44s): Mother peeks out REAR WINDOW: "¿Jaime con quién estás hablando?" -> "Con un gato" -> "¡Parece una mujer borracha!"
  if (t < 44) {
    state.zone = 'backyard';
    state.dayProgress = 0.32;
    state.jaime.visible = true;
    state.jaime.x = 5.65;
    state.jaime.y = 0.07;
    state.jaime.z = -7.0;
    state.jaime.yaw = t > 32.5 && t < 36.6 ? faceYaw(REAR_WINDOW_X - 5.65, HOUSE_BACK_Z - -7.0) : faceYaw(-0.4, -1.0);
    state.jaime.mood = 'happy';

    state.mom.visible = true;
    state.momAtWindow = true;
    state.mom.x = REAR_WINDOW_X;
    state.mom.y = FLOOR_Y + 0.02;
    state.mom.z = -3.95;
    state.mom.yaw = Math.PI;
    state.mom.mood = t > 36.5 ? 'happy' : 'worried';

    state.cat.x = 5.15;
    state.cat.z = -7.95;
    state.cat.yaw = faceYaw(state.jaime.x - 5.15, state.jaime.z - -7.95);
    state.cat.sitBlend = 0.9;
    state.cat.headPitch = -0.35;
    state.cat.woundVisible = true;

    if (t < 33.2) {
      state.camPos = [6.3, 1.85, -7.8];
      state.camTarget = [REAR_WINDOW_X, 1.62, HOUSE_BACK_Z];
      state.camCut = 'c3_mom_win';
    } else if (t < 36.6) {
      state.camPos = [4.0, 1.6, -8.5];
      state.camTarget = [5.65, 1.48, -7.0];
      state.camCut = 'c3_jaime';
    } else {
      state.camPos = [6.25, 1.8, -7.6];
      state.camTarget = [REAR_WINDOW_X, 1.62, HOUSE_BACK_Z];
      state.camCut = 'c3_mom_funny';
    }
    return state;
  }

  // SCENE 4 (44..62s): Mom exits back door (using doorknob), closes it, picks cat up, brings inside, heals & puts white bandage!
  if (t < 62) {
    state.dayProgress = 0.4;
    state.jaime.visible = true;
    state.mom.visible = true;

    if (t < 47.4) {
      state.zone = 'backyard';
      state.jaime.x = 5.65;
      state.jaime.y = 0.07;
      state.jaime.z = -7.0;
      state.jaime.yaw = faceYaw(-1, -0.4);
      state.cat.x = 5.15;
      state.cat.z = -7.95;
      state.cat.sitBlend = 0.9;
      state.cat.woundVisible = true;

      if (t < 45.0) {
        state.mom.x = BACK_DOOR_X;
        state.mom.z = -3.85;
        state.mom.yaw = Math.PI;
        state.mom.grabKnob = smooth(t, 44.2, 44.6) * (1 - smooth(t, 44.8, 45.0));
        state.backDoorOpen = smooth(t, 44.5, 45.0);
      } else {
        const k = smooth(t, 45.0, 47.4);
        state.mom.x = lerp(BACK_DOOR_X, 5.1, k);
        state.mom.z = lerp(-3.85, -7.3, k);
        state.mom.y = t < 45.6 ? FLOOR_Y : 0.07;
        state.mom.yaw = faceYaw(5.1 - BACK_DOOR_X, -7.3 - -3.85);
        state.mom.walkSpeed = t < 47.4 ? 8.0 : 0;
        state.backDoorOpen = 1 - smooth(t, 46.2, 47.0);
      }
      state.camPos = [2.2, 1.85, -9.8];
      state.camTarget = [4.7, 1.0, -6.4];
      state.camCut = 'c4_mom_out';
    } else if (t < 52.8) {
      // Mom carries cat gently back through back door into house at steady caring pace
      state.zone = 'backyard';
      const k = smooth(t, 48.0, 51.9);
      state.mom.x = lerp(5.1, BACK_DOOR_X, k);
      state.mom.y = 0.07;
      state.mom.z = lerp(-7.3, -4.9, k);
      state.mom.yaw = faceYaw(BACK_DOOR_X - 5.1, -4.9 - -7.3);
      state.mom.walkSpeed = t >= 48.0 && t < 51.9 ? 7.2 : 0;
      state.mom.armCarry = 1.0;
      state.mom.mood = 'tender';
      state.backDoorOpen = smooth(t, 51.5, 52.3);

      state.cat.x = state.mom.x + Math.sin(state.mom.yaw) * 0.38;
      state.cat.z = state.mom.z + Math.cos(state.mom.yaw) * 0.38;
      state.cat.y = 1.1;
      state.cat.yaw = state.mom.yaw + 0.5;
      state.cat.woundVisible = true;

      state.jaime.x = 5.8;
      state.jaime.y = 0.07;
      state.jaime.z = -7.0;
      state.jaime.yaw = faceYaw(state.mom.x - 5.8, state.mom.z - -7.0);
      state.camPos = [1.8, 1.85, -9.4];
      state.camTarget = [state.mom.x, 1.05, state.mom.z];
      state.camCut = 'c4_carry_in';
    } else {
      // Inside living room: cat on coffee table, Mom wraps WHITE BANDAGE on injured hind leg!
      state.zone = 'interior';
      state.mom.x = 4.55;
      state.mom.y = FLOOR_Y;
      state.mom.z = -1.8;
      state.mom.yaw = Math.PI;
      state.mom.armReach = 0.72;
      state.mom.headPitch = 0.34;
      state.mom.mood = 'tender';

      state.jaime.x = 5.45;
      state.jaime.y = FLOOR_Y;
      state.jaime.z = -2.35;
      state.jaime.yaw = faceYaw(-1, -0.2);
      state.jaime.mood = 'happy';

      state.cat.x = 4.5;
      state.cat.y = FLOOR_Y + 0.59;
      state.cat.z = -2.55;
      state.cat.yaw = Math.PI * 0.4;
      state.cat.sitBlend = 0.7;
      state.cat.woundVisible = t < 57.6;
      state.cat.bandageVisible = t >= 57.6;
      state.cat.limpAmount = 0.4;

      state.camPos = [3.1, 1.55, -0.7];
      state.camTarget = [4.55, 0.85, -2.55];
      state.camCut = 'c4_bandage';
    }
    return state;
  }

  // SCENE 5 (62..82s): Weeks later — Mom picks green MATICO leaves from backyard shrub, applies inside, 3 days later healed!
  if (t < 82) {
    state.dayProgress = 0.54;
    state.mom.visible = true;
    state.jaime.visible = true;
    state.maticoLeavesPicked = t > 65.8;

    if (t < 70.2) {
      state.zone = 'backyard';
      const k = smooth(t, 62.0, 65.2);
      state.mom.x = lerp(BACK_DOOR_X, MATICO_POS.x + 0.75, k);
      state.mom.y = 0.07;
      state.mom.z = lerp(-5.2, MATICO_POS.z + 0.25, k);
      state.mom.yaw = faceYaw(MATICO_POS.x - state.mom.x, MATICO_POS.z - state.mom.z);
      state.mom.walkSpeed = t < 65.2 ? 8.2 : 0;
      state.mom.armReach = t >= 65.2 && t < 67.2 ? 0.8 : 0;
      state.holdingLeaves = t >= 65.8;
      state.mom.mood = 'happy';

      state.cat.x = CAT_BED_POS.x;
      state.cat.y = 0.1;
      state.cat.z = CAT_BED_POS.z;
      state.cat.sleepBlend = 0.8;
      state.cat.bandageVisible = true;
      state.cat.woundVisible = false;

      state.camPos = [4.6, 1.55, -10.3];
      state.camTarget = [MATICO_POS.x + 0.2, 0.9, MATICO_POS.z];
      state.camCut = 'c5_matico_pick';
    } else if (t < 76.2) {
      // Inside house: Mom places fresh matico leaves on cat's wound!
      state.zone = 'interior';
      state.mom.x = 4.55;
      state.mom.y = FLOOR_Y;
      state.mom.z = -1.8;
      state.mom.yaw = Math.PI;
      state.mom.armReach = 0.75;
      state.mom.headPitch = 0.35;
      state.holdingLeaves = t < 72.4;
      state.mom.mood = 'tender';

      state.jaime.x = 5.45;
      state.jaime.y = FLOOR_Y;
      state.jaime.z = -2.35;
      state.jaime.yaw = -1.2;

      state.cat.x = 4.5;
      state.cat.y = FLOOR_Y + 0.59;
      state.cat.z = -2.55;
      state.cat.yaw = Math.PI * 0.42;
      state.cat.sitBlend = 0.72;
      state.cat.woundVisible = false;
      state.cat.bandageVisible = false;
      state.cat.maticoVisible = t >= 72.2;

      state.camPos = [3.05, 1.4, -0.95];
      state.camTarget = [4.52, 0.8, -2.55];
      state.camCut = 'c5_apply_matico';
    } else {
      // 3 days later: HEALED completely! Happy cat strides smoothly across living room with ZERO limp!
      state.zone = 'interior';
      state.dayProgress = 0.62;
      const k = smooth(t, 76.2, 81.2);
      state.cat.x = lerp(2.2, 6.4, k);
      state.cat.y = FLOOR_Y;
      state.cat.z = -2.0;
      state.cat.yaw = Math.PI / 2;
      state.cat.walkSpeed = t < 81.2 ? 7.4 : 0;
      state.cat.limpAmount = 0;
      state.cat.woundVisible = false;
      state.cat.bandageVisible = false;
      state.cat.maticoVisible = false;
      state.cat.tailWag = 5.0;

      state.mom.x = 4.2;
      state.mom.y = FLOOR_Y;
      state.mom.z = -1.2;
      state.mom.yaw = faceYaw(state.cat.x - 4.2, -0.8);
      state.mom.mood = 'happy';
      state.jaime.x = 5.5;
      state.jaime.y = FLOOR_Y;
      state.jaime.z = -1.1;
      state.jaime.yaw = faceYaw(state.cat.x - 5.5, -0.9);
      state.jaime.mood = 'happy';

      state.camPos = [4.3, 1.3, 0.1];
      state.camTarget = [state.cat.x, 0.5, -2.0];
      state.camCut = 'c5_healed';
    }
    return state;
  }

  // SCENE 6 (82..100s): Sleeping under backyard tejado, daily food & water, climbing rooftops & returning!
  if (t < 100) {
    state.zone = t >= 91.5 && t < 97.0 ? 'rooftop' : 'backyard';
    state.dayProgress = 0.68;
    state.cat.limpAmount = 0;
    state.cat.woundVisible = false;
    state.cat.bandageVisible = false;
    state.cat.maticoVisible = false;

    if (t < 86.2) {
      // Sleeping cozy under backyard tejado
      state.cat.x = CAT_BED_POS.x;
      state.cat.y = 0.11;
      state.cat.z = CAT_BED_POS.z;
      state.cat.sleepBlend = 1.0;
      state.jaime.visible = true;
      state.jaime.x = CAT_BOWL_POS.x;
      state.jaime.y = 0.07;
      state.jaime.z = CAT_BOWL_POS.z - 0.55;
      state.jaime.yaw = 0;
      state.jaime.armReach = 0.6;
      state.jaime.mood = 'happy';
      state.camPos = [6.9, 1.45, -8.8];
      state.camTarget = [5.2, 0.45, -6.2];
      state.camCut = 'c6_bed';
    } else if (t < 91.5) {
      // Eating & drinking happily under tejado
      state.cat.x = CAT_BOWL_POS.x - 0.18;
      state.cat.y = 0.07;
      state.cat.z = CAT_BOWL_POS.z + 0.36;
      state.cat.yaw = Math.PI;
      state.cat.eating = true;
      state.catFoodLevel = lerp(1.0, 0.35, smooth(t, 86.2, 91.0));
      state.camPos = [3.6, 0.9, -7.8];
      state.camTarget = [CAT_BOWL_POS.x, 0.3, CAT_BOWL_POS.z];
      state.camCut = 'c6_eat';
    } else {
      // Playfully strolling straight along neighbor's terracotta ROOFTOP and hopping cleanly down to bed!
      if (t < 96.0) {
        const rk = smooth(t, 91.5, 96.0);
        state.cat.x = lerp(ROOF_SPOT.x - 2.0, ROOF_SPOT.x + 1.8, rk);
        state.cat.y = ROOF_SPOT.y + 0.04;
        state.cat.z = ROOF_SPOT.z - 0.15;
        state.cat.yaw = Math.PI / 2;
        state.cat.walkSpeed = 7.2;
        state.camPos = [1.4, 3.85, -10.8];
        state.camTarget = [state.cat.x, ROOF_SPOT.y + 0.3, state.cat.z];
        state.camCut = 'c6_roof';
      } else if (t < 97.4) {
        // Natural parabolic hop from shed edge down to patio ground
        const hk = (t - 96.0) / 1.4;
        state.cat.x = lerp(ROOF_SPOT.x + 1.8, 1.4, hk);
        state.cat.z = lerp(ROOF_SPOT.z - 0.15, -6.4, hk);
        state.cat.y = lerp(ROOF_SPOT.y + 0.04, 0.07, hk * hk) + Math.sin(hk * Math.PI) * 0.45;
        state.cat.pitch = Math.cos(hk * Math.PI) * -0.35;
        state.cat.yaw = faceYaw(1.4 - (ROOF_SPOT.x + 1.8), -6.4 - (ROOF_SPOT.z - 0.15));
        state.cat.walkSpeed = 4.0;
        state.camPos = [4.6, 2.2, -10.4];
        state.camTarget = [state.cat.x, state.cat.y + 0.35, state.cat.z];
        state.camCut = 'c6_return';
      } else {
        // Brisk happy ground walk right across patio to cozy bed
        const bk = smooth(t, 97.4, 99.7);
        state.cat.x = lerp(1.4, CAT_BED_POS.x, bk);
        state.cat.z = lerp(-6.4, CAT_BED_POS.z, bk);
        state.cat.y = 0.07;
        state.cat.yaw = faceYaw(CAT_BED_POS.x - 1.4, CAT_BED_POS.z - -6.4);
        state.cat.walkSpeed = t < 99.7 ? 7.8 : 0;
        state.cat.sitBlend = t >= 99.7 ? 0.65 : 0;
        state.camPos = [4.6, 2.0, -10.2];
        state.camTarget = [state.cat.x, 0.45, state.cat.z];
        state.camCut = 'c6_return';
      }
    }
    return state;
  }

  // SCENE 7 (100..116s): Inside house with DOBI walking around & resting AWAKE in his bed!
  if (t < 116) {
    state.zone = 'interior';
    state.dayProgress = 0.72;
    state.cat.limpAmount = 0;
    state.cat.woundVisible = false;
    state.cat.bandageVisible = false;
    state.cat.maticoVisible = false;
    state.cat.collarVisible = true;
    state.mom.visible = true;
    state.jaime.visible = true;
    state.dobi.visible = true;

    state.mom.x = 5.4;
    state.mom.y = FLOOR_Y;
    state.mom.z = -1.6;
    state.mom.yaw = faceYaw(-1, -0.4);
    state.mom.mood = 'happy';

    state.jaime.x = 6.0;
    state.jaime.y = FLOOR_Y;
    state.jaime.z = -2.2;
    state.jaime.yaw = faceYaw(-1, 0);
    state.jaime.mood = 'happy';

    const catWalkEnd = 104.6;
    const catK = smooth(t, 100, catWalkEnd);
    state.cat.x = lerp(6.2, 3.65, catK);
    state.cat.y = FLOOR_Y;
    state.cat.z = lerp(-3.3, -1.65, catK);
    state.cat.yaw = t < catWalkEnd
      ? faceYaw(3.65 - 6.2, -1.65 - -3.3)
      : faceYaw(DOBI_BED_POS.x - state.cat.x, DOBI_BED_POS.z - state.cat.z);
    state.cat.walkSpeed = t < catWalkEnd ? 6.8 : 0;
    state.cat.sitBlend = t >= catWalkEnd ? 0.85 : 0;
    state.cat.tailWag = 4.6;

    // Dobi trots cheerfully from living room to his bed, then lies awake watching the cat!
    const dobiWalkEnd = 104.4;
    if (t < dobiWalkEnd) {
      const dk = smooth(t, 100, dobiWalkEnd);
      state.dobi.x = lerp(5.15, DOBI_BED_POS.x, dk);
      state.dobi.z = lerp(-2.95, DOBI_BED_POS.z, dk);
      state.dobi.y = FLOOR_Y;
      state.dobi.yaw = faceYaw(DOBI_BED_POS.x - 5.15, DOBI_BED_POS.z - -2.95);
      state.dobi.walkSpeed = 7.8;
      state.dobi.sitBlend = 0;
      state.dobi.wagSpeed = 8.5;
    } else {
      state.dobi.x = DOBI_BED_POS.x;
      state.dobi.z = DOBI_BED_POS.z;
      state.dobi.y = FLOOR_Y + 0.05;
      state.dobi.yaw = faceYaw(state.cat.x - DOBI_BED_POS.x, state.cat.z - DOBI_BED_POS.z);
      state.dobi.walkSpeed = 0;
      state.dobi.sitBlend = 0.92; // Resting comfortably AWAKE looking at the cat!
      state.dobi.wagSpeed = 7.0;
    }

    state.camPos = t < 107 ? [5.0, 1.85, 0.2] : [3.85, 1.25, 0.35];
    state.camTarget = [3.1, 0.55, -1.45];
    state.camCut = t < 107 ? 'c7_living' : 'c7_dobi_bed';
    return state;
  }

  // SCENE 8 (116..134s): Veterinary clinic! Female vet gives VACCINES & hands VITAMIN BOTTLE to owners!
  if (t < 134) {
    state.zone = 'vet';
    state.dayProgress = 0.45;
    state.cat.limpAmount = 0;
    state.cat.woundVisible = false;
    state.cat.bandageVisible = false;
    state.cat.maticoVisible = false;
    state.cat.collarVisible = true;
    state.cat.x = VET_TABLE_POS.x;
    state.cat.y = VET_TABLE_POS.y + 0.035;
    state.cat.z = VET_TABLE_POS.z;
    state.cat.yaw = 0.25;
    state.cat.sitBlend = 0.85;

    state.vet.visible = true;
    state.vet.x = VET_TABLE_POS.x;
    state.vet.y = 0.08;
    state.vet.z = VET_TABLE_POS.z - 0.95;
    state.vet.yaw = 0;
    state.vet.mood = 'happy';
    state.vet.armReach = t > 119.5 && t < 123.0 ? 0.8 : t > 125.0 && t < 129.0 ? 0.72 : 0;
    state.holdingSyringe = t > 119.0 && t < 123.2;
    state.holdingVitamin = t > 124.2 && t < 130.5;

    state.mom.visible = true;
    state.mom.x = VET_TABLE_POS.x - 1.1;
    state.mom.y = 0.08;
    state.mom.z = VET_TABLE_POS.z + 0.45;
    state.mom.yaw = faceYaw(1.1, -0.5);
    state.mom.mood = 'happy';

    state.jaime.visible = true;
    state.jaime.x = VET_TABLE_POS.x + 1.05;
    state.jaime.y = 0.08;
    state.jaime.z = VET_TABLE_POS.z + 0.45;
    state.jaime.yaw = faceYaw(-1.05, -0.5);
    state.jaime.mood = 'happy';

    state.camPos = t < 122.8 ? [VET_TABLE_POS.x + 0.2, 1.55, VET_TABLE_POS.z + 2.4] : [VET_TABLE_POS.x - 0.35, 1.55, VET_TABLE_POS.z + 2.3];
    state.camTarget = [VET_TABLE_POS.x, 1.25, VET_TABLE_POS.z - 0.2];
    state.camCut = t < 122.8 ? 'c8_vaccine' : 'c8_vitamins';
    return state;
  }

  // SCENE 9 (134..143s): Clean two-leg walk back home (sidewalk west -> turn north to front door, ZERO crab-walk!)
  if (t < 143) {
    state.zone = 'street';
    state.dayProgress = 0.78;
    state.mom.visible = true;
    state.jaime.visible = true;
    state.cat.limpAmount = 0;
    state.cat.woundVisible = false;
    state.cat.collarVisible = true;
    state.leashVisible = true;

    let px: number;
    let pz: number;
    let heading: number;
    let walkingNow = true;

    if (t < 138.8) {
      const k = smooth(t, 134.0, 138.8);
      px = lerp(10.6, FRONT_DOOR_X, k);
      pz = 4.95;
      heading = -Math.PI / 2;
      state.mom.x = px;
      state.mom.z = pz - 0.52;
      state.jaime.x = px;
      state.jaime.z = pz + 0.35;
      state.cat.x = px - 0.85;
      state.cat.z = pz + 0.35;
    } else {
      const k = smooth(t, 138.8, 142.2);
      px = FRONT_DOOR_X;
      pz = lerp(4.95, 0.25, k);
      heading = Math.PI;
      walkingNow = t < 142.2;
      state.mom.x = px + 0.42;
      state.mom.z = pz;
      state.jaime.x = px - 0.42;
      state.jaime.z = pz + 0.1;
      state.cat.x = px;
      state.cat.z = pz - 0.55;
    }

    state.mom.yaw = heading;
    state.mom.walkSpeed = walkingNow ? 8.2 : 0;
    state.mom.mood = 'happy';

    state.jaime.yaw = heading;
    state.jaime.walkSpeed = walkingNow ? 8.2 : 0;
    state.jaime.mood = 'happy';

    state.cat.y = 0.04;
    state.cat.yaw = heading;
    state.cat.walkSpeed = walkingNow ? 7.8 : 0;

    state.frontDoorOpen = smooth(t, 139.6, 140.5);
    state.camPos = [px + 1.8, 2.0, pz + 4.4];
    state.camTarget = [px, 0.9, pz];
    state.camCut = 'c9_return_home';
    return state;
  }

  // SCENE 10 (143..156s): Happy outdoor walks on a LEASH at a natural brisk stroll in golden afternoon sun! Fin.
  state.zone = 'street';
  state.dayProgress = lerp(0.84, 0.95, smooth(t, 143, CAT_DURATION));
  state.mom.visible = true;
  state.jaime.visible = true;
  state.cat.limpAmount = 0;
  state.cat.woundVisible = false;
  state.cat.collarVisible = true;
  state.leashVisible = true;

  const wk = (t - 143) / (CAT_DURATION - 143);
  const wx = lerp(-1.5, 12.2, wk);
  state.jaime.x = wx;
  state.jaime.z = 4.9;
  state.jaime.yaw = Math.PI / 2;
  state.jaime.walkSpeed = 7.6;
  state.jaime.mood = 'happy';

  state.mom.x = wx - 0.85;
  state.mom.z = 4.75;
  state.mom.yaw = Math.PI / 2;
  state.mom.walkSpeed = 7.6;
  state.mom.mood = 'happy';

  state.cat.x = wx + 0.85;
  state.cat.y = 0.04;
  state.cat.z = 5.15;
  state.cat.yaw = Math.PI / 2;
  state.cat.walkSpeed = 7.6;
  state.cat.tailWag = 6.2;

  state.camPos = [wx + 2.2, 1.75, 8.8];
  state.camTarget = [wx + 0.2, 0.85, 4.9];
  state.camCut = 'c10_leash_walk';
  return state;
}
