export interface StoryChapter {
  id: string;
  index: number;
  title: string;
  startTime: number;
  endTime: number;
}

export interface SubtitleCue {
  id: string;
  startTime: number;
  endTime: number;
  speaker: string;
  text: string;
  voiceRole: 'mom_calm' | 'mom_angry' | 'mom_panic' | 'duckling_a' | 'duckling_b' | 'duckling_c' | 'duckling_shy' | 'duckling_cry' | 'narrator';
  laugh?: boolean;
}

export type SfxCueType =
  | 'dog_bark'
  | 'traffic_bell'
  | 'car_brake'
  | 'picnic_open'
  | 'picnic_eat'
  | 'splash_big'
  | 'splash_flail'
  | 'giggle_group'
  | 'cry_sniffle'
  | 'swim_happy'
  | 'finale_chime';

export interface SfxCue {
  id: string;
  time: number;
  type: SfxCueType;
}

export interface PlaybackSnapshot {
  time: number;
  duration: number;
  isPlaying: boolean;
  isEnded: boolean;
  chapter: StoryChapter;
  subtitle: SubtitleCue | null;
}

export type DuckMood = 'normal' | 'angry' | 'scared' | 'sad' | 'happy';

export interface DuckPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  headYaw: number;
  headPitch: number;
  beakOpen: number;
  wingFlare: number;
  wingFlap: number;
  legSpeed: number;
  legKickFast: boolean;
  sitBlend: number;
  mood: DuckMood;
  crying: boolean;
  inWater: boolean;
  upsideDown: boolean;
  bagOnBack: boolean;
  bobOffset: number;
}

export type TrafficLightState = 'red' | 'yellow' | 'green';

export interface CarConfig {
  id: string;
  road: 1 | 2;
  lane: 1 | -1; // 1 moves +X, -1 moves -X
  baseX: number;
  speed: number;
  color: number;
  style: 'sedan' | 'suv' | 'hatch';
}
