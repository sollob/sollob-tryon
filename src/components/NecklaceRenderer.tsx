import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { loadProductImage } from "../services/productService";
import type { NecklaceTransform } from "../types/jewelry";
import type {
  ProductFitAdjustment,
  ProductRendererHandle,
} from "../types/rendering";
import { estimateNecklacePlacement } from "../vision/necklaceGeometry";
import { smoothNecklaceTransform } from "../vision/transformSmoothing";

interface NecklaceRendererProps {
  adjustment: ProductFitAdjustment;
  className?: string;
  hidden?: boolean;
  imageSrc: string;
  smoothing?: number;
}

const TRACKING_LOSS_GRACE_MS = 180;

export const NecklaceRenderer = forwardRef<
  ProductRendererHandle,
  NecklaceRendererProps
>(function NecklaceRenderer(
  {
    adjustment,
    className = "",
    hidden = false,
    imageSrc,
    smoothing = 0.28,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const transformRef = useRef<NecklaceTransform | null>(null);
  const lossTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    void loadProductImage(imageSrc)
      .then((image) => {
        if (!cancelled) {
          imageRef.current = image;
        }
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [imageSrc]);

  useEffect(
    () => () => {
      if (lossTimerRef.current) {
        clearTimeout(lossTimerRef.current);
      }
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => {
      const clear = () => {
        const canvas = canvasRef.current;
        if (canvas) {
          canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        }
        transformRef.current = null;
        if (lossTimerRef.current) {
          clearTimeout(lossTimerRef.current);
          lossTimerRef.current = null;
        }
      };

      return {
        clear,
        getCanvas: () => canvasRef.current,
        render: (frame) => {
          if (!frame) {
            if (!lossTimerRef.current) {
              lossTimerRef.current = setTimeout(clear, TRACKING_LOSS_GRACE_MS);
            }
            return;
          }

          if (lossTimerRef.current) {
            clearTimeout(lossTimerRef.current);
            lossTimerRef.current = null;
          }

          const { landmarks, transformationMatrix, videoHeight, videoWidth } =
            frame;
          const canvas = canvasRef.current;
          const image = imageRef.current;

          if (!canvas || !image || !videoWidth || !videoHeight) {
            return;
          }

          if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
            canvas.width = videoWidth;
            canvas.height = videoHeight;
          }

          const placement = estimateNecklacePlacement(
            landmarks,
            videoWidth,
            videoHeight,
            transformationMatrix,
          );
          const context = canvas.getContext("2d");

          if (!context) {
            return;
          }

          if (!placement) {
            if (!lossTimerRef.current) {
              lossTimerRef.current = setTimeout(clear, TRACKING_LOSS_GRACE_MS);
            }
            return;
          }

          context.clearRect(0, 0, canvas.width, canvas.height);

          transformRef.current = smoothNecklaceTransform(
            transformRef.current,
            placement.transform,
            Math.min(1.8, Math.max(0.5, smoothing / 0.28)),
          );

          if (!transformRef.current.visible || hidden || !image.naturalWidth) {
            return;
          }

          const width = videoWidth * transformRef.current.scale * adjustment.scale;
          const height = width * (image.naturalHeight / image.naturalWidth);

          context.save();
          context.globalAlpha = transformRef.current.opacity;
          context.shadowBlur = height * 0.04;
          context.shadowColor = `rgba(0, 0, 0, ${0.22 * transformRef.current.opacity})`;
          context.shadowOffsetY = height * 0.012;
          context.translate(
            transformRef.current.x * videoWidth + adjustment.offsetX,
            transformRef.current.y * videoHeight + adjustment.offsetY,
          );
          context.rotate(
            transformRef.current.angle + (adjustment.rotation * Math.PI) / 180,
          );
          context.drawImage(image, -width / 2, -height * 0.16, width, height);
          context.restore();
        },
      };
    },
    [adjustment, hidden, smoothing],
  );

  return (
    <canvas
      aria-hidden="true"
      className={`necklace-layer ${hidden ? "is-hidden" : ""} ${className}`.trim()}
      ref={canvasRef}
    />
  );
});
