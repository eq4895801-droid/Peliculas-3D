import type { FluffyDogPose, HumanPose } from '../puppyMovie/puppyTypes';

export interface CatChapter {
  id: string;
  index: number;
  title: string;
  startTime: number;
  endTime: number;
}

export type CatVoiceRole =
  | 'jaime'
  | 'mom_curious'
  | 'mom_funny'
  | 'mom_warm'
  | 'vet_female'
  | 'narrator';

export interface CatSubtitle {
  id: string;
  startTime: number;
  endTime: number;
  speaker: string;
  text: string;
  voiceRole: CatVoiceRole;
}

export type CatSfxType =
  | 'cat_talk_cry'
  | 'cat_happy_meow'
  | 'cat_purr'
  | 'door_latch'
  | 'door_open'
  | 'leaf_pick'
  | 'bandage_wrap'
  | 'eating_cat'
  | 'vaccine_pop'
  | 'finale_music';

export interface CatSfxCue {
  id: string;
  time: number;
  type: CatSfxType;
}

export interface CatPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  walkSpeed: number;
  limpAmount: number; // 0 healthy .. 1 limping hind right leg
  sitBlend: number;
  sleepBlend: number;
  eating: boolean;
  talking: boolean;
  headPitch: number;
  headYaw: number;
  mouthOpen: number;
  tailWag: number;
  woundVisible: boolean;
  bandageVisible: boolean;
  maticoVisible: boolean;
  collarVisible: boolean;
  visible: boolean;
  stridePhase?: number;
  strideAmp?: number;
}

export interface CatFrameState {
  cat: CatPose;
  jaime: HumanPose;
  mom: HumanPose;
  vet: HumanPose;
  dobi: FluffyDogPose;
  frontDoorOpen: number; // 0..1 open inward
  backDoorOpen: number; // 0..1 open inward
  momAtWindow: boolean;
  maticoLeavesPicked: boolean;
  holdingLeaves: boolean;
  holdingVitamin: boolean;
  holdingSyringe: boolean;
  leashVisible: boolean;
  catFoodLevel: number;
  catWaterLevel: number;
  dayProgress: number; // 0 morning .. 1 golden late afternoon
  zone: 'backyard' | 'interior' | 'rooftop' | 'vet' | 'street';
  camPos: [number, number, number];
  camTarget: [number, number, number];
  camCut: string;
}
