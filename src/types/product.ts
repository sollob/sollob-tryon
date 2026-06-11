export enum ProductCategory {
  Earring = "earring",
  Necklace = "necklace",
  Ring = "ring",
  Bracelet = "bracelet",
  Watch = "watch",
  Glasses = "glasses",
}

export interface ProductAdjustmentDefaults {
  offsetX: number;
  offsetY: number;
  rotation: number;
  scale: number;
}

export interface Product {
  adjustment: ProductAdjustmentDefaults;
  id: string;
  name: string;
  imageUrl: string;
  category: ProductCategory;
}
