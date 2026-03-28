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
    <section>
      <h2>Products</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <div>{product.name}</div>
            <div>${product.price}</div>
            <button type="button" onClick={() => onAddToCart(product)}>
              Add to cart
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
