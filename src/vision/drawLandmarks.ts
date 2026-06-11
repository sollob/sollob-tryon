import type { NormalizedLandmark } from "@mediapipe/tasks-vision";

const LANDMARK_FILL = "rgba(137, 255, 214, 0.88)";
const LANDMARK_GLOW = "rgba(55, 255, 184, 0.38)";

export function resizeCanvasToVideo(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
): boolean {
  if (!video.videoWidth || !video.videoHeight) {
    return false;
  }

  if (
    canvas.width !== video.videoWidth ||
    canvas.height !== video.videoHeight
  ) {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
  }

  return true;
}

export function clearLandmarks(canvas: HTMLCanvasElement): void {
  canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
}

export function drawLandmarkPoints(
  canvas: HTMLCanvasElement,
  landmarks: NormalizedLandmark[],
): void {
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);

  const radius = Math.max(1.1, Math.min(canvas.width, canvas.height) * 0.0017);

  context.save();
  context.fillStyle = LANDMARK_FILL;
  context.shadowBlur = radius * 3;
  context.shadowColor = LANDMARK_GLOW;

  for (const landmark of landmarks) {
    context.beginPath();
    context.arc(
      landmark.x * canvas.width,
      landmark.y * canvas.height,
      radius,
      0,
      Math.PI * 2,
    );
    context.fill();
  }

  context.restore();
}
