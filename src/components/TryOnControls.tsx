import { CompareIcon, ScreenshotIcon } from "./icons";

interface TryOnControlsProps {
  cameraReady: boolean;
  comparing: boolean;
  onCompareEnd: () => void;
  onCompareStart: () => void;
  onScreenshot: () => void;
}

export function TryOnControls({
  cameraReady,
  comparing,
  onCompareEnd,
  onCompareStart,
  onScreenshot,
}: TryOnControlsProps) {
  return (
    <div className="try-on-controls">
      <button
        aria-label="Take screenshot"
        className="production-control production-control--capture"
        disabled={!cameraReady}
        onClick={onScreenshot}
        type="button"
      >
        <ScreenshotIcon />
        <span>Capture</span>
      </button>

      <button
        aria-label="Hold to compare without earrings"
        aria-pressed={comparing}
        className="production-control"
        disabled={!cameraReady}
        onPointerCancel={onCompareEnd}
        onPointerDown={onCompareStart}
        onPointerLeave={onCompareEnd}
        onPointerUp={onCompareEnd}
        type="button"
      >
        <CompareIcon />
        <span>{comparing ? "Before" : "Compare"}</span>
      </button>
    </div>
  );
}
