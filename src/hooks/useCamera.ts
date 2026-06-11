import { useCallback, useEffect, useRef, useState } from "react";
import {
  getActiveCameraId,
  listCameras,
  openCamera,
  stopCamera,
} from "../services/cameraService";
import type {
  CameraDevice,
  CameraState,
  FacingMode,
} from "../types/camera";

interface UseCameraResult {
  cameraState: CameraState;
  devices: CameraDevice[];
  error: string | null;
  facingMode: FacingMode;
  selectedDeviceId: string;
  stream: MediaStream | null;
  selectCamera: (deviceId: string) => Promise<void>;
  switchFacingMode: () => Promise<void>;
}

export function useCamera(): UseCameraResult {
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [devices, setDevices] = useState<CameraDevice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<FacingMode>("user");
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);

  const startCamera = useCallback(
    async (nextFacingMode: FacingMode, deviceId?: string) => {
      const requestId = ++requestIdRef.current;
      setCameraState("requesting");
      setError(null);

      try {
        const nextStream = await openCamera(nextFacingMode, deviceId);

        if (requestId !== requestIdRef.current) {
          stopCamera(nextStream);
          return;
        }

        stopCamera(streamRef.current);
        streamRef.current = nextStream;
        setStream(nextStream);
        setSelectedDeviceId(getActiveCameraId(nextStream));
        setDevices(await listCameras());
        setCameraState("ready");
      } catch (cameraError) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        const message =
          cameraError instanceof Error
            ? cameraError.message
            : "Unable to access the camera.";
        setError(message);
        setCameraState("error");
      }
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (!cancelled) {
        void startCamera("user");
      }
    });

    const handleDeviceChange = () => {
      void listCameras().then(setDevices);
    };

    navigator.mediaDevices?.addEventListener("devicechange", handleDeviceChange);

    return () => {
      cancelled = true;
      requestIdRef.current += 1;
      navigator.mediaDevices?.removeEventListener(
        "devicechange",
        handleDeviceChange,
      );
      stopCamera(streamRef.current);
    };
  }, [startCamera]);

  const selectCamera = useCallback(
    async (deviceId: string) => {
      if (!deviceId || deviceId === selectedDeviceId) {
        return;
      }

      await startCamera(facingMode, deviceId);
    },
    [facingMode, selectedDeviceId, startCamera],
  );

  const switchFacingMode = useCallback(async () => {
    const nextFacingMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacingMode);
    await startCamera(nextFacingMode);
  }, [facingMode, startCamera]);

  return {
    cameraState,
    devices,
    error,
    facingMode,
    selectedDeviceId,
    stream,
    selectCamera,
    switchFacingMode,
  };
}
