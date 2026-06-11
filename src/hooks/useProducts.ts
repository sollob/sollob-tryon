import { useEffect, useMemo, useState } from "react";
import { getProducts, preloadProductImages } from "../services/productService";
import type { Product } from "../types/product";

interface UseProductsResult {
  products: Product[];
  selectedProduct: Product | null;
  selectProduct: (productId: string) => void;
}

export function useProducts(): UseProductsResult {
  const products = useMemo(() => getProducts(), []);
  const [selectedProductId, setSelectedProductId] = useState(
    products[0]?.id ?? "",
  );

  useEffect(() => {
    void preloadProductImages(products);
  }, [products]);

  return {
    products,
    selectedProduct:
      products.find((product) => product.id === selectedProductId) ?? null,
    selectProduct: setSelectedProductId,
  };
}
