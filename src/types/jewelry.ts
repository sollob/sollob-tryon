export type EarringSide = "left" | "right";

export interface HeadPose {
  pitch: number;
  roll: number;
  yaw: number;
}

export interface EarringTransform {
  angle: number;
  height: number;
  opacity: number;
  visible: boolean;
  widthScale: number;
  x: number;
  y: number;
}

export interface EarringPlacement {
  headPose: HeadPose;
  transforms: Record<EarringSide, EarringTransform>;
}

export interface NecklaceTransform {
  angle: number;
  opacity: number;
  scale: number;
  visible: boolean;
  x: number;
  y: number;
}

export interface NecklacePlacement {
  headPose: HeadPose;
  transform: NecklaceTransform;
}
