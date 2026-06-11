import type { Matrix, NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { HeadPose, NecklacePlacement } from "../types/jewelry";
import { estimateHeadPose } from "./headPose";

const LANDMARKS = {
  chin: 152,
  leftFaceEdge: 234,
  neckBase: 152,
  noseTip: 1,
  rightFaceEdge: 454,
} as const;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function midpoint(a: NormalizedLandmark, b: NormalizedLandmark) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  };
}

function estimateNecklaceTransform(
  chin: NormalizedLandmark,
  faceCenter: { x: number; y: number },
  pose: HeadPose,
  faceWidthPx: number,
  faceHeightPx: number,
  videoHeight: number,
): NecklacePlacement["transform"] {
  const distanceScale = clamp(
    (faceWidthPx * 0.56 + faceHeightPx * 0.16) / videoHeight,
    0.19,
    0.48,
  );
  const rollRadians = ((pose.roll * 0.45) * Math.PI) / 180;
  const verticalOffset =
    (faceWidthPx * 0.18) / videoHeight +
    (faceHeightPx * 0.055) / videoHeight +
    (pose.pitch / 90) * (faceHeightPx * 0.018) / videoHeight;
  const horizontalOffset = (pose.yaw / 90) * 0.01;

  return {
    angle: rollRadians,
    opacity: 1,
    scale: distanceScale,
    visible: true,
    x: faceCenter.x + horizontalOffset,
    y: chin.y + verticalOffset,
  };
}

export function estimateNecklacePlacement(
  landmarks: NormalizedLandmark[],
  videoWidth: number,
  videoHeight: number,
  transformationMatrix?: Matrix,
): NecklacePlacement | null {
  if (
    landmarks.length <= LANDMARKS.rightFaceEdge ||
    !videoWidth ||
    !videoHeight
  ) {
    return null;
  }

  const leftEdge = landmarks[LANDMARKS.leftFaceEdge];
  const rightEdge = landmarks[LANDMARKS.rightFaceEdge];
  const chin = landmarks[LANDMARKS.chin];
  const nose = landmarks[LANDMARKS.noseTip];
  const faceCenter = midpoint(leftEdge, rightEdge);
  const faceWidthPx = Math.hypot(
    (leftEdge.x - rightEdge.x) * videoWidth,
    (leftEdge.y - rightEdge.y) * videoHeight,
  );
  const faceHeightPx = Math.hypot(
    (nose.x - chin.x) * videoWidth,
    (nose.y - chin.y) * videoHeight,
  );

  if (faceWidthPx < 20 || faceHeightPx < 20) {
    return null;
  }

  const pose = estimateHeadPose(
    landmarks,
    videoWidth,
    videoHeight,
    transformationMatrix,
  );

  if (!pose) {
    return null;
  }

  return {
    headPose: pose,
    transform: estimateNecklaceTransform(
      chin,
      faceCenter,
      pose,
      faceWidthPx,
      faceHeightPx,
      videoHeight,
    ),
  };
}
