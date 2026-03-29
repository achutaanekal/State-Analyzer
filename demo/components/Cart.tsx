import { useRenderTracker } from "../../adapters/react/useRenderTracker";
import type { CartItem } from "../types";

type CartProps = {
  items: CartItem[];
  onRemoveItem: (productId: number) => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
};

export default function Cart({
  items,
  onRemoveItem,
  onUpdateQuantity,
}: CartProps) {
  useRenderTracker("Cart");

  const total = items.reduce(
    (runningTotal, item) => runningTotal + item.price * item.quantity,
    0,
  );

  return (
    <section className="surface-card demo-panel">
      <div className="section-head">
        <div>
          <p className="section-kicker">Result</p>
          <h2>Cart state</h2>
        </div>
        <p className="section-caption">
          Quantity changes and removals cause tracked updates and downstream renders.
        </p>
      </div>
      {items.length === 0 ? (
        <div className="cart-empty">
          <p>Your cart is empty.</p>
          <p className="muted-copy">Add a product to generate new state events.</p>
        </div>
      ) : (
        <ul className="cart-list">
          {items.map((item) => (
            <li key={item.id} className="cart-item">
              <div className="cart-item-top">
                <div>
                  <h3 className="product-name">{item.name}</h3>
                  <p className="muted-copy">Unit price ${item.price}</p>
                </div>
                <div className="price-tag">${item.price * item.quantity}</div>
              </div>
              <div className="quantity-control">
                <label htmlFor={`quantity-${item.id}`}>Quantity</label>
                <input
                  id={`quantity-${item.id}`}
                  className="quantity-input"
                  type="number"
                  min="0"
                  value={item.quantity}
                  onChange={(event) =>
                    onUpdateQuantity(item.id, Number(event.target.value))
                  }
                />
              </div>
              <button
                type="button"
                className="secondary-button"
                onClick={() => onRemoveItem(item.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="cart-summary">
        <span>Total</span>
        <strong>${total}</strong>
      </div>
    </section>
  );
}
