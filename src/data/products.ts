import { ProductCategory, type Product } from "../types/product";

export const products: Product[] = [
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: -6, rotation: 0 },
    id: "gold-orbit",
    name: "Gold Orbit",
    imageUrl: "/assets/gold-drop-earring.png",
    category: ProductCategory.Earring,
  },
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: -6, rotation: 0 },
    id: "silver-orbit",
    name: "Silver Orbit",
    imageUrl: "/assets/silver-drop-earring.png",
    category: ProductCategory.Earring,
  },
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: -6, rotation: 0 },
    id: "rose-orbit",
    name: "Rose Orbit",
    imageUrl: "/assets/rose-drop-earring.png",
    category: ProductCategory.Earring,
  },
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: -6, rotation: 0 },
    id: "moon-orbit",
    name: "Moon Orbit",
    imageUrl: "/assets/moon-earring.png",
    category: ProductCategory.Earring,
  },
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: 26, rotation: 0 },
    id: "aurora-chain",
    name: "Aurora Chain",
    imageUrl: "/assets/aurora-necklace.png",
    category: ProductCategory.Necklace,
  },
  {
    adjustment: { scale: 1, offsetX: 0, offsetY: 22, rotation: 0 },
    id: "luna-pendant",
    name: "Luna Pendant",
    imageUrl: "/assets/luna-necklace.png",
    category: ProductCategory.Necklace,
  },
    {
    adjustment: { scale: 1, offsetX: 0, offsetY: 22, rotation: 0 },
    id: "gold-pendant",
    name: "Gold Pendant",
    imageUrl: "/assets/gold-necklace.png",
    category: ProductCategory.Necklace,
  },
];
