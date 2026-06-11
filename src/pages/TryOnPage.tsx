import { useCallback, useEffect, useRef, useState } from "react";
import { CameraView } from "../components/CameraView";
import { FitAdjustmentControls } from "../components/FitAdjustmentControls";
import { ProductSelector } from "../components/ProductSelector";
import { TryOnControls } from "../components/TryOnControls";
import { useCamera } from "../hooks/useCamera";
import { useFaceTracking } from "../hooks/useFaceTracking";
import { useProducts } from "../hooks/useProducts";
import { downloadTryOnScreenshot } from "../services/screenshotService";
import type {
  ProductFitAdjustment,
  ProductRendererHandle,
  UserFitAdjustment,
} from "../types/rendering";
import type { FaceLandmarkFrame } from "../types/tracking";

const OFFSET_STEP = 5;
const SCALE_STEP = 0.05;
const SCALE_MIN = 0.5;
const SCALE_MAX = 2.0;
const OFFSET_MIN = -150;
const OFFSET_MAX = 150;

const DEFAULT_USER_FIT: UserFitAdjustment = {
  userOffsetX: 0,
  userOffsetY: 0,
  userScale: 1,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function TryOnPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const productRendererRef = useRef<ProductRendererHandle>(null);
  const [comparing, setComparing] = useState(false);
  const [userFit, setUserFit] = useState<UserFitAdjustment>(DEFAULT_USER_FIT);
  const { products, selectedProduct, selectProduct } = useProducts();
  const {
    cameraState,
    error: cameraError,
    facingMode,
    stream,
  } = useCamera();

  const handleLandmarks = useCallback((frame: FaceLandmarkFrame | null) => {
    productRendererRef.current?.render(frame);
  }, []);

  useEffect(() => {
    queueMicrotask(() => setUserFit(DEFAULT_USER_FIT));
  }, [selectedProduct?.id]);

  const metrics = useFaceTracking({
    active: cameraState === "ready",
    canvasRef,
    drawDebugLandmarks: false,
    onLandmarks: handleLandmarks,
    videoRef,
  });

  const finalAdjustment: ProductFitAdjustment = {
    offsetX: (selectedProduct?.adjustment.offsetX ?? 0) + userFit.userOffsetX,
    offsetY: (selectedProduct?.adjustment.offsetY ?? 0) + userFit.userOffsetY,
    rotation: selectedProduct?.adjustment.rotation ?? 0,
    scale: (selectedProduct?.adjustment.scale ?? 1) * userFit.userScale,
  };

  const takeScreenshot = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    downloadTryOnScreenshot(
      video,
      productRendererRef.current?.getCanvas() ?? null,
      facingMode,
    );
  }, [facingMode]);

  const changeScale = useCallback((delta: number) => {
    setUserFit((current) => ({
      ...current,
      userScale: clamp(current.userScale + delta, SCALE_MIN, SCALE_MAX),
    }));
  }, []);

  const changeOffsetX = useCallback((delta: number) => {
    setUserFit((current) => ({
      ...current,
      userOffsetX: clamp(current.userOffsetX + delta, OFFSET_MIN, OFFSET_MAX),
    }));
  }, []);

  const changeOffsetY = useCallback((delta: number) => {
    setUserFit((current) => ({
      ...current,
      userOffsetY: clamp(current.userOffsetY + delta, OFFSET_MIN, OFFSET_MAX),
    }));
  }, []);

  const resetFit = useCallback(() => {
    setUserFit(DEFAULT_USER_FIT);
  }, []);

  return (
    <main className="production-shell">
      <div className="production-try-on">
        <CameraView
          cameraError={cameraError}
          cameraState={cameraState}
          canvasRef={canvasRef}
          facingMode={facingMode}
          jewelryHidden={comparing}
          productAdjustment={finalAdjustment}
          product={selectedProduct}
          productRendererRef={productRendererRef}
          stream={stream}
          trackingError={metrics.error}
          videoRef={videoRef}
        />
        <TryOnControls
          cameraReady={cameraState === "ready"}
          comparing={comparing}
          onCompareEnd={() => setComparing(false)}
          onCompareStart={() => setComparing(true)}
          onScreenshot={takeScreenshot}
        />
        <ProductSelector
          onSelect={selectProduct}
          products={products}
          selectedProductId={selectedProduct?.id ?? null}
        />
        <FitAdjustmentControls
          cameraReady={cameraState === "ready"}
          onMoveDown={() => changeOffsetY(OFFSET_STEP)}
          onMoveLeft={() => changeOffsetX(-OFFSET_STEP)}
          onMoveRight={() => changeOffsetX(OFFSET_STEP)}
          onMoveUp={() => changeOffsetY(-OFFSET_STEP)}
          onReset={resetFit}
          onSizeDown={() => changeScale(-SCALE_STEP)}
          onSizeUp={() => changeScale(SCALE_STEP)}
        />
      </div>
    </main>
  );
}
