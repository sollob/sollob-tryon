import type { FacingMode } from "../types/camera";

function drawLayer(
  context: CanvasRenderingContext2D,
  source: CanvasImageSource,
  width: number,
  height: number,
  mirrored: boolean,
) {
  context.save();
  if (mirrored) {
    context.translate(width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(source, 0, 0, width, height);
  context.restore();
}

export function downloadTryOnScreenshot(
  video: HTMLVideoElement,
  jewelryCanvas: HTMLCanvasElement | null,
  facingMode: FacingMode,
): void {
  if (!video.videoWidth || !video.videoHeight) {
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d");

  if (!context) {
    return;
  }

  const mirrored = facingMode === "user";
  drawLayer(context, video, canvas.width, canvas.height, mirrored);

  if (jewelryCanvas?.width && jewelryCanvas.height) {
    drawLayer(context, jewelryCanvas, canvas.width, canvas.height, mirrored);
  }

  const link = document.createElement("a");
  link.download = `sollob-tryon-${new Date().toISOString().replaceAll(":", "-")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
