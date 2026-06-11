import type { EarringTransform, NecklaceTransform } from "../types/jewelry";

const POSITION_DEAD_ZONE = 0.0012;
const ANGLE_DEAD_ZONE = 0.006;
const SCALE_DEAD_ZONE = 0.001;
const POSITION_SMOOTHING = 0.34;
const ROTATION_SMOOTHING = 0.2;
const SCALE_SMOOTHING = 0.22;
const OPACITY_SMOOTHING = 0.38;

function interpolate(
  current: number,
  target: number,
  amount: number,
  deadZone = 0,
): number {
  if (Math.abs(target - current) < deadZone) {
    return current;
  }

  return current + (target - current) * amount;
}

export function smoothEarringTransform(
  current: EarringTransform | null,
  target: EarringTransform,
  amount = 1,
): EarringTransform {
  if (!current) {
    return target;
  }

  return {
    angle: interpolate(
      current.angle,
      target.angle,
      ROTATION_SMOOTHING * amount,
      ANGLE_DEAD_ZONE,
    ),
    height: interpolate(
      current.height,
      target.height,
      SCALE_SMOOTHING * amount,
      SCALE_DEAD_ZONE,
    ),
    opacity: interpolate(
      current.opacity,
      target.opacity,
      OPACITY_SMOOTHING * amount,
    ),
    visible: target.visible,
    widthScale: interpolate(
      current.widthScale,
      target.widthScale,
      SCALE_SMOOTHING * amount,
      SCALE_DEAD_ZONE,
    ),
    x: interpolate(
      current.x,
      target.x,
      POSITION_SMOOTHING * amount,
      POSITION_DEAD_ZONE,
    ),
    y: interpolate(
      current.y,
      target.y,
      POSITION_SMOOTHING * amount,
      POSITION_DEAD_ZONE,
    ),
  };
}

export function smoothNecklaceTransform(
  current: NecklaceTransform | null,
  target: NecklaceTransform,
  amount = 1,
): NecklaceTransform {
  if (!current) {
    return target;
  }

  return {
    angle: interpolate(
      current.angle,
      target.angle,
      ROTATION_SMOOTHING * amount,
      ANGLE_DEAD_ZONE,
    ),
    opacity: interpolate(
      current.opacity,
      target.opacity,
      OPACITY_SMOOTHING * amount,
    ),
    scale: interpolate(
      current.scale,
      target.scale,
      SCALE_SMOOTHING * amount,
      SCALE_DEAD_ZONE,
    ),
    visible: target.visible,
    x: interpolate(
      current.x,
      target.x,
      POSITION_SMOOTHING * amount,
      POSITION_DEAD_ZONE,
    ),
    y: interpolate(
      current.y,
      target.y,
      POSITION_SMOOTHING * amount,
      POSITION_DEAD_ZONE,
    ),
  };
}
