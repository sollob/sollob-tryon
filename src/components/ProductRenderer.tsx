import { forwardRef, useImperativeHandle, useRef } from "react";
import type { FacingMode } from "../types/camera";
import { ProductCategory, type Product } from "../types/product";
import type {
  ProductFitAdjustment,
  ProductRendererHandle,
} from "../types/rendering";
import { EarringRenderer } from "./EarringRenderer";
import { NecklaceRenderer } from "./NecklaceRenderer";

interface ProductRendererProps {
  adjustment: ProductFitAdjustment;
  facingMode: FacingMode;
  hidden: boolean;
  product: Product | null;
}

export const ProductRenderer = forwardRef<
  ProductRendererHandle,
  ProductRendererProps
>(function ProductRenderer({
  adjustment,
  facingMode,
  hidden,
  product,
}, ref) {
  const earringRendererRef = useRef<ProductRendererHandle>(null);
  const necklaceRendererRef = useRef<ProductRendererHandle>(null);

  useImperativeHandle(ref, () => {
    const activeRef =
      product?.category === ProductCategory.Necklace
        ? necklaceRendererRef
        : earringRendererRef;

    return {
      clear: () => activeRef.current?.clear(),
      getCanvas: () => activeRef.current?.getCanvas() ?? null,
      render: (frame) => activeRef.current?.render(frame),
    };
  }, [product]);

  if (!product) {
    return null;
  }

  switch (product.category) {
    case ProductCategory.Earring:
      return (
        <EarringRenderer
          adjustment={adjustment}
          className={facingMode === "user" ? "is-mirrored" : ""}
          hidden={hidden}
          leftEarringSrc={product.imageUrl}
          ref={earringRendererRef}
          rightEarringSrc={product.imageUrl}
        />
      );
    case ProductCategory.Necklace:
      return (
        <NecklaceRenderer
          adjustment={adjustment}
          className={facingMode === "user" ? "is-mirrored" : ""}
          hidden={hidden}
          imageSrc={product.imageUrl}
          ref={necklaceRendererRef}
        />
      );
    case ProductCategory.Ring:
    case ProductCategory.Bracelet:
    case ProductCategory.Watch:
    case ProductCategory.Glasses:
      return null;
    default:
      return null;
  }
});
