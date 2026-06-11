import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { loadProductImage } from "../services/productService";
import type { ProductFitAdjustment, ProductRendererHandle } from "../types/rendering";
import type { EarringSide, EarringTransform } from "../types/jewelry";
import { estimateEarringPlacement } from "../vision/earringGeometry";
import { smoothEarringTransform } from "../vision/transformSmoothing";

interface EarringRendererProps {
  adjustment: ProductFitAdjustment;
  className?: string;
  hidden?: boolean;
  leftEarringSrc?: string;
  rightEarringSrc?: string;
  showLeft?: boolean;
  showRight?: boolean;
  smoothing?: number;
}

const DEFAULT_EARRING_SRC = "/assets/gold-drop-earring.png";
const TRACKING_LOSS_GRACE_MS = 180;

export const EarringRenderer = forwardRef<
  ProductRendererHandle,
  EarringRendererProps
>(function EarringRenderer(
  {
    adjustment,
    className = "",
    hidden = false,
    leftEarringSrc = DEFAULT_EARRING_SRC,
    rightEarringSrc = DEFAULT_EARRING_SRC,
    showLeft = true,
    showRight = true,
    smoothing = 0.28,
  },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Record<EarringSide, HTMLImageElement | null>>({
    left: null,
    right: null,
  });
  const transformsRef = useRef<Record<EarringSide, EarringTransform | null>>({
    left: null,
    right: null,
  });
  const lossTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([
      loadProductImage(leftEarringSrc),
      loadProductImage(rightEarringSrc),
    ]).then(([left, right]) => {
      if (!cancelled) {
        imagesRef.current = { left, right };
      }
    }).catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, [leftEarringSrc, rightEarringSrc]);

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
        transformsRef.current = { left: null, right: null };
        if (lossTimerRef.current) {
          clearTimeout(lossTimerRef.current);
          lossTimerRef.current = null;
        }
      };

      const drawEarring = (
        context: CanvasRenderingContext2D,
        side: EarringSide,
        transform: EarringTransform,
        videoWidth: number,
        videoHeight: number,
      ) => {
        const image = imagesRef.current[side];
        if (
          hidden ||
          !transform.visible ||
          !image?.complete ||
          !image.naturalWidth
        ) {
          return;
        }

        const height = transform.height * videoHeight * adjustment.scale;
        const width =
          height *
          (image.naturalWidth / image.naturalHeight) *
          transform.widthScale;

        context.save();
        context.globalAlpha = transform.opacity;
        context.shadowBlur = height * 0.045;
        context.shadowColor = `rgba(0, 0, 0, ${0.3 * transform.opacity})`;
        context.shadowOffsetX = transform.widthScale < 0.75 ? height * 0.018 : 0;
        context.shadowOffsetY = height * 0.018;
        context.translate(
          transform.x * videoWidth + adjustment.offsetX,
          transform.y * videoHeight + adjustment.offsetY,
        );
        context.rotate(transform.angle + (adjustment.rotation * Math.PI) / 180);
        context.drawImage(image, -width / 2, -height * 0.025, width, height);
        context.restore();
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
          if (!canvas || !videoWidth || !videoHeight) {
            return;
          }

          if (canvas.width !== videoWidth || canvas.height !== videoHeight) {
            canvas.width = videoWidth;
            canvas.height = videoHeight;
          }

          const placement = estimateEarringPlacement(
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

          const amount = Math.min(1.8, Math.max(0.5, smoothing / 0.28));
          transformsRef.current.left = smoothEarringTransform(
            transformsRef.current.left,
            placement.transforms.left,
            amount,
          );
          transformsRef.current.right = smoothEarringTransform(
            transformsRef.current.right,
            placement.transforms.right,
            amount,
          );

          const drawOrder: EarringSide[] =
            placement.headPose.yaw >= 0
              ? ["left", "right"]
              : ["right", "left"];

          for (const side of drawOrder) {
            const shouldDraw = side === "left" ? showLeft : showRight;
            const transform = transformsRef.current[side];
            if (shouldDraw && transform) {
              drawEarring(context, side, transform, videoWidth, videoHeight);
            }
          }
        },
      };
    },
    [adjustment, hidden, showLeft, showRight, smoothing],
  );

  return (
    <canvas
      aria-hidden="true"
      className={`earring-layer ${hidden ? "is-hidden" : ""} ${className}`.trim()}
      ref={canvasRef}
    />
  );
});
