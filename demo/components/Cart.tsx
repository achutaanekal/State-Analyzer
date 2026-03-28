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
    <section>
      <h2>Cart</h2>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <div>{item.name}</div>
              <div>${item.price}</div>
              <label>
                Quantity
                <input
                  type="number"
                  min="0"
                  value={item.quantity}
                  onChange={(event) =>
                    onUpdateQuantity(item.id, Number(event.target.value))
                  }
                />
              </label>
              <button type="button" onClick={() => onRemoveItem(item.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>Total: ${total}</p>
    </section>
  );
}
