import type { CameraDevice, CameraState } from "../types/camera";
import { CameraSwitchIcon, ChevronIcon } from "./icons";

interface CameraControlsProps {
  cameraState: CameraState;
  devices: CameraDevice[];
  selectedDeviceId: string;
  onSelectCamera: (deviceId: string) => void;
  onSwitchFacingMode: () => void;
}

export function CameraControls({
  cameraState,
  devices,
  selectedDeviceId,
  onSelectCamera,
  onSwitchFacingMode,
}: CameraControlsProps) {
  const disabled = cameraState === "requesting";

  return (
    <div className="camera-controls">
      <label className="camera-select">
        <span className="sr-only">Select camera</span>
        <select
          aria-label="Select camera"
          disabled={disabled || devices.length === 0}
          onChange={(event) => onSelectCamera(event.target.value)}
          value={selectedDeviceId}
        >
          {devices.length === 0 ? (
            <option value="">Camera</option>
          ) : (
            devices.map((device) => (
              <option key={device.deviceId} value={device.deviceId}>
                {device.label}
              </option>
            ))
          )}
        </select>
        <ChevronIcon />
      </label>

      <button
        aria-label="Switch front and rear camera"
        className="icon-button"
        disabled={disabled}
        onClick={onSwitchFacingMode}
        type="button"
      >
        <CameraSwitchIcon />
      </button>
    </div>
  );
}
