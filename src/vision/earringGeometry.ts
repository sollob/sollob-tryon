import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import type { Matrix } from "@mediapipe/tasks-vision";
import type {
  EarringPlacement,
  EarringSide,
  EarringTransform,
  HeadPose,
} from "../types/jewelry";
import { estimateHeadPose } from "./headPose";

const LANDMARKS = {
  chin: 152,
  leftFaceEdge: 234,
  leftJaw: 172,
  noseTip: 1,
  rightFaceEdge: 454,
  rightJaw: 397,
} as const;

const FAR_SIDE_HIDE_ANGLE = 60;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function mix(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

function estimateLobe(
  edge: NormalizedLandmark,
  jaw: NormalizedLandmark,
  side: EarringSide,
  pose: HeadPose,
  faceWidthPx: number,
  videoWidth: number,
  videoHeight: number,
): Pick<EarringTransform, "x" | "y"> {
  const direction = side === "left" ? -1 : 1;
  const yawRatio = clamp(pose.yaw / 90, -1, 1);
  const sideYaw = side === "left" ? yawRatio : -yawRatio;
  const outward =
    ((faceWidthPx * (0.045 + Math.max(0, -sideYaw) * 0.018)) / videoWidth) *
    direction;
  const pitchOffset = (pose.pitch / 90) * (faceWidthPx * 0.025) / videoHeight;

  return {
    x: mix(edge.x, jaw.x, 0.16) + outward,
    y:
      mix(edge.y, jaw.y, 0.3) -
      (faceWidthPx * 0.012) / videoHeight +
      pitchOffset,
  };
}

function createEarTransform(
  side: EarringSide,
  pose: HeadPose,
  lobe: Pick<EarringTransform, "x" | "y">,
  baseHeight: number,
): EarringTransform {
  const signedYaw = side === "left" ? pose.yaw : -pose.yaw;
  const farSideAmount = clamp(signedYaw / FAR_SIDE_HIDE_ANGLE, 0, 1);
  const nearSideAmount = clamp(-signedYaw / 90, 0, 1);
  const hidden = signedYaw > FAR_SIDE_HIDE_ANGLE;
  const pitchScale = 1 - clamp(Math.abs(pose.pitch) / 90, 0, 1) * 0.08;

  return {
    angle:
      ((pose.roll * 0.72 + (side === "left" ? -1 : 1) * pose.yaw * 0.06) *
        Math.PI) /
      180,
    height:
      baseHeight *
      (1 + nearSideAmount * 0.13 - farSideAmount * 0.2) *
      pitchScale,
    opacity: hidden ? 0 : 1 - farSideAmount * 0.38,
    visible: !hidden,
    widthScale: clamp(
      1 + nearSideAmount * 0.08 - farSideAmount * 0.62,
      0.32,
      1.1,
    ),
    x: lobe.x,
    y: lobe.y,
  };
}

export function estimateEarringPlacement(
  landmarks: NormalizedLandmark[],
  videoWidth: number,
  videoHeight: number,
  transformationMatrix?: Matrix,
): EarringPlacement | null {
  if (
    landmarks.length <= LANDMARKS.rightFaceEdge ||
    !videoWidth ||
    !videoHeight
  ) {
    return null;
  }

  const leftEdge = landmarks[LANDMARKS.leftFaceEdge];
  const leftJaw = landmarks[LANDMARKS.leftJaw];
  const rightEdge = landmarks[LANDMARKS.rightFaceEdge];
  const rightJaw = landmarks[LANDMARKS.rightJaw];
  const chin = landmarks[LANDMARKS.chin];
  const nose = landmarks[LANDMARKS.noseTip];
  const faceWidth = Math.hypot(
    (leftEdge.x - rightEdge.x) * videoWidth,
    (leftEdge.y - rightEdge.y) * videoHeight,
  );

  if (faceWidth < 20) {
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

  const faceHeight = Math.hypot(
    (nose.x - chin.x) * videoWidth,
    (nose.y - chin.y) * videoHeight,
  );
  const distanceScale = clamp(
    (faceWidth * 0.22 + faceHeight * 0.11) / videoHeight,
    0.065,
    0.24,
  );
  const leftLobe = estimateLobe(
    leftEdge,
    leftJaw,
    "left",
    pose,
    faceWidth,
    videoWidth,
    videoHeight,
  );
  const rightLobe = estimateLobe(
    rightEdge,
    rightJaw,
    "right",
    pose,
    faceWidth,
    videoWidth,
    videoHeight,
  );

  return {
    headPose: pose,
    transforms: {
      left: createEarTransform("left", pose, leftLobe, distanceScale),
      right: createEarTransform("right", pose, rightLobe, distanceScale),
    },
  };
}
