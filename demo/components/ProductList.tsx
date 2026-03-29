import { useRenderTracker } from "../../adapters/react/useRenderTracker";
import type { Product } from "../types";

type ProductListProps = {
  products: Product[];
  onAddToCart: (product: Product) => void;
};

export default function ProductList({
  products,
  onAddToCart,
}: ProductListProps) {
  useRenderTracker("ProductList");

  return (
    <section className="surface-card demo-panel">
      <div className="section-head">
        <div>
          <p className="section-kicker">Inputs</p>
          <h2>Product catalog</h2>
        </div>
        <p className="section-caption">
          Each action below produces a state change that the visualizer can trace.
        </p>
      </div>
      <ul className="product-grid">
        {products.map((product) => (
          <li key={product.id} className="product-card">
            <div className="product-meta">
              <div>
                <h3 className="product-name">{product.name}</h3>
                <p className="product-caption">Creates a cart mutation event.</p>
              </div>
              <div className="price-tag">${product.price}</div>
            </div>
            <button
              type="button"
              className="action-button"
              onClick={() => onAddToCart(product)}
            >
              Add to cart
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
