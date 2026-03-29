// demo = example app that exercises the core system
import { trackStateChange } from "../core";
import { useTrackedState } from "../adapters/react/useTrackedState";
import StateVisualizerPanel from "../components/StateVisualizerPanel";
import Cart from "./components/Cart";
import Navbar from "./components/Navbar";
import ProductList from "./components/ProductList";
import type { CartItem, Product } from "./types";

const products: Product[] = [
  { id: 1, name: "Keyboard", price: 99 },
  { id: 2, name: "Mouse", price: 49 },
  { id: 3, name: "Monitor", price: 249 },
];

export default function App() {
  const [cartItems, setCartItems] = useTrackedState<CartItem[]>([], "cartItems");

  const handleAddToCart = (product: Product) => {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.id === product.id);

      if (existingItem) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [...currentItems, { ...product, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (productId: number) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.id !== productId),
    );
  };

  const handleUpdateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    setCartItems((currentItems) =>
      currentItems.map((item) =>
        item.id === productId ? { ...item, quantity } : item,
      ),
    );
  };

  const handleSimulateExternalEvent = () => {
    trackStateChange("testMetric", 10, 20);
  };

  return (
    <div className="demo-shell">
      <div className="demo-layout">
        <div className="demo-workbench">
          <Navbar cartItemCount={cartItems.length} />
          <main className="demo-main">
            <section className="surface-card hero-card">
              <p className="eyebrow">Reactive debugging playground</p>
              <h2>See how state changes turn into renders you can actually follow.</h2>
              <p className="hero-copy">
                Interact with the cart on the left, then inspect the event stream,
                graph, replay slider, and causal chains in the visualizer.
              </p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="primary-button"
                  onClick={handleSimulateExternalEvent}
                >
                  Simulate External Event
                </button>
                <p className="hero-note">
                  This fires a state event directly through the core API.
                </p>
              </div>
            </section>
            <div className="demo-columns">
              <ProductList products={products} onAddToCart={handleAddToCart} />
              <Cart
                items={cartItems}
                onRemoveItem={handleRemoveFromCart}
                onUpdateQuantity={handleUpdateQuantity}
              />
            </div>
          </main>
        </div>
        <StateVisualizerPanel />
      </div>
    </div>
  );
}
