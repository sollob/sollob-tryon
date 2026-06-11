import type { FaceLandmarkFrame } from "./tracking";

export interface ProductFitAdjustment {
  offsetX: number;
  offsetY: number;
  rotation: number;
  scale: number;
}

export interface UserFitAdjustment {
  userOffsetX: number;
  userOffsetY: number;
  userScale: number;
}

export interface ProductRendererHandle {
  clear: () => void;
  getCanvas: () => HTMLCanvasElement | null;
  render: (frame: FaceLandmarkFrame | null) => void;
}
