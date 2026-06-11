import type { CameraDevice, FacingMode } from "../types/camera";

const VIDEO_CONSTRAINTS = {
  width: { ideal: 1280 },
  height: { ideal: 1280 },
  frameRate: { ideal: 30, max: 60 },
};

export async function openCamera(
  facingMode: FacingMode,
  deviceId?: string,
): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Camera access is not supported by this browser.");
  }

  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      ...VIDEO_CONSTRAINTS,
      ...(deviceId
        ? { deviceId: { exact: deviceId } }
        : { facingMode: { ideal: facingMode } }),
    },
  });
}

export function stopCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

export async function listCameras(): Promise<CameraDevice[]> {
  if (!navigator.mediaDevices?.enumerateDevices) {
    return [];
  }

  const devices = await navigator.mediaDevices.enumerateDevices();

  return devices
    .filter((device) => device.kind === "videoinput")
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || `Camera ${index + 1}`,
    }));
}

export function getActiveCameraId(stream: MediaStream): string {
  return stream.getVideoTracks()[0]?.getSettings().deviceId ?? "";
}
