export type FacingMode = "user" | "environment";

export type CameraState = "idle" | "requesting" | "ready" | "error";

export interface CameraDevice {
  deviceId: string;
  label: string;
}
