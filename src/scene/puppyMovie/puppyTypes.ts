export interface PuppyChapter {
  id: string;
  index: number;
  title: string;
  startTime: number;
  endTime: number;
}

export type PuppyVoiceRole =
  | 'son_excited'
  | 'son_plead'
  | 'son_gentle'
  | 'mom_angry'
  | 'mom_reluctant'
  | 'mom_warm'
  | 'daughter_happy'
  | 'narrator';

export interface PuppySubtitle {
  id: string;
  startTime: number;
  endTime: number;
  speaker: string;
  text: string;
  voiceRole: PuppyVoiceRole;
}

export type PuppySfxType =
  | 'puppy_whimper'
  | 'puppy_happy_bark'
  | 'trash_rustle'
  | 'door_latch'
  | 'door_open'
  | 'thunder_distant'
  | 'bath_splash'
  | 'sponge_scrub'
  | 'shower_rinse'
  | 'hairdryer_hum'
  | 'eating_kibble'
  | 'finale_music';

export interface PuppySfxCue {
  id: string;
  time: number;
  type: PuppySfxType;
}

export type HumanMood = 'neutral' | 'happy' | 'angry' | 'worried' | 'tender';
export type BathProp = 'none' | 'sponge' | 'shower' | 'hairdryer';
export type BathPhase = 'none' | 'pickup' | 'sponge' | 'rinse' | 'dry';

export interface HumanPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  walkSpeed: number;
  armCarry: number; // 0 = natural, 1 = cradling puppy forward in both arms
  armReach: number; // 0..1 reaching down / petting / scrubbing
  grabKnob: number; // 0..1 right hand reaching out to grip & turn doorknob
  bathProp: BathProp;
  headPitch: number;
  headYaw: number;
  mouthOpen: number;
  mood: HumanMood;
  visible: boolean;
  bobOffset: number;
  stridePhase?: number;
  strideAmp?: number;
}

export interface FluffyDogPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  walkSpeed: number;
  sitBlend: number;
  crying: boolean;
  eating: boolean;
  wagSpeed: number;
  headPitch: number;
  headYaw: number;
  mouthOpen: number;
  cleanliness: number; // 0 = dusty street coat, 1 = sparkling snow-white after bath
  scale: number; // 1.0 = tiny puppy, 1.48 = healthy normal adult 10 years later
  wetSheen: number; // 0..1 glossy wet coat during bath/rain
  visible: boolean;
  stridePhase?: number;
  strideAmp?: number;
}

export interface PuppyFrameState {
  puppy: FluffyDogPose;
  son: HumanPose;
  mom: HumanPose;
  daughter: HumanPose;
  stranger: HumanPose;
  doorOpen: number; // 0 closed .. 1 open INWARD into house
  stormAmount: number; // 0 sunny .. 1 dramatic dark storm clouds
  rainIntensity: number; // 0 dry .. 1 pouring rain
  lightningFlash: number; // 0..1 brief flash
  dayProgress: number; // 0 morning .. 1 warm golden afternoon finale
  bathBubbles: number; // 0..1 floating bubbles & foam in tub
  bathPhase: BathPhase;
  interiorView: number; // 0 outdoor .. 1 warm indoor focus
  kibbleLevel: number; // 0..1 food visible in bowl
  trashRummage: number; // 0..1 trash bags jiggling
  camPos: [number, number, number];
  camTarget: [number, number, number];
  camCut: string;
}
