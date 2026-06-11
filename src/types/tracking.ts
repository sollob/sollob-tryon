import type { Matrix, NormalizedLandmark } from "@mediapipe/tasks-vision";

export type ModelState = "idle" | "loading" | "ready" | "error";

export type TrackingState =
  | "idle"
  | "initializing"
  | "searching"
  | "tracking"
  | "error";

export interface TrackingMetrics {
  fps: number;
  landmarkCount: number;
  modelState: ModelState;
  trackingState: TrackingState;
  error: string | null;
}

export interface FaceLandmarkFrame {
  landmarks: NormalizedLandmark[];
  transformationMatrix?: Matrix;
  videoHeight: number;
  videoWidth: number;
}
