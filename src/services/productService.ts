import { products } from "../data/products";
import type { Product } from "../types/product";

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function getProducts(): Product[] {
  return products;
}

export function loadProductImage(imageUrl: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(imageUrl);
  if (cached) {
    return cached;
  }

  const request = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error(`Unable to load product image: ${imageUrl}`));
    image.src = imageUrl;
  });

  imageCache.set(imageUrl, request);
  void request.catch(() => imageCache.delete(imageUrl));
  return request;
}

export function preloadProductImages(products: Product[]): Promise<void> {
  return Promise.allSettled(
    products.map((product) => loadProductImage(product.imageUrl)),
  ).then(() => undefined);
}
