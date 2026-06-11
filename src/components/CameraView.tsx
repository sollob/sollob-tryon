import { useEffect, type RefObject } from "react";
import type { CameraState, FacingMode } from "../types/camera";
import type { Product } from "../types/product";
import type {
  ProductFitAdjustment,
  ProductRendererHandle,
} from "../types/rendering";
import { FaceScanIcon } from "./icons";
import { ProductRenderer } from "./ProductRenderer";

interface CameraViewProps {
  cameraError: string | null;
  cameraState: CameraState;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  productRendererRef: RefObject<ProductRendererHandle | null>;
  facingMode: FacingMode;
  jewelryHidden: boolean;
  productAdjustment: ProductFitAdjustment;
  product: Product | null;
  stream: MediaStream | null;
  trackingError: string | null;
  videoRef: RefObject<HTMLVideoElement | null>;
}

export function CameraView({
  cameraError,
  cameraState,
  canvasRef,
  productRendererRef,
  facingMode,
  jewelryHidden,
  productAdjustment,
  product,
  stream,
  trackingError,
  videoRef,
}: CameraViewProps) {
  useEffect(() => {
    const video = videoRef.current;

    if (!video || !stream) {
      return;
    }

    video.srcObject = stream;
    void video.play();

    return () => {
      video.srcObject = null;
    };
  }, [stream, videoRef]);

  const showMessage = cameraState !== "ready" || Boolean(trackingError);
  const message =
    cameraError ??
    trackingError ??
    (cameraState === "requesting"
      ? "Allow camera access to begin face tracking."
      : "Preparing camera...");

  return (
    <section className="camera-stage" aria-label="Face tracking camera preview">
      <video
        aria-label="Live camera feed"
        autoPlay
        className={`camera-feed ${facingMode === "user" ? "is-mirrored" : ""}`}
        muted
        playsInline
        ref={videoRef}
      />
      <canvas
        aria-hidden="true"
        className="debug-landmark-layer"
        ref={canvasRef}
      />
      <ProductRenderer
        adjustment={productAdjustment}
        facingMode={facingMode}
        hidden={jewelryHidden}
        product={product}
        ref={productRendererRef}
      />

      {showMessage && (
        <div className={`stage-message ${cameraError || trackingError ? "is-error" : ""}`}>
          <div className="message-icon">
            <FaceScanIcon />
          </div>
          <strong>
            {cameraError || trackingError ? "Camera unavailable" : "Getting ready"}
          </strong>
          <span>{message}</span>
        </div>
      )}
    </section>
  );
}
