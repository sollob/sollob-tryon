import type { Matrix, NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { HeadPose } from "../types/jewelry";

const LANDMARKS = {
  chin: 152,
  forehead: 10,
  leftEyeOuter: 33,
  leftFaceEdge: 234,
  noseTip: 1,
  rightEyeOuter: 263,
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

export function estimateHeadPose(
  landmarks: NormalizedLandmark[],
  videoWidth: number,
  videoHeight: number,
  transformationMatrix?: Matrix,
): HeadPose | null {
  if (landmarks.length <= LANDMARKS.rightFaceEdge) {
    return null;
  }

  const leftEye = landmarks[LANDMARKS.leftEyeOuter];
  const rightEye = landmarks[LANDMARKS.rightEyeOuter];
  const leftEdge = landmarks[LANDMARKS.leftFaceEdge];
  const rightEdge = landmarks[LANDMARKS.rightFaceEdge];
  const nose = landmarks[LANDMARKS.noseTip];
  const forehead = landmarks[LANDMARKS.forehead];
  const chin = landmarks[LANDMARKS.chin];
  const eyeCenter = midpoint(leftEye, rightEye);
  const faceCenter = midpoint(leftEdge, rightEdge);

  const faceHalfWidth = Math.max(
    Math.abs(rightEdge.x - leftEdge.x) / 2,
    0.001,
  );
  const horizontalYawSignal = clamp(
    (nose.x - faceCenter.x) / faceHalfWidth,
    -0.98,
    0.98,
  );
  const sideDepthSignal = clamp(
    (leftEdge.z - rightEdge.z) / 0.18,
    -1,
    1,
  );
  const yawSignal = clamp(
    horizontalYawSignal * 0.78 + sideDepthSignal * 0.22,
    -0.98,
    0.98,
  );

  const upperFace = Math.max(nose.y - forehead.y, 0.001);
  const lowerFace = Math.max(chin.y - nose.y, 0.001);
  const facePitchSignal = clamp(
    (lowerFace - upperFace) / (lowerFace + upperFace),
    -0.8,
    0.8,
  );
  const eyeToChin = Math.max(chin.y - eyeCenter.y, 0.001);
  const noseVerticalRatio = (nose.y - eyeCenter.y) / eyeToChin;
  const featurePitchSignal = clamp((noseVerticalRatio - 0.46) * 2.4, -0.8, 0.8);
  const pitchSignal = facePitchSignal * 0.45 + featurePitchSignal * 0.55;

  const landmarkPose: HeadPose = {
    pitch: pitchSignal * 65,
    roll:
      (Math.atan2(
        (rightEye.y - leftEye.y) * videoHeight,
        (rightEye.x - leftEye.x) * videoWidth,
      ) *
        180) /
      Math.PI,
    yaw: (Math.asin(yawSignal) * 180) / Math.PI,
  };

  const matrixPose = estimateMatrixHeadPose(transformationMatrix);
  if (!matrixPose) {
    return landmarkPose;
  }

  return {
    pitch: matrixPose.pitch * 0.78 + landmarkPose.pitch * 0.22,
    roll: matrixPose.roll * 0.86 + landmarkPose.roll * 0.14,
    yaw: matrixPose.yaw * 0.9 + landmarkPose.yaw * 0.1,
  };
}

function estimateMatrixHeadPose(matrix?: Matrix): HeadPose | null {
  if (
    !matrix ||
    matrix.rows < 3 ||
    matrix.columns < 3 ||
    matrix.data.length < matrix.columns * 3
  ) {
    return null;
  }

  const stride = matrix.rows;
  const r00 = matrix.data[0];
  const r10 = matrix.data[1];
  const r20 = matrix.data[2];
  const r21 = matrix.data[stride + 2];
  const r22 = matrix.data[stride * 2 + 2];

  if (![r00, r10, r20, r21, r22].every(Number.isFinite)) {
    return null;
  }

  const toDegrees = 180 / Math.PI;
  return {
    pitch: Math.atan2(r21, r22) * toDegrees,
    roll: Math.atan2(r10, r00) * toDegrees,
    yaw: Math.atan2(-r20, Math.hypot(r21, r22)) * toDegrees,
  };
}
