export interface BodyPart {
  id: string;
  // Image source: either a phone image URI or a built-in drawn part
  kind: 'image' | 'builtin';
  uri?: string;
  asset?: number;
  sprite?: {
    sourceWidth: number;
    sourceHeight: number;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  builtin?: string; // name of a drawn part, e.g. 'eyeA'
  // Position of the part anchor relative to the character canvas center,
  // stored as fractions of canvas width/height (-1..1)
  x: number;
  y: number;
  scale: number;
  rotation: number; // degrees
  // Animation: how this part reacts to motion
  swingAmp: number; // rotation degrees at full swing
  swingLag: number; // 0..1 how much it follows the body vs lags behind
  depth: number; // z-order, higher drawn on top
}

export interface CharacterAnimation {
  id: string;
  name: string;
  // motion params driving the whole rig
  bobAmp: number; // vertical bobbing fraction of canvas height
  bobSpeed: number; // cycles per 10s
  swayAmp: number; // horizontal sway fraction
  swaySpeed: number;
  turnAmp: number; // global rotation degrees
  turnSpeed: number;
}

export interface Character {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  parts: BodyPart[];
  animations: CharacterAnimation[];
  activeAnimationId: string;
}

export interface AppSettings {
  quality: 'low' | 'medium' | 'high';
  showFps: boolean;
  mirrorMode: boolean;
  sensitivity: number; // 0.2..3 motion multiplier
}
