import type { Product } from "../types/product";

interface ProductSelectorProps {
  onSelect: (productId: string) => void;
  products: Product[];
  selectedProductId: string | null;
}

export function ProductSelector({
  onSelect,
  products,
  selectedProductId,
}: ProductSelectorProps) {
  return (
    <section className="product-picker" aria-label="Product selector">
      <div className="product-picker__header">
        <div>
          <span>Collection</span>
          <strong>Choose your pair</strong>
        </div>
        <span className="product-count">{products.length} styles</span>
      </div>

      <div className="product-list">
        {products.map((product) => {
          const selected = product.id === selectedProductId;

          return (
            <button
              aria-pressed={selected}
              className={`product-card ${selected ? "is-selected" : ""}`}
              key={product.id}
              onClick={() => onSelect(product.id)}
              type="button"
            >
              <span className="product-card__image">
                <img alt="" src={product.imageUrl} />
              </span>
              <span className="product-card__copy">
                <strong>{product.name}</strong>
                <small>{product.category}</small>
              </span>
              <span className="product-card__check" aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
