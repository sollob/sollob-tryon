import type { CameraState } from "../types/camera";
import type { TrackingMetrics } from "../types/tracking";

interface TrackingStatusProps {
  cameraState: CameraState;
  metrics: TrackingMetrics;
}

const STATUS_LABELS = {
  idle: "Camera off",
  initializing: "Loading model",
  searching: "Finding face",
  tracking: "Face tracked",
  error: "Tracking error",
};

export function TrackingStatus({
  cameraState,
  metrics,
}: TrackingStatusProps) {
  const state =
    cameraState === "requesting" ? "initializing" : metrics.trackingState;
  const isTracking = state === "tracking";

  return (
    <div className="tracking-status" aria-live="polite">
      <div className={`status-pill status-pill--${state}`}>
        <span className="status-dot" />
        <span>{STATUS_LABELS[state]}</span>
      </div>

      <div className="metric-pill">
        <span className="metric-value">{metrics.fps}</span>
        <span className="metric-label">FPS</span>
      </div>

      {isTracking && (
        <div className="metric-pill metric-pill--landmarks">
          <span className="metric-value">{metrics.landmarkCount}</span>
          <span className="metric-label">points</span>
        </div>
      )}
    </div>
  );
}
