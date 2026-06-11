import {
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import type {
  FaceLandmarkFrame,
  TrackingMetrics,
  TrackingState,
} from "../types/tracking";
import {
  detectFaceLandmarks,
  getFaceLandmarker,
} from "../vision/faceLandmarker";
import {
  clearLandmarks,
  drawLandmarkPoints,
  resizeCanvasToVideo,
} from "../vision/drawLandmarks";

interface UseFaceTrackingOptions {
  active: boolean;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  drawDebugLandmarks?: boolean;
  onLandmarks?: (frame: FaceLandmarkFrame | null) => void;
  videoRef: RefObject<HTMLVideoElement | null>;
}

const INITIAL_METRICS: TrackingMetrics = {
  fps: 0,
  landmarkCount: 0,
  modelState: "idle",
  trackingState: "idle",
  error: null,
};

export function useFaceTracking({
  active,
  canvasRef,
  drawDebugLandmarks = false,
  onLandmarks,
  videoRef,
}: UseFaceTrackingOptions): TrackingMetrics {
  const [metrics, setMetrics] = useState<TrackingMetrics>(INITIAL_METRICS);
  const trackingStateRef = useRef<TrackingState>("idle");

  useEffect(() => {
    const canvasAtStart = canvasRef.current;
    let cancelled = false;

    if (!active) {
      if (canvasAtStart) {
        clearLandmarks(canvasAtStart);
      }
      onLandmarks?.(null);
      trackingStateRef.current = "idle";
      queueMicrotask(() => {
        if (!cancelled) {
          setMetrics(INITIAL_METRICS);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    let animationFrameId = 0;
    let lastVideoTime = -1;
    let frameCount = 0;
    let fpsWindowStart = performance.now();

    trackingStateRef.current = "initializing";
    queueMicrotask(() => {
      if (!cancelled) {
        setMetrics({
          ...INITIAL_METRICS,
          modelState: "loading",
          trackingState: "initializing",
        });
      }
    });

    const updateTrackingState = (
      trackingState: TrackingState,
      landmarkCount: number,
    ) => {
      if (trackingStateRef.current === trackingState) {
        return;
      }

      trackingStateRef.current = trackingState;
      setMetrics((current) => ({
        ...current,
        landmarkCount,
        trackingState,
      }));
    };

    void getFaceLandmarker()
      .then((landmarker) => {
        if (cancelled) {
          return;
        }

        setMetrics((current) => ({
          ...current,
          modelState: "ready",
          trackingState: "searching",
        }));
        trackingStateRef.current = "searching";

        const trackFrame = () => {
          if (cancelled) {
            return;
          }

          const video = videoRef.current;
          const canvas = canvasRef.current;
          const now = performance.now();

          if (
            video &&
            canvas &&
            video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
            video.currentTime !== lastVideoTime &&
            resizeCanvasToVideo(canvas, video)
          ) {
            lastVideoTime = video.currentTime;

            try {
              const result = detectFaceLandmarks(landmarker, video, now);
              const landmarks = result.faceLandmarks[0] ?? [];

              if (landmarks.length > 0) {
                if (drawDebugLandmarks) {
                  drawLandmarkPoints(canvas, landmarks);
                } else {
                  clearLandmarks(canvas);
                }
                onLandmarks?.({
                  landmarks,
                  transformationMatrix:
                    result.facialTransformationMatrixes[0] ?? undefined,
                  videoHeight: video.videoHeight,
                  videoWidth: video.videoWidth,
                });
                updateTrackingState("tracking", landmarks.length);
              } else {
                clearLandmarks(canvas);
                onLandmarks?.(null);
                updateTrackingState("searching", 0);
              }

              frameCount += 1;
              const elapsed = now - fpsWindowStart;

              if (elapsed >= 500) {
                const fps = Math.round((frameCount * 1000) / elapsed);
                setMetrics((current) => ({
                  ...current,
                  fps,
                  landmarkCount: landmarks.length,
                }));
                frameCount = 0;
                fpsWindowStart = now;
              }
            } catch (trackingError) {
              const message =
                trackingError instanceof Error
                  ? trackingError.message
                  : "Face tracking failed.";
              setMetrics((current) => ({
                ...current,
                error: message,
                trackingState: "error",
              }));
              trackingStateRef.current = "error";
              clearLandmarks(canvas);
              onLandmarks?.(null);
              cancelled = true;
            }
          }

          animationFrameId = requestAnimationFrame(trackFrame);
        };

        animationFrameId = requestAnimationFrame(trackFrame);
      })
      .catch((modelError) => {
        if (cancelled) {
          return;
        }

        const message =
          modelError instanceof Error
            ? modelError.message
            : "Unable to load the face tracking model.";
        setMetrics({
          ...INITIAL_METRICS,
          modelState: "error",
          trackingState: "error",
          error: message,
        });
      });

    return () => {
      cancelled = true;
      cancelAnimationFrame(animationFrameId);
      if (canvasAtStart) {
        clearLandmarks(canvasAtStart);
      }
      onLandmarks?.(null);
    };
  }, [active, canvasRef, drawDebugLandmarks, onLandmarks, videoRef]);

  return metrics;
}
