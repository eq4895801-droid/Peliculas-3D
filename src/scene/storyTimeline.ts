import type { DuckPose, SfxCue, StoryChapter, SubtitleCue, TrafficLightState } from './types';
import { LAGOON_CENTER, PICNIC_POS, ROAD1_Z, ROAD2_Z, WATER_Y } from './world';

export const MOVIE_DURATION = 156;

export const CHAPTERS: StoryChapter[] = [
  { id: 'alley', index: 1, title: 'El callejón', startTime: 0, endTime: 20 },
  { id: 'plaza', index: 2, title: 'La plaza', startTime: 20, endTime: 36 },
  { id: 'light', index: 3, title: 'El semáforo', startTime: 36, endTime: 58 },
  { id: 'cross', index: 4, title: 'Calle sin semáforo', startTime: 58, endTime: 80 },
  { id: 'picnic', index: 5, title: 'Picnic en el campo', startTime: 80, endTime: 98 },
  { id: 'lagoon', index: 6, title: 'La laguna', startTime: 98, endTime: 117 },
  { id: 'rescue', index: 7, title: 'El rescate', startTime: 117, endTime: 134 },
  { id: 'swim', index: 8, title: 'Aprender a nadar', startTime: 134, endTime: 156 },
];

export const SUBTITLES: SubtitleCue[] = [
  {
    id: 'sub_dog_1',
    startTime: 4.5,
    endTime: 9.0,
    speaker: 'Mamá Pata',
    text: 'Sigan en fila cerca de mí, pequeños. No miren a los perros.',
    voiceRole: 'mom_calm',
  },
  {
    id: 'sub_light_wait',
    startTime: 39.8,
    endTime: 44.5,
    speaker: 'Mamá Pata',
    text: 'Esperemos aquí. La luz está en rojo, hay demasiados autos.',
    voiceRole: 'mom_calm',
  },
  {
    id: 'sub_light_go',
    startTime: 47.0,
    endTime: 50.8,
    speaker: 'Mamá Pata',
    text: 'Ahora cambió a verde. ¡Crucemos todos juntos!',
    voiceRole: 'mom_calm',
  },
  {
    id: 'sub_road2_wait',
    startTime: 62.5,
    endTime: 66.8,
    speaker: 'Mamá Pata',
    text: 'Aquí no hay semáforo. Esperemos a que no venga ningún auto.',
    voiceRole: 'mom_calm',
  },
  {
    id: 'sub_picnic_start',
    startTime: 84.5,
    endTime: 89.2,
    speaker: 'Mamá Pata',
    text: 'Llegamos al campo. Sentémonos bajo este árbol para el picnic.',
    voiceRole: 'mom_calm',
  },
  {
    id: 'sub_invite_1',
    startTime: 101.6,
    endTime: 104.2,
    speaker: 'Patito Amarillo',
    text: '¡Ven a bañarte!',
    voiceRole: 'duckling_a',
  },
  {
    id: 'sub_invite_2',
    startTime: 104.5,
    endTime: 107.2,
    speaker: 'Patito Claro',
    text: '¡El agua está rica, ven!',
    voiceRole: 'duckling_b',
  },
  {
    id: 'sub_refuse',
    startTime: 107.6,
    endTime: 111.2,
    speaker: 'Patito Timón',
    text: 'No, no quiero, estoy cansado.',
    voiceRole: 'duckling_shy',
  },
  {
    id: 'sub_mom_angry1',
    startTime: 111.5,
    endTime: 116.8,
    speaker: 'Mamá Pata',
    text: 'Tienes que bañarte con tus hermanos. ¡No te puedes quedar solo aquí!',
    voiceRole: 'mom_angry',
  },
  {
    id: 'sub_laugh',
    startTime: 122.4,
    endTime: 126.1,
    speaker: 'Hermanitos',
    text: '¡Ja, ja, ja! ¡Mira sus patitas arriba!',
    voiceRole: 'duckling_b',
    laugh: true,
  },
  {
    id: 'sub_mom_panic',
    startTime: 126.2,
    endTime: 129.4,
    speaker: 'Mamá Pata',
    text: '¡¡Se está ahogando!!',
    voiceRole: 'mom_panic',
  },
  {
    id: 'sub_mom_scold',
    startTime: 134.2,
    endTime: 138.0,
    speaker: 'Mamá Pata',
    text: '¡¿Por qué no dijiste que no sabías nadar?!',
    voiceRole: 'mom_angry',
  },
  {
    id: 'sub_teach',
    startTime: 140.4,
    endTime: 143.8,
    speaker: 'Hermanitos',
    text: 'No llores, te vamos a enseñar a nadar.',
    voiceRole: 'duckling_c',
  },
  {
    id: 'sub_happy_end',
    startTime: 147.8,
    endTime: 152.5,
    speaker: 'Patito Timón',
    text: '¡Lo logré! ¡Estoy nadando con todos ustedes!',
    voiceRole: 'duckling_a',
  },
];

export const SFX_CUES: SfxCue[] = [
  { id: 'bark0', time: 0.9, type: 'dog_bark' },
  { id: 'bark1', time: 3.1, type: 'dog_bark' },
  { id: 'bark2', time: 6.2, type: 'dog_bark' },
  { id: 'bark3', time: 9.4, type: 'dog_bark' },
  { id: 'bark4', time: 12.1, type: 'dog_bark' },
  { id: 'bark5', time: 14.8, type: 'dog_bark' },
  { id: 'bark6', time: 17.5, type: 'dog_bark' },
  { id: 'bell_green', time: 46.2, type: 'traffic_bell' },
  { id: 'brake1', time: 46.8, type: 'car_brake' },
  { id: 'brake2', time: 71.8, type: 'car_brake' },
  { id: 'picnic_cloth', time: 83.4, type: 'picnic_open' },
  { id: 'picnic_peck1', time: 89.0, type: 'picnic_eat' },
  { id: 'picnic_peck2', time: 93.2, type: 'picnic_eat' },
  { id: 'splash_in', time: 119.8, type: 'splash_big' },
  { id: 'splash_f1', time: 121.0, type: 'splash_flail' },
  { id: 'giggle1', time: 122.4, type: 'giggle_group' },
  { id: 'splash_f2', time: 123.8, type: 'splash_flail' },
  { id: 'giggle2', time: 124.4, type: 'giggle_group' },
  { id: 'splash_rescue', time: 127.6, type: 'splash_big' },
  { id: 'cry1', time: 138.1, type: 'cry_sniffle' },
  { id: 'cry2', time: 141.0, type: 'cry_sniffle' },
  { id: 'happy_swim', time: 146.5, type: 'swim_happy' },
  { id: 'finale', time: 151.0, type: 'finale_chime' },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smooth(v: number) {
  const c = clamp01(v);
  return c * c * (3 - 2 * c);
}

function easeOut(v: number) {
  const c = clamp01(v);
  return 1 - (1 - c) * (1 - c);
}

export function getActiveChapter(t: number): StoryChapter {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (t >= CHAPTERS[i].startTime) return CHAPTERS[i];
  }
  return CHAPTERS[0];
}

export function getActiveSubtitle(t: number): SubtitleCue | null {
  for (const cue of SUBTITLES) {
    if (t >= cue.startTime && t <= cue.endTime) return cue;
  }
  return null;
}

export function getTrafficLightState(t: number): TrafficLightState {
  if (t >= 46.2 && t <= 58.5) return 'green';
  if (t >= 45.4 && t < 46.2) return 'yellow';
  return 'red';
}

export function getZoneForTime(t: number): 'city' | 'park' | 'road' | 'meadow' | 'lagoon' {
  if (t < 20) return 'city';
  if (t < 36) return 'park';
  if (t < 80) return 'road';
  if (t < 98) return 'meadow';
  return 'lagoon';
}

/**
 * Returns Mom duck's world Z position along the main path for t <= 98 (walking + picnic).
 */
function getMomPathZ(t: number): { z: number; walking: boolean; speed: number } {
  // 0–20: Alley (-4 -> 16)
  if (t < 20) {
    return { z: lerp(-4, 16, t / 20), walking: true, speed: 1.0 };
  }
  // 20–36: Green Plaza (16 -> 36)
  if (t < 36) {
    return { z: lerp(16, 36, (t - 20) / 16), walking: true, speed: 1.25 };
  }
  // 36–39.2: Approach traffic light curb (36 -> 38.0)
  if (t < 39.2) {
    return { z: lerp(36, 38.0, (t - 36) / 3.2), walking: true, speed: 0.62 };
  }
  // 39.2–47.4: Wait at RED traffic light
  if (t < 47.4) {
    return { z: 38.0, walking: false, speed: 0 };
  }
  // 47.4–57.0: Cross zebra crosswalk on GREEN (38.0 -> 53.6)
  if (t < 57.0) {
    return { z: lerp(38.0, 53.6, (t - 47.4) / 9.6), walking: true, speed: 1.62 };
  }
  // 57.0–62.2: Walk sidewalk to Road 2 (53.6 -> 67.8)
  if (t < 62.2) {
    return { z: lerp(53.6, 67.8, (t - 57.0) / 5.2), walking: true, speed: 2.7 };
  }
  // 62.2–69.5: Wait at Road 2 (NO traffic light)
  if (t < 69.5) {
    return { z: 67.8, walking: false, speed: 0 };
  }
  // 69.5–78.5: Cross Road 2 safely as incoming cars brake to stop (67.8 -> 83.2)
  if (t < 78.5) {
    return { z: lerp(67.8, 83.2, (t - 69.5) / 9.0), walking: true, speed: 1.7 };
  }
  // 78.5–83.2: Enter meadow up to picnic oak (83.2 -> 92.6)
  if (t < 83.2) {
    return { z: lerp(83.2, PICNIC_POS.z - 1.35, (t - 78.5) / 4.7), walking: true, speed: 1.9 };
  }
  return { z: PICNIC_POS.z - 1.35, walking: false, speed: 0 };
}

function defaultPose(x = 0, y = 0, z = 0, bobOffset = 0): DuckPose {
  return {
    x,
    y,
    z,
    yaw: 0,
    pitch: 0,
    roll: 0,
    headYaw: 0,
    headPitch: 0,
    beakOpen: 0,
    wingFlare: 0,
    wingFlap: 0,
    legSpeed: 0,
    legKickFast: false,
    sitBlend: 0,
    mood: 'normal',
    crying: false,
    inWater: false,
    upsideDown: false,
    bagOnBack: true,
    bobOffset,
  };
}

export interface TimelineFrameState {
  mom: DuckPose;
  ducklings: DuckPose[]; // length 8; index 7 is the shy duckling
  picnicBlanketOpen: number;
  picnicItemsReveal: number;
  trafficLight: TrafficLightState;
  road1CarsStopped: boolean;
  road2CarsStopped: boolean;
  splashIntensity: number;
  splashPos: { x: number; z: number };
  dogsActive: number;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  camCut: string;
}

function getTalkBeak(t: number, cue: SubtitleCue | null, who: 'mom' | 'shy' | 'sibs'): number {
  if (!cue) return 0;
  const isMom = cue.voiceRole.startsWith('mom');
  const isShy = cue.voiceRole === 'duckling_shy' || cue.voiceRole === 'duckling_cry';
  if ((who === 'mom' && isMom) || (who === 'shy' && isShy) || (who === 'sibs' && !isMom && !isShy)) {
    return 0.25 + Math.abs(Math.sin(t * 14)) * 0.72;
  }
  return 0;
}

export function evaluateStoryAt(t: number): TimelineFrameState {
  const time = Math.max(0, Math.min(MOVIE_DURATION, t));
  const activeSub = getActiveSubtitle(time);
  const trafficLight = getTrafficLightState(time);

  const mom = defaultPose(0, 0, -4, 0);
  const ducklings: DuckPose[] = Array.from({ length: 8 }, (_, i) =>
    defaultPose(0, 0, -4.8 - i * 0.72, i * 0.92 + 0.5),
  );

  let picnicBlanketOpen = 0;
  let picnicItemsReveal = 0;
  const road1CarsStopped = time >= 46.2 && time <= 58.2;
  const road2CarsStopped = time >= 70.6 && time <= 78.8;
  let splashIntensity = 0;
  const splashPos = { x: 0.4, z: LAGOON_CENTER.z - 4.4 };
  const dogsActive = time >= 0 && time <= 21 ? 1 : 0.2;

  if (time < 83.2) {
    // Walking & crossing streets phase: all 8 ducklings faithfully follow in single-file!
    const mInfo = getMomPathZ(time);
    mom.x = 0;
    mom.z = mInfo.z;
    mom.yaw = 0;
    mom.legSpeed = mInfo.walking ? 9.5 + mInfo.speed * 1.4 : 0;
    mom.beakOpen = getTalkBeak(time, activeSub, 'mom');
    mom.bagOnBack = true;

    // Head looks both ways at Road 2 before crossing!
    if (time >= 66.2 && time < 69.5) {
      const lookT = (time - 66.2) / 3.3;
      mom.headYaw = Math.sin(lookT * Math.PI * 2.5) * 0.92;
    } else if (time >= 39.2 && time < 46.2) {
      // Glances up slightly toward traffic light and traffic
      mom.headPitch = -0.18 + Math.sin(time * 1.6) * 0.08;
      mom.headYaw = Math.sin(time * 0.9) * 0.35;
    } else if (time >= 46.2 && time < 47.4) {
      mom.headPitch = -0.12;
      mom.headYaw = 0;
    } else if (time < 19.5) {
      // Keep alert eye subtly toward barking dogs
      mom.headYaw = Math.sin(time * 2.1) * 0.22;
    }

    for (let i = 0; i < 8; i++) {
      const lagSec = (i + 1) * 0.46;
      const dInfo = getMomPathZ(Math.max(0, time - lagSec));
      const dl = ducklings[i];
      // Subtle natural single-file sway
      const fileOffset = (i + 1) * 0.68;
      const zRaw = mInfo.walking ? mInfo.z - fileOffset : Math.min(dInfo.z, mInfo.z - fileOffset);
      dl.x = Math.sin(time * 1.8 + i * 1.1) * (mInfo.walking ? 0.08 : 0.02);
      dl.z = Math.max(-10, zRaw);
      dl.yaw = 0;
      dl.legSpeed = mInfo.walking ? 12.5 : dInfo.walking ? 10 : 0;
      if (time < 18) {
        // Slightly nervous glances toward dogs behind fences
        dl.headYaw = (i % 2 === 0 ? 1 : -1) * Math.sin(time * 3 + i) * 0.35;
      }
    }
  } else if (time < 98.0) {
    // ===== ACT 5: PICNIC UNDER THE GRAND OAK TREE =====
    const pT = time - 83.2;
    const sit = smooth(pT / 1.4);
    picnicBlanketOpen = smooth((pT - 0.3) / 1.5);
    picnicItemsReveal = smooth((pT - 1.5) / 1.6);

    mom.x = -0.2;
    mom.z = PICNIC_POS.z - 1.25;
    mom.yaw = 0.12;
    mom.sitBlend = sit;
    mom.bagOnBack = pT < 0.7; // Mom takes picnic bag off her back!
    mom.beakOpen = getTalkBeak(time, activeSub, 'mom');
    mom.headPitch = pT > 5 ? 0.25 + Math.sin(time * 2.4) * 0.14 : 0;

    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI * 0.15 + (i / 7) * Math.PI * 1.3;
      const rad = 1.18 + (i % 2) * 0.22;
      const tx = PICNIC_POS.x + Math.cos(ang) * rad;
      const tz = PICNIC_POS.z + 0.18 + Math.sin(ang) * rad * 0.85;
      const arrive = smooth(pT / 1.8);
      const dl = ducklings[i];
      dl.x = lerp(0, tx, arrive);
      dl.z = lerp(PICNIC_POS.z - 2.0 - i * 0.55, tz, arrive);
      dl.yaw = Math.atan2(PICNIC_POS.x - dl.x, PICNIC_POS.z - dl.z);
      dl.sitBlend = smooth((pT - 1.2) / 1.0);
      dl.legSpeed = arrive < 0.98 ? 11 : 0;
      // Happy pecking motion on bread/berries
      dl.headPitch = pT > 3.2 ? Math.max(0, Math.sin(time * 5.2 + i * 1.4)) * 0.58 : 0;
    }
  } else if (time < 117.0) {
    // ===== ACT 6: CRYSTAL LAGOON, INVITATION & ANGRY MOM =====
    picnicBlanketOpen = 1;
    picnicItemsReveal = 1;
    const walkToShore = smooth((time - 98.0) / 3.4);
    const shoreZ = LAGOON_CENTER.z - 7.8; // ~106.2 grass edge right by crystal water

    // Mom stays at shoreline facing the shy duckling when she gets angry!
    const angryMoment = time >= 111.5;
    mom.x = lerp(-0.2, -1.6, walkToShore);
    mom.z = lerp(PICNIC_POS.z - 1.25, shoreZ - 0.5, walkToShore);
    mom.bagOnBack = false;
    mom.legSpeed = walkToShore < 0.98 ? 9.5 : 0;
    mom.beakOpen = getTalkBeak(time, activeSub, 'mom');

    const shyTargetX = 0.85;
    const shyTargetZ = shoreZ - 0.65;

    if (angryMoment) {
      mom.yaw = Math.atan2(shyTargetX - mom.x, shyTargetZ - mom.z);
      mom.mood = 'angry';
      mom.wingFlare = 0.82;
      mom.headPitch = 0.14 + Math.sin(time * 8) * 0.05;
    } else {
      mom.yaw = lerp(0.12, 0.28, walkToShore);
    }

    // 7 eager siblings enter the crystal-clear lagoon and call out!
    for (let i = 0; i < 7; i++) {
      const enterWater = smooth((time - 99.2 - i * 0.18) / 2.6);
      const wx = -2.2 + i * 0.85 + Math.sin(time * 0.9 + i) * 0.22;
      const wz = LAGOON_CENTER.z - 4.0 + (i % 2) * 1.1 + Math.cos(time * 0.7 + i) * 0.18;
      const dl = ducklings[i];
      dl.x = lerp(Math.cos(i) * 1.1, wx, enterWater);
      dl.z = lerp(PICNIC_POS.z, wz, enterWater);
      dl.inWater = enterWater > 0.62;
      dl.y = dl.inWater ? WATER_Y - 0.05 : 0;
      dl.legSpeed = enterWater < 0.95 ? 11.5 : 0;
      // Turn toward shy duckling to call him in
      dl.yaw = Math.atan2(shyTargetX - dl.x, shyTargetZ - dl.z);
      dl.beakOpen = time >= 102 && time <= 108 ? getTalkBeak(time, activeSub, 'sibs') : 0;
      if (time >= 102 && time <= 108 && i % 2 === 0) {
        dl.wingFlap = 0.45;
      }
    }

    // Patito 8 (index 7): stays on grass shore refusing!
    const shy = ducklings[7];
    shy.x = lerp(0.8, shyTargetX, walkToShore);
    shy.z = lerp(PICNIC_POS.z - 0.2, shyTargetZ, walkToShore);
    shy.legSpeed = walkToShore < 0.96 ? 10 : 0;
    shy.yaw = angryMoment
      ? Math.atan2(mom.x - shy.x, mom.z - shy.z)
      : Math.atan2(0 - shy.x, LAGOON_CENTER.z - 4 - shy.z);
    if (time >= 108.1 && time <= 111.5) {
      shy.headYaw = Math.sin(time * 7.5) * 0.55; // shaking head "no"
      shy.beakOpen = getTalkBeak(time, activeSub, 'shy');
      shy.mood = 'sad';
    } else if (angryMoment) {
      shy.mood = 'scared';
      shy.headPitch = 0.16;
    }
  } else if (time < 134.0) {
    // ===== ACT 7: STRUGGLE, UPSIDE-DOWN FEET, LAUGHTER & RESCUE =====
    picnicBlanketOpen = 1;
    picnicItemsReveal = 1;
    const shoreZ = LAGOON_CENTER.z - 7.8;

    const momRescueMove = smooth((time - 126.4) / 2.2);
    mom.x = lerp(-1.6, -0.5, momRescueMove);
    mom.z = lerp(shoreZ - 0.5, shoreZ + 0.1, momRescueMove);
    mom.bagOnBack = false;
    mom.yaw = Math.atan2(0.5 - mom.x, LAGOON_CENTER.z - 4.4 - mom.z);
    mom.beakOpen = getTalkBeak(time, activeSub, 'mom');
    if (time >= 126.2 && time < 131.5) {
      mom.mood = 'angry';
      mom.wingFlap = 0.95;
      mom.wingFlare = 0.65;
    }

    const shy = ducklings[7];
    const walkIn = smooth((time - 117.0) / 2.6);
    const inDistress = time >= 120.2 && time < 127.6;
    const flipUpside = time >= 122.0 && time < 128.4;
    const beingRescued = smooth((time - 128.0) / 4.2);

    if (time < 128.0) {
      shy.x = lerp(0.85, 0.45, walkIn);
      shy.z = lerp(shoreZ - 0.65, LAGOON_CENTER.z - 4.3, walkIn);
      shy.inWater = walkIn > 0.5;
      shy.yaw = 0;
    } else {
      // Pulled safely back to grassy shore!
      shy.x = lerp(0.45, 0.6, beingRescued);
      shy.z = lerp(LAGOON_CENTER.z - 4.3, shoreZ - 0.65, beingRescued);
      shy.inWater = beingRescued < 0.72;
      shy.yaw = Math.PI;
    }

    if (inDistress || flipUpside) {
      splashIntensity = 1.0;
      splashPos.x = shy.x;
      splashPos.z = shy.z;
      shy.legKickFast = true;
      shy.wingFlap = 1.0;
      shy.mood = 'scared';
      if (flipUpside) {
        const flipProg = smooth((time - 122.0) / 0.55);
        const unflipProg = smooth((time - 127.8) / 0.6);
        const rollAmt = flipProg * (1 - unflipProg);
        shy.roll = rollAmt * Math.PI;
        shy.y = WATER_Y - 0.08 + Math.sin(time * 16) * 0.045 - rollAmt * 0.03;
        shy.upsideDown = rollAmt > 0.5;
      } else {
        shy.y = WATER_Y - 0.1 + Math.sin(time * 18) * 0.06;
      }
    } else {
      shy.y = shy.inWater ? WATER_Y - 0.05 : 0;
      shy.legSpeed = walkIn < 0.96 || (beingRescued > 0.7 && beingRescued < 0.98) ? 10 : 0;
    }

    // 7 siblings: laugh loudly while upside-down, then rush fast to rescue!
    const rushToRescue = smooth((time - 126.8) / 1.5);
    for (let i = 0; i < 7; i++) {
      const dl = ducklings[i];
      const baseX = -2.2 + i * 0.85;
      const baseZ = LAGOON_CENTER.z - 4.0 + (i % 2) * 1.1;

      if (time < 126.8) {
        dl.x = baseX + Math.sin(time * 1.2 + i) * 0.14;
        dl.z = baseZ;
        dl.inWater = true;
        dl.y = WATER_Y - 0.05;
        dl.yaw = Math.atan2(shy.x - dl.x, shy.z - dl.z);
        if (time >= 122.4 && time < 126.4) {
          // Laughing bounce & open beaks!
          dl.y = WATER_Y - 0.03 + Math.abs(Math.sin(time * 11 + i)) * 0.05;
          dl.beakOpen = 0.45 + Math.abs(Math.sin(time * 14 + i)) * 0.45;
          dl.headPitch = -0.25 + Math.sin(time * 11 + i) * 0.12;
        }
      } else if (time < 128.4) {
        // Swim tightly against shy duckling to grab and support him from both sides & behind
        const sideOffsets: [number, number][] = [
          [-0.36, 0.0],
          [0.36, 0.0],
          [-0.22, 0.38],
          [0.22, 0.38],
          [0.0, 0.44],
          [-0.58, 0.22],
          [0.58, 0.22],
        ];
        const [ox, oz] = sideOffsets[i];
        dl.x = lerp(baseX, shy.x + ox, rushToRescue);
        dl.z = lerp(baseZ, shy.z + oz, rushToRescue);
        dl.inWater = true;
        dl.y = WATER_Y - 0.04;
        dl.wingFlap = 0.72;
        dl.yaw = Math.atan2(shy.x - dl.x, shy.z - dl.z);
      } else {
        // Tightly carry / push him together straight out of the water onto the grassy bank!
        const sideOffsets: [number, number][] = [
          [-0.36, 0.0],
          [0.36, 0.0],
          [-0.22, 0.38],
          [0.22, 0.38],
          [0.0, 0.44],
          [-0.58, 0.22],
          [0.58, 0.22],
        ];
        const [ox, oz] = sideOffsets[i];
        const endSpreadX = shy.x + (i - 3) * 0.48;
        const endSpreadZ = shy.z - (i < 3 || i > 3 ? 0.32 : 0.0);
        const holdFactor = clamp01((beingRescued - 0.82) / 0.18);
        dl.x = lerp(shy.x + ox, endSpreadX, holdFactor);
        dl.z = lerp(shy.z + oz, endSpreadZ, holdFactor);
        dl.inWater = beingRescued < 0.74;
        dl.y = dl.inWater ? WATER_Y - 0.04 : 0;
        dl.legSpeed = dl.inWater ? 0 : 12;
        dl.wingFlap = beingRescued < 0.74 ? 0.48 : 0;
        dl.yaw = Math.PI;
      }
    }
  } else {
    // ===== ACT 8: SCOLDING, CRYING, TEACHING & HAPPY SWIMMING FINALE =====
    picnicBlanketOpen = 1;
    picnicItemsReveal = 1;
    const shoreZ = LAGOON_CENTER.z - 7.8;

    const returnToWater = smooth((time - 143.8) / 2.8);
    const happySwim = time >= 146.5;
    const swimT = Math.max(0, time - 146.5);

    const shy = ducklings[7];
    if (!happySwim) {
      mom.x = lerp(-0.5, -1.8, returnToWater);
      mom.z = lerp(shoreZ - 0.1, LAGOON_CENTER.z - 3.6, returnToWater);
      mom.bagOnBack = false;
      mom.inWater = returnToWater > 0.58;
      mom.y = mom.inWater ? WATER_Y - 0.06 : 0;
      mom.beakOpen = getTalkBeak(time, activeSub, 'mom');

      shy.x = lerp(0.6, 0.0, returnToWater);
      shy.z = lerp(shoreZ - 0.65, LAGOON_CENTER.z - 3.6, returnToWater);
      shy.inWater = returnToWater > 0.58;
      shy.y = shy.inWater ? WATER_Y - 0.05 : 0;

      if (time < 138.4) {
        // Mom angry scolding why he didn't say he couldn't swim
        mom.yaw = Math.atan2(shy.x - mom.x, shy.z - mom.z);
        mom.mood = 'angry';
        mom.wingFlare = 0.68;
        shy.yaw = Math.atan2(mom.x - shy.x, mom.z - shy.z);
        shy.mood = 'sad';
        shy.headPitch = 0.25;
      } else if (time < 143.8) {
        // Patito 8 cries with glistening tears while siblings comfort him!
        mom.yaw = Math.atan2(shy.x - mom.x, shy.z - mom.z);
        mom.mood = 'normal';
        mom.wingFlare = 0;
        shy.yaw = Math.PI * 0.85;
        shy.crying = true;
        shy.mood = 'sad';
        shy.headPitch = 0.36 + Math.sin(time * 9) * 0.06;
        shy.beakOpen = 0.18 + Math.abs(Math.sin(time * 7)) * 0.18;
      } else {
        mom.yaw = 0;
        shy.yaw = 0;
        shy.crying = false;
        shy.mood = 'happy';
        shy.legSpeed = returnToWater < 0.65 ? 10 : 0;
      }

      for (let i = 0; i < 7; i++) {
        const dl = ducklings[i];
        const standX = 0.6 + (i - 3) * 0.48;
        const standZ = shoreZ - 1.15 - Math.abs(i - 3) * 0.14;
        const targetWaterX = Math.cos((i / 7) * Math.PI * 2) * 2.2;
        const targetWaterZ = LAGOON_CENTER.z - 3.6 + Math.sin((i / 7) * Math.PI * 2) * 1.4;
        dl.x = lerp(standX, targetWaterX, returnToWater);
        dl.z = lerp(standZ, targetWaterZ, returnToWater);
        dl.inWater = returnToWater > 0.58;
        dl.y = dl.inWater ? WATER_Y - 0.05 : 0;
        dl.yaw = returnToWater > 0.2 ? 0 : Math.atan2(shy.x - dl.x, shy.z - dl.z);
        dl.beakOpen = time >= 140.2 && time <= 143.8 ? getTalkBeak(time, activeSub, 'sibs') : 0;
      }
    } else {
      // FINALE: Happy synchronized graceful swimming in crystal lagoon!
      const orbitR = 3.2;
      const momAng = swimT * 0.38;
      mom.x = LAGOON_CENTER.x + Math.cos(momAng) * orbitR;
      mom.z = LAGOON_CENTER.z - 1.2 + Math.sin(momAng) * (orbitR * 0.72);
      mom.yaw = Math.atan2(-Math.sin(momAng) * orbitR, Math.cos(momAng) * orbitR * 0.72);
      mom.y = WATER_Y - 0.06;
      mom.inWater = true;
      mom.bagOnBack = false;
      mom.mood = 'happy';

      for (let i = 0; i < 8; i++) {
        const dl = ducklings[i];
        const ang = momAng - (i + 1) * 0.34;
        const radScale = 0.94 + Math.sin(swimT * 1.2 + i) * 0.08;
        dl.x = LAGOON_CENTER.x + Math.cos(ang) * orbitR * radScale;
        dl.z = LAGOON_CENTER.z - 1.2 + Math.sin(ang) * orbitR * 0.72 * radScale;
        dl.yaw = Math.atan2(-Math.sin(ang) * orbitR, Math.cos(ang) * orbitR * 0.72);
        dl.y = WATER_Y - 0.05;
        dl.inWater = true;
        dl.mood = 'happy';
        if (i === 7) {
          dl.beakOpen = getTalkBeak(time, activeSub, 'sibs');
          if (swimT < 4) dl.wingFlap = 0.32;
        }
      }
    }
  }

  // ===== AUTOMATIC MULTI-ANGLE CINEMATIC CAMERA DIRECTOR =====
  let camPos: [number, number, number] = [5, 2.5, -9];
  let camTarget: [number, number, number] = [0, 0.5, -2];
  let camCut = 'shot_0';

  if (time < 9.5) {
    // Low tracking shot slightly ahead & side looking back at Mom + 8 ducklings + barking dogs behind iron fence!
    camCut = 'alley_front';
    camPos = [4.4, 1.85, mom.z + 4.8];
    camTarget = [-0.4, 0.55, mom.z - 1.6];
  } else if (time < 20.0) {
    // Opposite side close dolly showing dog lunging behind fence + ducklings filing past
    camCut = 'alley_side';
    camPos = [-4.2, 2.1, mom.z + 3.2];
    camTarget = [0.6, 0.55, mom.z - 1.8];
  } else if (time < 36.0) {
    // Wide golden park plaza sweep
    camCut = 'plaza_sweep';
    const p = (time - 20) / 16;
    camPos = [lerp(8.5, -7.2, p), lerp(3.4, 2.6, p), mom.z + 4.5];
    camTarget = [0, 0.65, mom.z - 2.0];
  } else if (time < 46.2) {
    // Clear angle framing waiting ducks + 3-light traffic signal glowing RED + busy cars crossing!
    camCut = 'light_red';
    camPos = [-6.4, 2.85, 34.0];
    camTarget = [1.4, 1.85, 42.2];
  } else if (time < 58.0) {
    // Smooth side-front crossing shot showing GREEN light, stopped cars, and zebra crosswalk
    camCut = 'light_green';
    camPos = [8.2, 3.1, 41.2];
    camTarget = [0.0, 0.8, mom.z];
  } else if (time < 69.5) {
    // Road 2 (NO traffic light): side-low angle showing Mom looking both ways amidst streaming traffic
    camCut = 'road2_wait';
    camPos = [-5.8, 2.15, 65.4];
    camTarget = [0.5, 0.7, 72.5];
  } else if (time < 80.0) {
    // Elevated road crossing shot revealing cars gently braking & stopping from both sides for the family!
    camCut = 'road2_yield';
    camPos = [10.5, 4.4, 68.5];
    camTarget = [0, 0.6, 75.0];
  } else if (time < 98.0) {
    // Sunlit meadow picnic angle under the grand oak with crystal-clear lagoon visible right behind!
    camCut = 'picnic_wide';
    const p = (time - 80) / 18;
    camPos = [lerp(6.4, 3.6, easeOut(p)), lerp(2.8, 2.0, p), lerp(87.2, 88.8, p)];
    camTarget = [0, 0.55, 96.5];
  } else if (time < 108.0) {
    // Crystal-clear lagoon shot framing siblings swimming & calling out to shy duckling
    camCut = 'lagoon_call';
    camPos = [7.6, 2.45, 108.2];
    camTarget = [-0.2, 0.35, 108.0];
  } else if (time < 111.5) {
    // Close-up on shy duckling shaking his head "No quiero"
    camCut = 'shy_refuse';
    camPos = [2.4, 0.9, 106.8];
    camTarget = [0.85, 0.32, 105.55];
  } else if (time < 117.0) {
    // Dramatic close-up on Mom duck's ANGRY face & furrowed eyebrows scolding him!
    camCut = 'mom_angry_cu';
    camPos = [0.35, 0.95, 106.2];
    camTarget = [-1.4, 0.56, 105.7];
  } else if (time < 122.0) {
    // Duckling nervously entering crystal water & starting to splash
    camCut = 'splash_entry';
    camPos = [4.8, 1.85, 108.6];
    camTarget = [0.45, 0.15, 109.5];
  } else if (time < 126.4) {
    // Close-up on upside-down feet kicking & splashing while siblings laugh!
    camCut = 'upside_down_cu';
    camPos = [3.6, 1.55, 109.6];
    camTarget = [0.2, 0.25, 109.7];
  } else if (time < 134.0) {
    // Dramatic rescue angle capturing Mom shouting + 7 ducklings rushing in to save him!
    camCut = 'rescue_shot';
    camPos = [6.4, 2.35, 104.2];
    camTarget = [0.1, 0.35, 109.0];
  } else if (time < 138.2) {
    // Mom scolding angry face close-up on the grassy shore
    camCut = 'scold_cu';
    camPos = [1.85, 1.1, 106.8];
    camTarget = [-0.45, 0.5, 106.1];
  } else if (time < 143.8) {
    // Emotional close-up on crying duckling with glistening falling tears & comforting siblings
    camCut = 'crying_cu';
    camPos = [2.2, 0.92, 104.2];
    camTarget = [0.6, 0.3, 105.55];
  } else {
    // Sweeping uplifting finale orbiting gently above the crystal-clear lagoon as everyone swims happily!
    camCut = 'finale_orbit';
    const p = clamp01((time - 143.8) / 12.2);
    const orbitAng = lerp(-0.55, 0.45, p);
    const dist = lerp(8.8, 14.5, p);
    camPos = [
      LAGOON_CENTER.x + Math.sin(orbitAng) * dist,
      lerp(2.6, 6.2, p),
      LAGOON_CENTER.z - 1.2 - Math.cos(orbitAng) * dist,
    ];
    camTarget = [LAGOON_CENTER.x, 0.35, LAGOON_CENTER.z - 1.2];
  }

  return {
    mom,
    ducklings,
    picnicBlanketOpen,
    picnicItemsReveal,
    trafficLight,
    road1CarsStopped,
    road2CarsStopped,
    splashIntensity,
    splashPos,
    dogsActive,
    camPos,
    camTarget,
    camCut,
  };
}
