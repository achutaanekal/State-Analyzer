import { useRenderTracker } from "../../adapters/react/useRenderTracker";

type NavbarProps = {
  cartItemCount: number;
};

export default function Navbar({ cartItemCount }: NavbarProps) {
  useRenderTracker("Navbar");

  return (
    <header>
      <h1>State Visualizer Demo</h1>
      <p>Cart items: {cartItemCount}</p>
    </header>
  );
}
